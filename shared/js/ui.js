/* Page behaviour both concepts share: loading the 3D container, smooth scrolling, moving between pages, the navigation bar, the call-back form. */
(() => {
  const L3 = window.L3, { $, $$, h, icon } = L3, root = document.documentElement;
  L3.page = document.body.dataset.page;

  /* ---------------------------------------------------------------- 3D: one large script, fetched once and only when needed */
  let world = null; const script = (src) => new Promise((ok, no) => { const s = h('script', { src, on: { load: ok, error: () => no(new Error('Could not load ' + src)) } }); document.head.append(s); });
  /* the first canvas asks for the context the 3D will use, so the graphics chip is only started once */
  L3.webgl = (c) => { if (L3._gl == null) { try { L3._gl = !!(c || document.createElement('canvas')).getContext('webgl2', { alpha: true, depth: true, stencil: false, antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true }); } catch (e) { L3._gl = false; } } return L3._gl; };
  L3.world = (c) => (world = world || (L3.webgl(c) ? script(L3.asset('js/pack.js')).then(() => window.L365Pack) : Promise.reject(new Error('No WebGL here'))));
  /* run f once the page itself has been drawn and its opening move is over */
  L3.painted = (f, wait = 700) => { let on = false; const go = () => { if (!on) { on = true; setTimeout(() => L3.idle(f), wait); } }; try { new PerformanceObserver((l, o) => { if (l.getEntriesByName('first-contentful-paint').length) { o.disconnect(); go(); } }).observe({ type: 'paint', buffered: true }); } catch (e) { /* the timer below will do */ } setTimeout(go, 2600); };
  /* run once when an element is about to be seen */
  L3.near = (el, f, margin = '320px') => { const o = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { o.disconnect(); f(); } }, { rootMargin: margin }); o.observe(el); };
  L3.idle = (f) => (window.requestIdleCallback ? requestIdleCallback(f, { timeout: 1500 }) : setTimeout(f, 300));

  /* ---------------------------------------------------------------- scrolling */
  let lenis = null;
  /* Anything with its own scroll bar keeps the wheel while the pointer is on it. A panel marked overscroll-behavior: contain never hands it on;
     any other list lets the page have the next turn once it has reached its end. A page already on the move carries on over a list. */
  const inner = (e) => { for (const n of e.composedPath()) { if (n === document.body || n === root) return null; if (n instanceof HTMLElement && n.scrollHeight > n.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(n).overflowY)) return n; } return null; };
  let own = null, seen = -1e6; const pageTurn = ({ event: e }) => {
    if (e.type !== 'wheel' || e.ctrlKey) return true; const fresh = e.timeStamp - seen > 350, d = e.deltaY; seen = e.timeStamp;
    if (fresh || (own && !own.contains(e.target))) { const n = inner(e), room = n && (d > 0 ? n.scrollTop < n.scrollHeight - n.clientHeight - 1 : n.scrollTop > 0); own = n && (room || getComputedStyle(n).overscrollBehaviorY !== 'auto') ? n : null; }
    return !own; /* false: smooth scrolling lets go, and the browser moves the list */
  };
  L3.smooth = () => {
    if (window.Lenis && !L3.calm()) { lenis = L3.lenis = new Lenis({ lerp: .115, wheelMultiplier: 1, touchMultiplier: 1.4, autoRaf: false, virtualScroll: pageTurn }); if (window.gsap) { gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); } else { const f = (t) => { lenis.raf(t); requestAnimationFrame(f); }; requestAnimationFrame(f); } L3.on('lock', (on) => on ? lenis.stop() : lenis.start()); }
  };
  L3.goto = (t, { offset = -84, ms = 1.35, focus = true } = {}) => { const el = typeof t === 'string' ? document.getElementById(t) : t, y = typeof t === 'number' ? t : el === document.body ? 0 : el.getBoundingClientRect().top + scrollY + offset; if (lenis) { const far = Math.abs(y - scrollY) / innerHeight; lenis.scrollTo(Math.max(0, y), { duration: Math.min(2.4, ms + far * .10), easing: (x) => x < .5 ? 8 * x ** 4 : 1 - (-2 * x + 2) ** 4 / 2, lock: false }); } else scrollTo(0, Math.max(0, y)); if (focus && el && el !== document.body && el.focus) { if (!el.hasAttribute('tabindex')) el.tabIndex = -1; el.style.outline = 'none'; el.focus({ preventScroll: true }); } };

  /* ---------------------------------------------------------------- moving between pages
     The old page closes behind a cover and the next one opens from under the same cover, so nothing flashes in between and the bar never leaves.
     Each site draws its own: L3.cover = { out(to) → Promise(css to hand over), in(from) → Promise, clear() }. */
  const file = (p) => p.slice(p.lastIndexOf('/') + 1) || 'index.html', dir = (p) => p.slice(0, p.lastIndexOf('/') + 1), here = file(location.pathname);
  const mine = (a) => { let u; try { u = new URL(a.getAttribute('href'), location.href); } catch (e) { return null; } return /^(https?|file):$/.test(u.protocol) && u.host === location.host && dir(u.pathname) === dir(location.pathname) && /^[\w-]+\.html$/.test(file(u.pathname)) ? u : null; };
  let leaving = false; const undo = () => { if (leaving) L3.emit('stay'); leaving = false; root.classList.remove('is-leaving', 'is-in'); L3.cover && L3.cover.clear(); };
  L3.go = (href) => {
    const u = new URL(href, location.href), to = file(u.pathname); if (leaving) return;
    if (to === here) { if (!u.hash) L3.goto(document.body); else if (u.hash !== location.hash) location.hash = u.hash; else dispatchEvent(new Event('hashchange')); return; }
    leaving = true; L3.emit('leave'); if (!L3.cover || L3.calm()) { location.href = u.href; setTimeout(undo, 6000); return; } root.classList.add('is-leaving'); const bar = $('.nav'); bar && bar.classList.remove('is-away');
    Promise.race([L3.cover.out(to), new Promise((k) => setTimeout(k, 1800))]).then((css) => { if (css) L3.tab.set('pass', { at: Date.now(), from: here, css }); location.href = u.href; setTimeout(undo, 6000); }); /* a pressed link always leads somewhere, even if the cover never finishes */
  };
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]'); if (!a || a.target || a.hasAttribute('download') || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; const u = mine(a); if (!u) return;
    e.preventDefault(); const part = file(u.pathname) === here && u.hash && document.getElementById(u.hash.slice(1)); part ? L3.goto(part) : L3.go(u.href);
  });
  addEventListener('pageshow', (e) => { if (e.persisted) undo(); });
  /* called by each site once everything on the page is in place. 'arrive' follows as the cover starts to lift, or at once if there was none. */
  const was = L3.tab.get('pass', null); L3.tab.del('pass'); L3.from = root.classList.contains('is-in') && was ? was.from : null;
  L3.arrive = () => {
    const go = () => L3.emit('arrive'); if (!root.classList.contains('is-in')) return go(); if (!L3.cover || L3.calm()) { undo(); return go(); } const fonts = document.fonts ? Promise.race([document.fonts.ready, new Promise((k) => setTimeout(k, 260))]) : Promise.resolve();
    fonts.then(() => requestAnimationFrame(() => requestAnimationFrame(() => { Promise.resolve(L3.cover.in(L3.from)).then(() => { if (!leaving) undo(); }); setTimeout(go, 90); })));
  };
  /* on the web, the quote page asks for the 3D at once but behind everything else, so it is on its way while the page itself appears */
  if (/^http/.test(location.protocol) && $('#q-pack') && !(navigator.connection && navigator.connection.saveData)) document.head.append(h('link', { rel: 'prefetch', as: 'script', href: L3.asset('js/pack.js') }));
  /* on the web, the next page is fetched as soon as the pointer rests on its link */
  if (/^http/.test(location.protocol)) { const got = new Set([here]), want = (e) => { const a = e.target.closest && e.target.closest('a[href]'), u = a && !a.target && mine(a); if (!u || got.has(file(u.pathname))) return; got.add(file(u.pathname)); document.head.append(h('link', { rel: 'prefetch', href: u.origin + u.pathname })); }; for (const t of ['pointerover', 'focusin', 'touchstart']) document.addEventListener(t, want, { passive: true }); }

  /* what any page can ask for. The page that does the job listens for itself, every other page goes there. */
  L3.args = () => Object.fromEntries(new URLSearchParams(location.hash.slice(1)));
  L3.quoteUrl = (q) => 'quote.html#' + new URLSearchParams(Object.entries(q).filter(([, v]) => v != null));
  L3.on('track:go', (n) => { if (L3.page !== 'track') L3.go('track.html' + (n ? '#' + encodeURIComponent(n) : '')); });
  L3.on('quote:set', (q) => { if (L3.page !== 'quote') L3.go(L3.quoteUrl(q)); });
  L3.on('service:open', (id) => { const s = L3.service(id); if (s) L3.go(s.page + '.html'); });

  /* ---------------------------------------------------------------- the bar. A line marks the page you are on, runs to the link you
     point at and comes back. The bar folds away going down and returns going up. */
  L3.nav = (nav) => {
    const wrap = $('nav', nav), links = $$('a', wrap), now = links.find((a) => a.classList.contains('is-on')) || null, drop = h('span.nav-d', { 'aria-hidden': 'true' }); wrap.prepend(drop); let at = null, mega = null, k = 0;
    const put = (a, jump) => { if (at) at.classList.remove('is-lit'); at = a; if (!a || !wrap.offsetWidth) { drop.style.opacity = 0; return; } a.classList.add('is-lit'); const c = a.nextElementSibling, w = a.offsetWidth + (c && c.matches('.nav-c') ? c.offsetWidth : 0); if (jump) drop.style.transition = 'none'; drop.style.opacity = 1; drop.style.transform = `translateX(${a.offsetLeft}px)`; drop.style.width = w + 'px'; if (jump) { drop.offsetWidth; drop.style.transition = ''; } };
    const before = L3.from && links.find((a) => a.getAttribute('href') === L3.from) || null; put(before || now, true); if (before && before !== now) requestAnimationFrame(() => requestAnimationFrame(() => put(now))); /* it starts where you came from */
    links.forEach((a) => a.addEventListener('pointerenter', (e) => { if (e.pointerType === 'touch') return; clearTimeout(k); put(a, !at); })); wrap.addEventListener('pointerleave', () => { clearTimeout(k); k = setTimeout(() => { if (!mega || !mega.open) put(now); }, 140); });
    addEventListener('resize', () => put(now, true)); document.fonts && document.fonts.ready.then(() => { if (!before) put(now, true); });

    let last = scrollY, acc = 0, busy = false; const on = () => { busy = false; const y = scrollY, d = y - last; last = y; acc = Math.sign(d) === Math.sign(acc) ? acc + d : d; nav.classList.toggle('is-top', y < 40); if (acc > 90 && y > 500 && !nav.contains(document.activeElement) && !root.classList.contains('is-locked') && !leaving) { nav.classList.add('is-away'); mega && mega.hide(); } else if (acc < -36 || y < 300) nav.classList.remove('is-away'); }; addEventListener('scroll', () => { if (!busy) { busy = true; requestAnimationFrame(on); } }, { passive: true }); nav.addEventListener('focusin', () => nav.classList.remove('is-away')); on();
    const btn = $('.nav-m', nav), menu = $('#menu'); if (btn && menu) { const d = L3.dialog(menu, { open: () => btn.setAttribute('aria-expanded', 'true'), close: () => btn.setAttribute('aria-expanded', 'false') }); btn.addEventListener('click', () => (d.isOpen ? d.close() : d.open())); menu.addEventListener('click', (e) => { if (e.target.closest('a, [data-close]')) d.close(); }); }

    /* every service, one move away from any page */
    const more = $('.nav-c', wrap); if (!more) return; more.append(icon('down'));
    const head = more.previousElementSibling, box = h('div.mega', { id: 'mega', role: 'group', 'aria-label': 'Services', hidden: true }, L3.services.map((s) => { const p = s.page + '.html'; return h('a', { href: p, 'aria-current': here === p ? 'page' : null }, [icon(s.id), h('span', [h('b', s.name), h('small', s.line)])]); })); nav.append(box); let t = 0;
    mega = { open: false, show() { clearTimeout(t); if (mega.open) return; mega.open = true; box.hidden = false; const n = nav.getBoundingClientRect(); box.style.left = Math.max(0, Math.min(head.getBoundingClientRect().left - n.left - 26, n.width - box.offsetWidth)) + 'px'; box.classList.add('is-open'); more.setAttribute('aria-expanded', 'true'); }, hide() { clearTimeout(t); if (!mega.open) return; mega.open = false; box.classList.remove('is-open'); more.setAttribute('aria-expanded', 'false'); setTimeout(() => { if (!mega.open) box.hidden = true; }, 260); if (!wrap.matches(':hover')) put(now); } };
    const soon = (f, ms) => (e) => { if (e.pointerType === 'touch') return; clearTimeout(t); t = setTimeout(f, ms); }; [head, more, box].forEach((n) => { n.addEventListener('pointerenter', soon(mega.show, 110)); n.addEventListener('pointerleave', soon(mega.hide, 240)); });
    L3.on('leave', () => { clearTimeout(t); mega.hide(); }); more.addEventListener('click', () => (mega.open ? mega.hide() : mega.show())); box.addEventListener('click', (e) => { if (e.target.closest('a')) mega.hide(); }); document.addEventListener('pointerdown', (e) => { if (mega.open && !nav.contains(e.target)) mega.hide(); });
    nav.addEventListener('keydown', (e) => { if (e.key === 'Escape' && mega.open) { const inside = box.contains(document.activeElement); mega.hide(); if (inside) more.focus(); } }); nav.addEventListener('focusout', (e) => { const n = e.relatedTarget; if (mega.open && n && !box.contains(n) && n !== more && n !== head) mega.hide(); });
    more.addEventListener('keydown', (e) => { if (e.key === 'ArrowDown') { e.preventDefault(); mega.show(); $('a', box).focus(); } }); box.addEventListener('keydown', (e) => { const a = $$('a', box), i = a.indexOf(document.activeElement), d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 2, ArrowUp: -2 }[e.key]; if (!d) return; e.preventDefault(); const n = a[i + d]; if (n) n.focus(); else if (d < 0) more.focus(); });
  };

  /* headings rise line by line, once. Nothing else on the page fades in. */
  L3.rise = (sel) => { if (!window.gsap || !window.SplitText || L3.calm()) return; const cover = root.classList.contains('is-in'), up = (el) => cover || el.getBoundingClientRect().top > innerHeight; /* never something already in plain sight */ document.fonts.ready.then(() => $$(sel).filter(up).forEach((el) => { L3.near(el, () => { const s = SplitText.create(el, { type: 'lines', mask: 'lines', linesClass: 'ln', aria: 'none' }); gsap.from(s.lines, { yPercent: 108, duration: 1.05, stagger: .09, ease: 'expo.out', onComplete: () => s.revert() }); }, '0px 0px -12% 0px'); })); };

  /* photographs open like a door as they come into view, once */
  L3.shots = (sel) => { if (L3.calm() || !('IntersectionObserver' in window)) return; const o = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { o.unobserve(e.target); e.target.classList.add('is-in'); } }), { rootMargin: '0px 0px -10% 0px' }); $$(sel).forEach((el) => { if (el.getBoundingClientRect().top < innerHeight * .9) return; el.classList.add('sh'); o.observe(el); }); };

  /* the comparison of road, rail, sea and air: sample time and price for two tonnes, worked out like everything else */
  L3.compare = (el) => {
    const F = L3.freight, c = L3.cargo[0], P = L3.places, cell = (t, kids) => h('td', { data: { t } }, kids);
    el.append(h('thead', h('tr', ['', 'Best for', 'Sample route', 'Time', 'Guide price'].map((t) => (t ? h('th', { scope: 'col' }, t) : h('td'))))), h('tbody', L3.modes.map((m) => { const pieces = F.guess(c.piece, m.id === 'air' ? 300 : 9000), all = F.options({ kind: c.id, from: m.from, to: m.to, pieces, stack: true }), o = all.find((x) => x.id === m.pick) || all.find((x) => x.mode === m.id); if (!o) return null; return h('tr', [h('th', { scope: 'row' }, [L3.i3d(m.id, 104), m.name]), cell('Best for', m.best), cell('Sample route', `${P[m.from].name} to ${P[m.to].name}, ${m.id === 'air' ? '300 kg' : '9 tonnes'}`), cell('Time', L3.days(o)), cell('Guide price', h('a', { href: L3.quoteUrl({ kind: c.id, from: m.from, to: m.to, kg: Math.round(F.totals(pieces).kg), pick: o.id }) }, L3.span(o, 'USD')))]); }).filter(Boolean)));
  };

  /* questions that open one at a time */
  L3.asks = (el) => $$('details', el).forEach((d, i, all) => d.addEventListener('toggle', () => { if (d.open) all.forEach((x) => { if (x !== d) x.open = false; }); }));

  /* ---------------------------------------------------------------- sample routes on a service page. The same maths as the calculator, and each one opens there. */
  L3.runs = (el, s) => {
    const F = L3.freight, P = L3.places, r = s.runs, c = L3.cargo.find((x) => x.id === r.kind), pieces = (r.piece ? [r.piece] : F.guess(c.piece, r.kg)).map((p) => ({ ...p, single: c.single })), t = F.totals(pieces), all = (i) => r.list.every((q) => q[i] === r.list[0][i]);
    const row = ([from, to, id]) => {
      const o = F.options({ kind: c.id, from, to, pieces, cold: !!c.cold, stack: !c.single, single: c.single }).find((x) => x.id === id); if (!o) return null; const km = Math.abs((P[from].road || 0) - (P[to].road || 0));
      const how = o.mode === 'road' ? `${L3.num(km)} km by road` : o.mode === 'rail' ? (to === 'nairobi' ? 'By train' : 'Train, then truck') : o.mode === 'air' ? 'By air' : 'By sea';
      return h('a.rn', { href: L3.quoteUrl({ kind: c.id, from, to, kg: Math.round(t.kg), size: r.piece ? [r.piece.l, r.piece.w, r.piece.h].join('x') : null, pick: id }) }, [h('b', all(0) ? P[to].name : all(1) ? P[from].name : `${P[from].name} to ${P[to].name}`), h('span', how), h('span.num', L3.days(o)), h('b.num', L3.span(o, 'USD'))]);
    };
    el.append(h('h2', r.title), ...r.list.map(row).filter(Boolean), h('p.rn-n', `Sample times and prices for ${t.pcs === 1 ? 'one' : t.pcs} ${c.unit[t.pcs === 1 ? 0 : 1]}, ${L3.num(t.kg)} kg. Pick a route to change the load.`));
  };

  /* ---------------------------------------------------------------- the quick tools on the home page: follow a number, price a load, ask a question */
  L3.quick = ({ track, quote, ask }) => {
    const opts = (s, v) => { Object.entries(L3.places).forEach(([k, q]) => s.append(h('option', { value: k }, q.name))); s.value = v; };
    const f = L3.trackForm(track, (r) => { if (!r.bad) L3.emit('track:go', r.n.id); }); $$('[data-try]').forEach((b) => b.addEventListener('click', () => f.run(b.dataset.try)));
    if (quote) { opts($('#c-from'), 'mombasa'); opts($('#c-to'), 'kampala'); quote.addEventListener('submit', (e) => { e.preventDefault(); const k = $('#c-kind'); L3.emit('quote:set', { kind: k ? k.value : null, from: $('#c-from').value, to: $('#c-to').value, kg: Math.max(1, parseFloat($('#c-kg').value) || 0) }); }); }
    if (ask) ask.addEventListener('submit', (e) => { e.preventDefault(); const i = $('#c-ask'), t = i.value.trim(); if (!t) return i.focus(); i.value = ''; L3.emit('chat:open', t); }); return f;
  };

  /* ---------------------------------------------------------------- the tracking page: a map, and a card that turns from a search box into the shipment. pad(wide) is the room the card takes from the map. */
  L3.trackPage = ({ pad, small }) => {
    const el = $('#map'), card = $('#tk-card'), out = $('#tk-out'), zoom = $('.tk-z'), wide = () => innerWidth > 760, P = L3.places, map = L3.map(el, { pad: () => pad(wide(), card) }); map.home(0);
    const samples = () => { const d = h('div'); L3.samples(d, (ref) => tf.run(ref)); return h('div.tk-s', ['Sample shipments:', d]); }, more = (t, kids) => h('details.tk-more', { on: { toggle: () => L3.reach(card) } }, [h('summary', t), ...kids]);
    const show = (r) => {
      if (r.bad) { out.replaceChildren(samples()); return; } zoom.hidden = true; if (!wide()) L3.goto(card, { offset: -76, focus: false });
      if (r.none) { out.replaceChildren(h('div.tk-r', [h('h2', 'Not one of the samples'), h('p.t2', `${r.none} Client service can check it by hand.`), h('div.tk-a', [L3.btn('lg--fill', { href: r.wa, target: '_blank', rel: 'noopener' }, [icon('wa'), 'Ask client service'])])]), samples()); L3.reach(card); map.home(1200); return; }
      const s = r.s; history.replaceState(null, '', '#' + s.ref); out.replaceChildren(h('div.tk-r', [h('h2', s.now), h('p.due', L3.due(s)), h('p.t2', `${s.cargo}. ${P[s.from].name} to ${P[s.to].name}, ${s.mode.toLowerCase()}.`), L3.bands(s.at), L3.steps(s), more('Shipment details', [L3.facts(s)]), more('Documents', [L3.docs(s)]), h('div.tk-a', [L3.btn('lg--fill', { href: L3.trackWa(s), target: '_blank', rel: 'noopener' }, [icon('wa'), 'Ask about this shipment'])])])); card.scrollTop = 0; L3.reach(card);
      map.ship(s).then(() => { if (s.legs.length < 2 || !map.box) return; zoom.hidden = false; const t = h('div.tb', { role: 'radiogroup', 'aria-label': 'Map view' }, [h('button', { type: 'button', role: 'radio', data: { v: 'all' } }, 'Whole trip'), h('button', { type: 'button', role: 'radio', data: { v: 'now' } }, 'Where it is now')]); zoom.replaceChildren(t); L3.tabs(t, { attr: 'aria-checked', pick: (v) => map.go(v === 'now' ? map.here : map.box, 1300) }); });
    };
    const tf = L3.trackForm($('#tk-form'), show); out.replaceChildren(samples()); if (small) tf.input.placeholder = 'Shipment number';
    const asked = () => { const n = decodeURIComponent(location.hash.slice(1)); if (n) tf.run(n, true); return !!n; }; addEventListener('hashchange', asked); L3.on('track:go', (n) => { if (n) tf.run(n); }); L3.on('arrive', () => setTimeout(() => { if (!asked() && !L3.touch()) tf.input.focus({ preventScroll: true }); }, L3.calm() ? 0 : 260));
  };

  /* ---------------------------------------------------------------- the quote page: the calculator, and the container it packs */
  L3.quotePage = () => {
    let pack = null, last = null; const slot = (id) => $('#q-' + id); L3.q = L3.quote(Object.fromEntries(['kind', 'route', 'units', 'pieces', 'extras', 'weights', 'say', 'ccy', 'options', 'done', 'bar'].map((k) => [k, slot(k)]).concat([['at', $('#options')]])), { pack: (...a) => { last = a; if (pack) pack.update(...a); }, onset: () => L3.goto(document.body) });
    const c = slot('pack'), flat = (e) => { console.info('No 3D container here:', e && e.message); c.remove(); $('.pk').classList.add('is-flat'); }; L3.painted(() => L3.near($('.pk'), () => L3.world(c).then((W) => W.packing(c, { calm: L3.calm(), pad: innerWidth > 760 ? [30, 80] : [40, 0] })).then((v) => { pack = L3.hero = v; if (last) v.update(...last); }).catch(flat), '500px'), 260);
  };

  /* ---------------------------------------------------------------- a filled-in form says what the live site would do next, and that this one sends nothing */
  L3.thanks = (name, phone, what) => h('div.cb-ok', { tabindex: -1 }, [icon('check'), h('div', [h('p', `Thank you, ${L3.first(name)}. On the live site we would now have ${what} and call you on ${phone}.`), h('p.cb-d', ['This is a concept, so nothing was sent. ', h('a', { href: '../desk.html' }, 'See it on the enquiries desk'), '.'])])]);

  /* ---------------------------------------------------------------- small contact form: name, phone, message */
  L3.contact = (form) => {
    const f = { n: $('[name=name]', form), p: $('[name=phone]', form), m: $('[name=message]', form) }, err = $('.err', form); form.addEventListener('submit', (e) => { e.preventDefault(); const bad = (i, t) => { err.textContent = t; Object.values(f).forEach((q) => q && q.removeAttribute('aria-invalid')); i.setAttribute('aria-invalid', 'true'); i.focus(); }; if (!f.n.value.trim()) return bad(f.n, 'Please add your name.'); if (!L3.phoneOk(f.p.value)) return bad(f.p, 'Check the phone number. For Kenya it looks like 0725 013 570.'); L3.file('message', { name: f.n.value.trim(), phone: f.p.value.trim(), summary: f.m ? f.m.value.trim() || 'Asked for a call back' : 'Asked for a call back' }); const done = L3.thanks(f.n.value, f.p.value.trim(), 'your message'); form.replaceChildren(done); done.focus(); });
  };
  /* people pick numbers off the page: one tap copies */
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-copy]'); if (b) L3.copy(b.dataset.copy).then((ok) => L3.toast(ok ? 'Copied ' + b.dataset.copy : 'Could not copy. Press and hold to select it.')); });
})();
