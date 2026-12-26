/* Freight tracker: reading a number, the route map, and the result card. Each site arranges the pieces its own way. */
(() => {
  const L3 = window.L3, { h, icon, clamp } = L3, NS = 'http://www.w3.org/2000/svg', s$ = (t, a, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); p && p.append(e); return e; };
  const X = (l) => l * 10, Y = (l) => -Math.log(Math.tan(Math.PI / 4 + l * Math.PI / 360)) * 1800 / Math.PI;
  const MODE = { sea: 'sea', road: 'road', air: 'air', rail: 'rail' };

  /* ---------------------------------------------------------------- from a shipment to a line on the map */
  const gc = (a, b, n = 40) => { const R = Math.PI / 180, v = ([l, p]) => [Math.cos(p * R) * Math.cos(l * R), Math.cos(p * R) * Math.sin(l * R), Math.sin(p * R)], A = v(a), B = v(b), w = Math.acos(clamp(A[0] * B[0] + A[1] * B[1] + A[2] * B[2], -1, 1)), out = []; for (let i = 0; i <= n; i++) { const t = i / n, p = Math.sin((1 - t) * w) / Math.sin(w), q = Math.sin(t * w) / Math.sin(w), c = A.map((x, k) => x * p + B[k] * q); out.push([Math.atan2(c[1], c[0]) / R, Math.asin(c[2]) / R]); } return out; };
  L3.legs = (s) => s.legs.map((g) => { if (g.startsWith('air:')) { const [a, b] = g.slice(4).split('>'); return { mode: 'air', pts: gc(L3.places[a].at, L3.places[b].at) }; } const [k, to] = g.split('>'); let pts = L3.lines[k]; if (to === 'malaba') pts = pts.slice(0, pts.findIndex((p) => p[0] === 34.27) + 1); return { mode: ['inland', 'kampala', 'kigali', 'juba'].includes(k) ? 'road' : 'sea', pts }; });
  const curve = (pts) => { const p = pts.map(([a, b]) => [X(a), Y(b)]), n = p.length; let d = `M${p[0][0].toFixed(2)} ${p[0][1].toFixed(2)}`; for (let i = 0; i < n - 1; i++) { const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], e = p[Math.min(n - 1, i + 2)], k = 6.5; d += `C${(b[0] + (c[0] - a[0]) / k).toFixed(2)} ${(b[1] + (c[1] - a[1]) / k).toFixed(2)} ${(c[0] - (e[0] - b[0]) / k).toFixed(2)} ${(c[1] - (e[1] - b[1]) / k).toFixed(2)} ${c[0].toFixed(2)} ${c[1].toFixed(2)}`; } return d; };

  /* ---------------------------------------------------------------- the map. pad(): room taken by whatever lies over it */
  L3.map = (el, { pad = () => ({ l: 40, t: 40, r: 40, b: 40 }), network = true } = {}) => {
    const D = L3.mapdata, svg = s$('svg', { class: 'mp-svg', preserveAspectRatio: 'none', 'aria-hidden': 'true' }), marks = h('div.mp-marks'); el.classList.add('mp'); el.append(svg, marks);
    s$('path', { d: D.land, class: 'mp-land' }, svg); const cs = s$('g', { class: 'mp-cs' }, svg); for (const k in D.countries) s$('path', { d: D.countries[k], class: 'mp-c mp-' + k }, cs); s$('path', { d: D.lakes, class: 'mp-lake' }, svg);
    const net = s$('g', { class: 'mp-net' }, svg), trip = s$('g', { class: 'mp-trip' }, svg); if (network) { for (const k of ['shanghai', 'mumbai', 'dubai', 'rotterdam']) s$('path', { d: curve(L3.lines[k]), class: 'mp-lane' }, net); for (const k of ['inland', 'kampala', 'kigali', 'juba']) s$('path', { d: curve(L3.lines[k]), class: 'mp-road' }, net); }
    const pins = []; const pin = (at, node, cls) => { const e = h('div.mp-pin' + (cls ? '.' + cls : ''), node); marks.append(e); const p = { x: X(at[0]), y: Y(at[1]), e, n: e.querySelector('.mp-name'), s: /to-l/.test(cls) ? 'l' : /to-r/.test(cls) ? 'r' : 't', town: /mp-town/.test(cls) }; pins.push(p); put(p); return p; }; const drop = (list) => { list.forEach((p) => { p.e.remove(); pins.splice(pins.indexOf(p), 1); }); list.length = 0; };
    let v = [0, 0, 100, 100], anim = 0, W = 1, H = 1, last = null; const put = (p) => { p.e.style.transform = `translate(${((p.x - v[0]) / v[2] * W).toFixed(1)}px,${((p.y - v[1]) / v[3] * H).toFixed(1)}px)`; };
    /* names: the one nearest to the marker steps below it, and one that would be cut by the edge of the map is left out */
    let here = null; const near = () => v[2] < 130, dodge = () => { let by = null, best = 38; if (here) pins.forEach((p) => { if (!p.n || (p.town && !near())) return; const d = Math.hypot((p.x - here.x) / v[2] * W, (p.y - here.y) / v[3] * H); if (d < best) { best = d; by = p; } }); pins.forEach((p) => { if (!p.n) return; const w = p.w || (p.w = p.n.offsetWidth), x = (p.x - v[0]) / v[2] * W, a = p === by || p.s === 't' ? x - w / 2 : p.s === 'l' ? x - 15 - w : x + 15; p.e.classList.toggle('is-by', p === by); p.e.classList.toggle('is-cut', a < 2 || a + w > W - 2); }); };
    const show = () => { svg.setAttribute('viewBox', v.map((n) => n.toFixed(2)).join(' ')); el.classList.toggle('is-near', near()); pins.forEach(put); dodge(); };
    const frame = (b) => { W = el.clientWidth || 1; H = el.clientHeight || 1; const q = pad(), w = Math.max(60, W - q.l - q.r), t = Math.max(60, H - q.t - q.b), k = Math.min(w / Math.max(4, b[2] - b[0]), t / Math.max(4, b[3] - b[1])); return [(b[0] + b[2]) / 2 - (q.l + w / 2) / k, (b[1] + b[3]) / 2 - (q.t + t / 2) / k, W / k, H / k]; };
    const go = (b, ms = 1500) => { last = b; cancelAnimationFrame(anim); const to = frame(b), a = v.slice(); if (L3.calm() || !ms) { v = to; show(); return Promise.resolve(); } return new Promise((ok) => { const t0 = performance.now(), z0 = Math.log(a[2]), z1 = Math.log(to[2]), far = Math.hypot(a[0] + a[2] / 2 - to[0] - to[2] / 2, a[1] + a[3] / 2 - to[1] - to[3] / 2) / Math.max(a[2], to[2]), lift = clamp(far - .5, 0, 1.2) * .7; const f = (n) => { const t = clamp((n - t0) / ms, 0, 1), e = t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2, w = Math.exp(z0 + (z1 - z0) * e + Math.sin(Math.PI * e) * lift), hh = w * H / W, cx = a[0] + a[2] / 2 + (to[0] + to[2] / 2 - a[0] - a[2] / 2) * e, cy = a[1] + a[3] / 2 + (to[1] + to[3] / 2 - a[1] - a[3] / 2) * e; v = [cx - w / 2, cy - hh / 2, w, hh]; show(); if (t < 1) anim = requestAnimationFrame(f); else { v = to; show(); ok(); } }; anim = requestAnimationFrame(f); }); };
    const EA = [X(28.6), Y(6.2), X(42.2), Y(-5.6)]; const names = []; const label = (k, side) => names.push(pin(L3.places[k].at, [h('i.mp-dot'), h('span.mp-name', L3.places[k].name)], side)); let mine = [];
    const api = {
      el, svg, home(ms) { api.clear(); if (!names.length && network) { label('mombasa', 'to-r'); label('nairobi', 'to-r'); label('kampala', 'to-t'); label('kigali', 'to-l'); label('juba', 'to-t'); } el.classList.remove('has-trip'); return go(EA, ms); },
      clear() { here = null; trip.textContent = ''; drop(mine); }, go, at: null,
      async ship(s) {
        api.clear(); drop(names); el.classList.add('has-trip'); const legs = L3.legs(s); const d = legs.map((g) => curve(g.pts)); const whole = s$('path', { d: d.map((q, i) => i ? q.replace('M', 'L') : q).join(''), class: 'mp-rest' }, trip), done = s$('path', { d: 'M0 0', class: 'mp-done mp-done--' + legs[0].mode }, trip), len = whole.getTotalLength(), M = 480, line = []; for (let i = 0; i <= M; i++) { const q = whole.getPointAtLength(len * i / M); line.push(q.x.toFixed(2) + ' ' + q.y.toFixed(2)); }
        // where it is now: the point on the line nearest to the reported position
        let at = 0, best = 1e9; const P = [X(s.pos[0]), Y(s.pos[1])]; for (let i = 0; i <= 600; i++) { const q = whole.getPointAtLength(len * i / 600), m = (q.x - P[0]) ** 2 + (q.y - P[1]) ** 2; if (m < best) { best = m; at = i / 600; } }
        const A = L3.places[s.from], B = L3.places[s.to], near = Math.abs(X(A.at[0]) - X(B.at[0])) < 40; mine.push(pin(A.at, [h('i.mp-dot'), h('span.mp-name', A.name)], A.at[0] > B.at[0] ? 'to-r' : 'to-l'), pin(B.at, [h('i.mp-dot.mp-dot--end'), h('span.mp-name', B.name)], A.at[0] > B.at[0] ? 'to-l' : 'to-r')); if (legs.some((g) => g.mode === 'sea') && s.to !== 'mombasa' && s.from !== 'mombasa') mine.push(pin(L3.places.mombasa.at, [h('i.mp-dot'), h('span.mp-name', 'Mombasa')], 'to-r'));
        (s.towns || []).forEach(([name, lon, lat, side]) => mine.push(pin([lon, lat], [h('i.mp-dot'), h('span.mp-name', name)], side + '.mp-town'))); /* towns on the way, seen close up */
        const now = pin(s.pos, [h('span.mp-ring'), L3.i3d(MODE[s.icon] || 'road', 62)], 'mp-now'); mine.push(now); now.e.style.opacity = 0; const bb = whole.getBBox(), box = [bb.x, bb.y, bb.x + bb.width, bb.y + bb.height]; api.box = box; api.here = [P[0] - 16, P[1] - 12, P[0] + 16, P[1] + 12]; await go(box, near ? 1200 : 1700); now.e.style.opacity = 1;
        const run = (n) => { const q = whole.getPointAtLength(n * len); done.setAttribute('d', 'M' + line.slice(0, Math.floor(n * M) + 1).concat(q.x.toFixed(2) + ' ' + q.y.toFixed(2)).join('L')); now.x = q.x; now.y = q.y; put(now); }; if (L3.calm()) run(at); else await new Promise((ok) => { const t0 = performance.now(), T = 1900, me = done; const f = (n) => { if (!me.isConnected) return ok(); const t = clamp((n - t0) / T, 0, 1); run(at * (1 - (1 - t) ** 3)); t < 1 ? requestAnimationFrame(f) : ok(); }; requestAnimationFrame(f); });
        api.at = at; if (now.e.isConnected) { here = now; dodge(); }
      },
    };
    new ResizeObserver(() => { if (last) { v = frame(last); show(); } }).observe(el); return api;
  };

  /* ---------------------------------------------------------------- what to say about a number */
  L3.look = (raw) => {
    const n = L3.freight.read(raw), s = n.id && L3.freight.find(n); if (s) return { s, n };
    if (n.kind === 'empty') return { n, bad: 'Type a job, container or air waybill number first.' }; if (n.kind === 'odd') return { n, bad: 'That does not look like a shipment number. Try something like L365-24071, a container number such as LTFU 365024 5, or an 11-digit air waybill.' };
    if (n.kind === 'box' && !n.ok) return { n, bad: n.short ? 'Container numbers end with a seventh digit, printed in a small box on the door. Add it and try again.' : `${n.id} has a typing slip: the last digit does not match the rest. Check it against the container door.` }; if (n.kind === 'awb' && !n.ok) return { n, bad: `${n.id} has a typing slip: the last digit does not match the rest. Check it against the waybill.` };
    return { n, none: `${n.id} is a good ${n.label}, but this concept only knows its three sample shipments.`, wa: L3.wa(`Hello Logistics 365, please can you check the status of ${n.id} (${n.label})?`) };
  };
  L3.due = (s) => { const d = L3.day(s.eta); return s.eta === 0 ? 'Due today' : s.eta === 1 ? 'Due tomorrow' : 'Due ' + L3.date(d, true); };

  /* search box: input + button, a line for messages, sample numbers */
  L3.trackForm = (form, done) => {
    const inp = form.querySelector('input'), msg = form.querySelector('.tk-msg'); const run = (v, quiet) => { if (v != null) inp.value = v; const r = L3.look(inp.value); inp.setAttribute('aria-invalid', !!r.bad); msg.textContent = ''; if (r.bad) { msg.className = 'tk-msg err'; msg.textContent = r.bad; if (!quiet) inp.focus(); } else msg.className = 'tk-msg'; if (!r.bad) { L3.file('tracking', { id: 'track-' + r.n.id, number: r.n.id, found: !!r.s, summary: r.s ? `${r.s.cargo}, ${L3.places[r.s.from].name} to ${L3.places[r.s.to].name}` : 'Not in the system' }); } done(r); return r; };
    form.addEventListener('submit', (e) => { e.preventDefault(); run(); }); inp.addEventListener('input', () => { if (msg.textContent) { msg.textContent = ''; inp.removeAttribute('aria-invalid'); } }); return { run, input: inp };
  };
  L3.samples = (el, pick) => { el.append(...L3.shipments.map((s) => h('button.chip', { type: 'button', on: { click: () => pick(s.ref) } }, [L3.i3d(MODE[s.icon], 26), s.ref]))); };

  /* the six bands as a progress bar */
  L3.bands = (at) => { const w = h('div.bd', { role: 'img', 'aria-label': `${Math.round(at * 100)} per cent of the way` }); ['#2A62AA', '#5F94CD', '#AACBE7', '#B0D9AD', '#78C47D', '#2AB154'].forEach((c, i) => { const f = clamp(at * 6 - i, 0, 1), b = h('i', { style: { '--c': c } }, [h('b')]); w.append(b); requestAnimationFrame(() => requestAnimationFrame(() => { b.firstChild.style.transitionDelay = i * 130 + 'ms'; b.firstChild.style.transform = `scaleX(${f})`; })); }); return w; };
  L3.stepOf = (s) => { let k = 0; s.steps.forEach(([, , d], i) => { if (d <= 0) k = i; }); return s.nowStep == null ? k : s.nowStep; };
  L3.steps = (s) => { const k = L3.stepOf(s); return h('ol.st', s.steps.map(([t, where, d], i) => h('li' + (i < k ? '.is-done' : i === k ? '.is-now' : ''), { 'aria-current': i === k ? 'step' : null }, [h('i', { 'aria-hidden': 'true' }, i < k ? [icon('check')] : []), h('span', [h('b', t), h('small', where)]), h('time', d === 0 ? 'Today' : L3.date(L3.day(d)))]))); };
  L3.docs = (s) => h('ul.dc', s.docs.map(([n, ok]) => h('li' + (ok ? '.is-ok' : ''), [icon(ok ? 'check' : 'clock'), h('span', n), h('span.sr', ok ? ' (ready)' : ' (to follow)')])));
  L3.facts = (s) => h('dl.fc', [['Reference', s.ref], s.box && ['Container', s.box.replace(/^(.{4})(.{6})/, '$1 $2 ')], s.awb && ['Air waybill', s.awb], ['Load', s.gear], ['Weight', `${L3.num(s.kg)} kg, ${s.pcs} pieces`], ['Terms', s.terms], ['Carrier', s.carrier]].filter(Boolean).map(([a, b]) => h('div', [h('dt', a), h('dd.num', b)])));
  /* a card holding more than fits can be reached and scrolled from the keyboard as well */
  L3.reach = (el) => { el.scrollHeight > el.clientHeight + 1 ? (el.tabIndex = 0) : el.removeAttribute('tabindex'); };
  L3.trackWa = (s) => L3.wa(`Hello Logistics 365, I am following ${s.ref} (${s.cargo}). The site says: ${s.now}. Could you update me?`);
})();
