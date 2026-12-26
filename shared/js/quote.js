/* Quote calculator: cargo, pieces, route, weights, service options. Pass the slots you want filled; the page decides where they sit.
   What the visitor filled in stays in this tab, so a look at another page loses nothing. */
(() => {
  const L3 = window.L3, { h, icon, clamp } = L3, F = L3.freight;
  const MODES = { road: 'road', sea: 'sea', air: 'air', rail: 'rail' }, TINT = ['#C99C66', '#5F94CD', '#78C47D', '#E3C08C', '#AACBE7', '#B0D9AD'];
  L3.money = (usd, ccy) => { if (ccy === 'KES') { const k = usd * L3.rates.kes; return 'KSh ' + L3.num(Math.round(k / (k > 1e5 ? 1000 : 500)) * (k > 1e5 ? 1000 : 500)); } return '$' + L3.num(usd); };
  L3.span = (o, ccy) => `${L3.money(o.lo, ccy)} to ${L3.money(o.hi, ccy).replace(/^(KSh |\$)/, ccy === 'KES' ? '' : '$')}`;
  L3.days = (o) => o.days[0] === o.days[1] ? `${o.days[0]} days` : `${o.days[0]} to ${o.days[1]} days`;
  const IN = 2.54, LB = .45359237;

  L3.quote = (slot, opt = {}) => {
    const kind = (id) => L3.cargo.find((c) => c.id === id), kept = L3.tab.get('quote', null), good = kept && kind(kept.kind) && L3.places[kept.from] && L3.places[kept.to] && Array.isArray(kept.pieces) && kept.pieces.length;
    const st = { kind: 'boxed', pieces: [{ ...kind('boxed').piece }], len: 'cm', wt: 'kg', from: 'mombasa', to: 'kampala', cold: false, stack: true, ccy: 'USD', pick: null, by: null, ref: L3.ref(), ...opt.state, ...(good ? kept : null) };
    const subs = []; let R = {}, timer = 0, touched = false;
    const compute = () => { const single = kind(st.kind).single; const pieces = st.pieces.map((p) => ({ ...p, single })); const t = F.totals(pieces), c = F.chargeable(t), stack = st.stack && !single, fit = F.fit(pieces, stack), list = F.options({ ...st, pieces, stack, single }); let pick = list.find((o) => o.id === st.pick) || list.find((o) => o.pick) || list[0] || null; if (st.by && slot.axis) { const ok = list.filter((o) => o.days[1] <= st.by); if (!st.pick && ok.length) pick = ok.reduce((m, o) => (o.usd < m.usd ? o : m)); } return { pieces, t, c, fit, list, pick }; };
    const update = () => { R = compute(); drawWeights(); drawOptions(); drawAxis(); drawPack(); drawDone(); drawBar(); subs.forEach((f) => f(st, R)); L3.tab.set('quote', st); };
    const later = () => { clearTimeout(timer); timer = setTimeout(update, 130); }; const user = () => { touched = true; };

    /* ---- cargo */
    if (slot.kind) {
      slot.kind.setAttribute('role', 'radiogroup'); slot.kind.setAttribute('aria-label', 'Type of cargo'); L3.cargo.forEach((c) => slot.kind.append(h('button.kd', { type: 'button', role: 'radio', 'aria-checked': c.id === st.kind, data: { v: c.id }, on: { click: () => { user(); setKind(c.id); } } }, [L3.i3d(c.icon, 64), h('span', [h('b', c.name), h('small', c.hint)])])));
      slot.kind.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); const b = [...slot.kind.children], i = (b.findIndex((x) => x.dataset.v === st.kind) + d + b.length) % b.length; b[i].focus(); setKind(b[i].dataset.v); });
    }
    const paintKind = () => slot.kind && [...slot.kind.children].forEach((b) => { const on = b.dataset.v === st.kind; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; });
    const setKind = (id, keep) => { const c = kind(id); st.kind = id; st.cold = !!c.cold; st.pick = null; if (!keep) st.pieces = [{ ...c.piece }]; paintKind(); paintExtras(); drawPieces(); update(); };

    /* ---- route */
    const names = Object.entries(L3.places), sel = (id, label) => { const s = h('select.sel', { id: 'q-' + id + (opt.key || '') }, [h('optgroup', { label: 'East Africa' }, names.filter(([, p]) => p.ea).map(([k, p]) => h('option', { value: k }, `${p.name}, ${p.c}`))), h('optgroup', { label: 'Overseas' }, names.filter(([, p]) => !p.ea).map(([k, p]) => h('option', { value: k }, `${p.name}, ${p.c}`)))]); s.value = st[id]; s.addEventListener('change', () => { user(); route({ [id]: s.value }, id); }); return h('div.f', [h('label', { for: s.id }, label), s]); };
    const paintRoute = () => { if (!slot.route) return; ['from', 'to'].forEach((k) => { slot.route.querySelector('#q-' + k + (opt.key || '')).value = st[k]; }); const both = !L3.places[st.from].ea && !L3.places[st.to].ea; slot.route.querySelector('.err').textContent = st.from === st.to ? 'Pick two different places.' : both ? 'One end of the trip needs to be in East Africa.' : ''; };
    const route = (r, who, pick = null) => { const was = { from: st.from, to: st.to }; Object.assign(st, r); if (st.from === st.to) { who === 'from' ? (st.to = was.from) : (st.from = was.to); } if (!L3.places[st.from].ea && !L3.places[st.to].ea) { who === 'from' ? (st.to = 'mombasa') : (st.from = 'mombasa'); } st.pick = pick; st.by = null; paintRoute(); update(); };
    if (slot.route) slot.route.append(sel('from', 'From'), h('button.sw', { type: 'button', 'aria-label': 'Swap from and to', on: { click: (e) => { user(); e.currentTarget.classList.toggle('is-t'); route({ from: st.to, to: st.from }); } } }, icon('swap')), sel('to', 'To'), h('p.err', { role: 'alert' }));

    /* ---- pieces */
    const show = (v, k) => +(k === 'kg' ? (st.wt === 'lb' ? v / LB : v) : st.len === 'in' ? v / IN : v).toFixed(k === 'kg' ? 0 : st.len === 'in' ? 1 : 0), read = (v, k) => k === 'q' ? v : k === 'kg' ? (st.wt === 'lb' ? v * LB : v) : st.len === 'in' ? v * IN : v;
    const drawPieces = () => {
      if (!slot.pieces) return; const box = slot.pieces; box.textContent = ''; const u = st.len, w = st.wt;
      st.pieces.forEach((p, i) => {
        const cell = (k, label, max) => { const id = `q${opt.key || ''}-${i}-${k}`, inp = h('input.in.num', { id, type: 'number', inputmode: 'decimal', min: k === 'q' ? 1 : 1, max, step: 'any', value: show(p[k], k === 'q' ? 'q0' : k), on: { input: (e) => { user(); const v = parseFloat(e.target.value); p[k] = clamp(read(isFinite(v) ? v : 0, k), 0, 1e6); if (k === 'q') p[k] = Math.round(p[k]); inp.setAttribute('aria-invalid', !(v > 0)); st.pick = st.pick; later(); }, focus: (e) => e.target.select() } }); if (k === 'q') inp.value = p.q; return h('div.f.pc-' + k, [h('label', { for: id }, label), inp]); };
        const q = cell('q', 'Pieces'); const st1 = (d) => h('button', { type: 'button', 'aria-label': d > 0 ? 'One more' : 'One fewer', on: { click: () => { user(); p.q = clamp((p.q || 0) + d, 1, 9999); q.querySelector('input').value = p.q; later(); } } }, icon(d > 0 ? 'plus' : 'minus')); q.append(h('div.stp', [st1(-1), q.querySelector('input'), st1(1)]));
        box.append(h('div.pc', { role: 'group', 'aria-label': `Cargo line ${i + 1}` }, [h('i.pc-c', { style: { background: TINT[i % 6] }, 'aria-hidden': 'true' }), q, cell('l', `Length, ${u}`), cell('w', `Width, ${u}`), cell('h', `Height, ${u}`), cell('kg', `Weight each, ${w}`), h('button.pc-x', { type: 'button', 'aria-label': `Remove line ${i + 1}`, hidden: st.pieces.length < 2, on: { click: () => { user(); st.pieces.splice(i, 1); drawPieces(); update(); } } }, icon('trash'))]));
      });
      const add = h('button.chip', { type: 'button', on: { click: () => { user(); const c = kind(st.kind).piece; st.pieces.push({ ...c, q: 1 }); drawPieces(); update(); const f = box.querySelectorAll('.pc'); f[f.length - 1].querySelector('input').focus(); } } }, [icon('plus'), 'Add another size']); if (st.pieces.length < 6) box.append(add);
    };
    if (slot.units) { const mk = (k, a) => { const g = h('div.tb.tb--sm', { role: 'radiogroup', 'aria-label': k === 'len' ? 'Unit of length' : 'Unit of weight' }, a.map((x) => h('button', { type: 'button', role: 'radio', data: { v: x } }, x))); slot.units.append(g); L3.tabs(g, { attr: 'aria-checked', value: st[k], pick: (v) => { st[k] = v; drawPieces(); drawWeights(); L3.tab.set('quote', st); } }); }; mk('len', ['cm', 'in']); mk('wt', ['kg', 'lb']); }
    let cold, stack; if (slot.extras) { cold = h('input', { type: 'checkbox', on: { change: (e) => { user(); st.cold = e.target.checked; st.pick = null; update(); } } }); stack = h('input', { type: 'checkbox', on: { change: (e) => { user(); st.stack = e.target.checked; update(); } } }); slot.extras.append(h('label.ck', [cold, 'Keep it cold']), h('label.ck', [stack, 'Pieces can be stacked'])); }
    const paintExtras = () => { if (!cold) return; cold.checked = st.cold; const s = kind(st.kind).single; stack.checked = st.stack && !s; stack.disabled = !!s; stack.parentNode.style.opacity = s ? .5 : ''; };

    /* ---- weights: what each way of moving it will charge for */
    const kgs = (v) => st.wt === 'lb' ? `${L3.num(v / LB)} lb` : `${L3.num(v)} kg`;
    const drawWeights = () => {
      if (!slot.weights) return; const { t, c } = R; if (!t) return; if (!t.pcs) { slot.weights.textContent = 'Add at least one piece to see the weights.'; return; }
      const max = Math.max(c.air, c.road, c.sea * 1000, 1), row = (name, val, frac, why) => h('div.wt', [h('span', name), h('b.num', val), why != null ? h('i.wt-b', { style: { '--f': clamp(frac, .02, 1).toFixed(3) } }, [h('b')]) : null, why != null ? h('small', why) : null]);
      const by = (v, real) => v > real * 1.005 ? 'charged on size' : 'charged on weight'; const old = slot.weights.querySelectorAll('.wt-b'), keep = [...old].map((x) => x.style.getPropertyValue('--f'));
      slot.weights.replaceChildren(row('Actual weight', kgs(t.kg)), row('Volume', `${t.cbm.toFixed(t.cbm < 10 ? 2 : 1)} m³`), row('By air', kgs(c.air), c.air / max, by(c.air, t.kg)), row('By road', kgs(c.road), c.road / max, by(c.road, t.kg)), row('By sea', `${c.sea.toFixed(1)} t`, c.sea * 1000 / max, c.sea > t.kg / 1000 * 1.005 ? (t.cbm >= 1 ? 'charged on size' : 'minimum charge') : 'charged on weight'));
      slot.weights.querySelectorAll('.wt-b').forEach((x, i) => { const to = x.style.getPropertyValue('--f'); if (keep[i]) { x.style.setProperty('--f', keep[i]); requestAnimationFrame(() => requestAnimationFrame(() => x.style.setProperty('--f', to))); } });
    };

    /* ---- options */
    const choose = (id) => { user(); st.pick = id; update(); opt.onpick && opt.onpick(R.pick, st); };
    const tagOf = (o) => [o.pick && 'We suggest', o.tag].filter(Boolean);
    const drawOptions = () => {
      if (!slot.options) return; const { list, pick, t } = R, el = slot.options, had = el.contains(document.activeElement) && document.activeElement.dataset.v; if (!list.length) { el.replaceChildren(h('p.op-0', t.pcs && t.kg ? 'We need to look at this one ourselves. Call or message us and we will plan it.' : 'Fill in the pieces and weight to see your options.')); return; }
      const rows = st.sort === 'time' ? [...list].sort((a, b) => a.days[1] - b.days[1]) : list; el.setAttribute('role', 'radiogroup'); el.setAttribute('aria-label', 'Service options');
      el.replaceChildren(...rows.map((o) => h('button.op', { type: 'button', role: 'radio', 'aria-checked': o === pick, tabindex: o === pick ? 0 : -1, data: { v: o.id }, on: { click: () => choose(o.id) } }, [L3.i3d(MODES[o.mode], 58), h('span.op-n', [h('b', [o.name, ...tagOf(o).map((x) => h('em' + (x === 'We suggest' ? '.is-s' : ''), x))]), h('small', o === pick ? `${o.note} ${o.basis}.` : o.note)]), h('span.op-d.num', L3.days(o)), h('span.op-p.num', L3.span(o, st.ccy))])));
      if (had) { const b = el.querySelector(`[data-v="${had}"]`); b && b.focus(); }
    };
    if (slot.options) slot.options.addEventListener('keydown', (e) => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); const b = [...slot.options.querySelectorAll('.op')], i = (b.indexOf(document.activeElement) + d + b.length) % b.length; const id = b[i].dataset.v; choose(id); slot.options.querySelector(`[data-v="${id}"]`).focus(); });
    if (slot.ccy) { const g = h('div.tb.tb--sm', { role: 'radiogroup', 'aria-label': 'Currency' }, ['USD', 'KES'].map((x) => h('button', { type: 'button', role: 'radio', data: { v: x } }, x))); slot.ccy.append(g); L3.tabs(g, { attr: 'aria-checked', value: st.ccy, pick: (v) => { st.ccy = v; update(); } }); }

    /* ---- the same options on a line of days, with a deadline to drag */
    let ax = null; const drawAxis = () => {
      if (!slot.axis) return; const { list, pick } = R, el = slot.axis; if (!list.length) { el.replaceChildren(h('p.op-0', 'Fill in the pieces and weight to see your options.')); ax = null; return; }
      const most = Math.max(...list.map((o) => o.days[1])), max = most < 9 ? most + 2 : most + 4, x = (d) => d / max * 100; if (!st.by) st.by = Math.min(max, most + 1); st.by = clamp(st.by, 1, max); const by = st.by, wide = el.clientWidth || 1200, track = wide > 980 ? wide - 540 : wide, step = [1, 2, 3, 5, 7, 10, 14, 21].find((q) => max / q * 52 < track) || 28, close = 46 / track;
      const inp = ax || h('input.ax-in', { type: 'range', min: 1, step: 1, 'aria-label': 'Needed by', on: { input: (e) => { user(); st.by = +e.target.value; st.pick = null; update(); } } }); ax = inp; inp.max = max; inp.style.setProperty('--m', max); if (+inp.value !== by) inp.value = by; inp.setAttribute('aria-valuetext', L3.date(L3.day(by), true));
      const row = (o) => { const late = o.days[1] > by; return h('button.ax-r' + (late ? '.is-late' : ''), { type: 'button', 'aria-pressed': o === pick, data: { v: o.id }, on: { click: () => choose(o.id) } }, [h('span.ax-n', [L3.i3d(MODES[o.mode], 46), h('span', [h('b', o.name), h('small', late ? 'Would arrive too late' : `${L3.days(o)}, ${o.note.charAt(0).toLowerCase()}${o.note.slice(1)}`)])]), h('span.ax-t', [h('i', { style: { left: x(o.days[0] - .5) + '%', width: Math.max(1.6, x(o.days[1]) - x(o.days[0] - .5)) + '%' } })]), h('span.ax-p.num', [h('b', L3.span(o, st.ccy)), ...tagOf(o).map((t) => h('em' + (t === 'We suggest' ? '.is-s' : ''), t))])]); };
      const ticks = []; for (let d = 0; d <= max; d += step) ticks.push(h('span' + (d !== by && Math.abs(d - by) / max < close ? '.is-near' : ''), { style: { left: x(d) + '%' } }, d === by ? '' : d === 0 ? 'Today' : L3.date(L3.day(d)))); ticks.push(h('b', { style: { left: x(by) + '%' } }, L3.date(L3.day(by))));
      const body = h('div.ax-b', { style: { '--by': x(by) + '%' } }, [h('div.ax-g', { 'aria-hidden': 'true' }, [h('span.ax-by'), ...ticks]), ...list.map(row)]); const old = el.querySelector('.ax-b'); if (old) old.replaceWith(body); else el.replaceChildren(h('div.ax-h', [h('span', 'I need it by'), h('output.ax-o'), inp]), body); el.querySelector('.ax-o').textContent = L3.date(L3.day(by), true);
    };

    /* ---- container view */
    const drawPack = () => { const { fit, pieces, t } = R; if (slot.say) slot.say.textContent = !fit ? '' : fit.oversize ? 'Too big for a standard container. This one travels on open deck or a low-loader, after a route survey.' : fit.n > 1 ? `Needs ${fit.n} containers of 40 ft. This is the first one.` : `Fits one ${fit.box.name}, ${Math.max(1, Math.round(fit.pack.fill * 100))}% full by volume.`; opt.pack && opt.pack(fit, pieces, TINT, st); };

    /* ---- the price so far, beside the load, or on phones in a glass bar that stays in reach until the options themselves are on screen */
    let br = null; const drawBar = () => {
      const el = slot.bar, o = R.pick; if (!el) return; if (!br) {
        br = { i: h('span.qb-i'), n: h('b'), d: h('small'), p: h('b.qb-p.num'), mode: '' }; el.append(br.i, h('span.qb-n', [br.n, br.d]), br.p, L3.btn('lg--fill lg--sm', { 'aria-label': 'See all options', on: { click: () => L3.goto(slot.at, { offset: -96 }) } }, [h('span.qb-t', 'See all options'), icon('down')]));
        new IntersectionObserver(([e]) => { const on = !e.isIntersecting && e.boundingClientRect.top > 0; el.classList.toggle('is-in', on); el.inert = !on && getComputedStyle(el).position === 'fixed'; }, { rootMargin: '0px 0px -90px 0px' }).observe(slot.at);
      }
      el.hidden = !o; if (!o) return; if (br.mode !== o.mode) { br.mode = o.mode; br.i.replaceChildren(L3.i3d(MODES[o.mode], 46)); } br.n.textContent = o.name; br.d.textContent = L3.days(o); br.p.textContent = L3.span(o, st.ccy);
    };

    /* ---- the hand-over: reference, call, WhatsApp, call-back */
    const summary = () => { const { t, pick } = R, a = L3.places[st.from].name, b = L3.places[st.to].name; return { cargo: `${kind(st.kind).name}${st.cold ? ', chilled' : ''}: ${L3.num(t.pcs)} piece${t.pcs === 1 ? '' : 's'}, ${L3.num(t.kg)} kg, ${t.cbm.toFixed(1)} m³`, route: `${a} to ${b}`, service: pick ? `${pick.name} (${L3.days(pick)})` : 'To be advised', price: pick ? L3.span(pick, st.ccy) : 'To be advised' }; };
    const text = () => { const s = summary(); return `Hello Logistics 365, please can I have a proper quote? Ref ${st.ref}.\nCargo: ${s.cargo}\nRoute: ${s.route}\nService: ${s.service}\nGuide price on the site: ${s.price}`; };
    const file = (extra) => L3.file('quote', { id: st.ref, ref: st.ref, ...summary(), ...extra });
    let dn = null; const drawDone = () => {
      if (!slot.done) return; const s = R.pick ? summary() : null; if (!dn) {
        const call = L3.btn('lg--fill lg--lg', { href: 'tel:' + L3.brand.phone[1], on: { click: () => file({ via: 'Phone' }) } }, [icon('phone'), 'Call ' + L3.brand.phone[0]]), wa = L3.btn('lg--lg', { href: '#', target: '_blank', rel: 'noopener', on: { click: () => file({ via: 'WhatsApp' }) } }, [icon('wa'), 'Send on WhatsApp']);
        const name = h('input.in', { id: 'cb-n' + (opt.key || ''), autocomplete: 'name' }), tel = h('input.in', { id: 'cb-p' + (opt.key || ''), type: 'tel', autocomplete: 'tel', inputmode: 'tel' }), err = h('p.err', { role: 'alert' }), form = h('form.cb', { novalidate: true, hidden: true, on: { submit: (e) => { e.preventDefault(); const n = name.value.trim(), p = tel.value.trim(); if (!n) { err.textContent = 'Tell us your name.'; name.focus(); return; } if (!L3.phoneOk(p)) { err.textContent = 'Check the phone number. For Kenya it looks like 0725 013 570.'; tel.focus(); return; } err.textContent = ''; file({ name: n, phone: p, via: 'Call back' }); form.replaceChildren(L3.thanks(n, p, 'quote ' + st.ref)); form.firstChild.focus(); } } }, [h('div.f', [h('label', { for: name.id }, 'Your name'), name]), h('div.f', [h('label', { for: tel.id }, 'Phone or WhatsApp'), tel]), L3.btn('', { type: 'submit' }, 'Call me back'), err]);
        const more = h('button.txt', { type: 'button', 'aria-expanded': 'false', on: { click: () => { form.hidden = !form.hidden; more.setAttribute('aria-expanded', !form.hidden); if (!form.hidden) name.focus(); } } }, 'Or ask us to call you'); dn = { ref: h('b.num'), line: h('p.dn-l'), wa }; slot.done.replaceChildren(h('div.dn-t', [h('p', ['For a proper quote, call us with reference ', dn.ref, '.']), dn.line]), h('div.dn-a', [call, wa, more]), form);
      }
      dn.ref.textContent = st.ref; dn.line.textContent = s ? `${s.service}, ${s.route}. ${s.price} at today’s sample rates.` : 'We will work it out with you.'; dn.wa.href = L3.wa(text());
    };

    const api = {
      state: st, get result() { return R; }, on: (f) => { subs.push(f); f(st, R); }, text, file, choose, get touched() { return touched; },
      set(p) { const q = { ...p }; if (q.kind && kind(q.kind)) { const same = q.kind === st.kind; st.kind = q.kind; st.cold = q.cold != null ? !!q.cold : !!kind(q.kind).cold; if (!same || q.kg) st.pieces = [{ ...kind(q.kind).piece }]; } if (q.kg > 0) st.pieces = F.guess(kind(st.kind).piece, q.kg); const [l, w, high] = String(q.size || '').split('x').map(Number); if (l > 0 && w > 0 && high > 0) st.pieces = [{ q: 1, l, w, h: high, kg: q.kg || kind(st.kind).piece.kg }]; st.pick = q.pick || null; st.by = null; const r = {}; if (q.from && L3.places[q.from]) r.from = q.from; if (q.to && L3.places[q.to]) r.to = q.to; paintKind(); paintExtras(); drawPieces(); const pick = st.pick; Object.keys(r).length === 2 ? route(r, null, pick) : r.from ? route(r, 'from', pick) : r.to ? route(r, 'to', pick) : (paintRoute(), update()); },
      sort(v) { st.sort = v; drawOptions(); },
    };
    paintKind(); paintExtras(); drawPieces(); paintRoute(); update(); L3.on('quote:set', (p) => { api.set(p); opt.onset && opt.onset(); });
    /* other pages send people here with their load in the address: quote.html#kind=fresh&from=nairobi&to=london&kg=1200&pick=air */
    const sent = () => { const a = L3.args(); if (!a.kind && !a.from && !a.to && !a.kg) return false; api.set({ ...a, kg: +a.kg || 0 }); history.replaceState(null, '', location.pathname); return true; }; sent(); addEventListener('hashchange', () => { if (sent() && opt.onset) opt.onset(); }); return api;
  };
})();
