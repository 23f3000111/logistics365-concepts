/* Concept B, Day and night: what each page does. The clock is in hours.js, the dial on the home page in dial.js. */
(() => {
  const L3 = window.L3, { $, $$, h, icon, clamp, DAY, short, sky, deep } = L3, calm = L3.calm(), small = innerWidth < 760; if (window.gsap && window.SplitText) gsap.registerPlugin(SplitText);
  const ease = (t) => (t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2); let hourNow = () => L3.hourOf(location.pathname.slice(location.pathname.lastIndexOf('/') + 1) || 'index');
  /* runs an hour to another the short way round, and calls f with it on every frame */
  const travel = (from, to, ms, f, done) => { let id = 0; if (calm || !ms) { f(L3.wrap(to), 1); done && done(); return () => {}; } const d = short(from, to), t0 = performance.now(), go = (n) => { const t = clamp((n - t0) / ms, 0, 1); f(L3.wrap(from + d * ease(t)), ease(t)); if (t < 1) id = requestAnimationFrame(go); else done && done(); }; id = requestAnimationFrame(go); return () => cancelAnimationFrame(id); };

  /* ================================================================ between pages: the sky closes over the page, the sun or moon runs to the hour of the next one, and that page appears in its light */
  const pass = $('.pass'), pct = (v, u) => (v * 100).toFixed(2) + u, cover = (x) => { const d = L3.daylight(x), c = L3.skyCss(d, deep(d)), p = L3.discs(x); return { '--p-top': c['--k-top'], '--p-mid': c['--k-mid'], '--p-low': c['--k-low'], '--p-n': c['--n'], '--p-sx': pct(p.sun[0], 'vw'), '--p-sy': pct(p.sun[1], 'vh'), '--p-mx': pct(p.moon[0], 'vw'), '--p-my': pct(p.moon[1], 'vh') }; }, paint = (x) => { const c = cover(x); for (const k in c) pass.style.setProperty(k, c[k]); };
  L3.cover = {
    out(to) {
      const a = hourNow(), b = L3.hourOf(to), css = cover(b); pass.style.visibility = 'visible'; paint(a); pass.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 170, easing: 'ease-out', fill: 'both' });
      return new Promise((ok) => { const ms = 290 + Math.abs(short(a, b)) * 14; travel(a, b, ms, paint, () => ok(css)); setTimeout(() => ok(css), ms + 700); });
    },
    in() { return pass.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, easing: 'cubic-bezier(.4, 0, .3, 1)', fill: 'both' }).finished.catch(() => {}); },
    clear() { pass.getAnimations().forEach((a) => a.cancel()); pass.style.visibility = ''; },
  };

  L3.icons3d(); L3.liquid(document); L3.smooth(); L3.nav($('.nav'), { time: (id) => L3.clock(DAY.find((d) => d.id === id).h) }); L3.on('leave', () => L3.hero && L3.hero.stop()); L3.on('stay', () => L3.hero && !calm && L3.hero.start());
  $('.nav-s').addEventListener('submit', (e) => { e.preventDefault(); const i = $('#n-track'); L3.emit('track:go', i.value.trim()); i.blur(); });

  const PAGE = {
    home() { hourNow = L3.dial(); },

    /* ================================================================ the timetable: open a row and the sky moves to that hour */
    services() {
      const tt = $('.tt'), list = $('.tt-l'), knob = $('.tt-k'), rows = $$('.tt-r'); let cur = DAY.find((d) => d.h === L3.AT.services), th = cur.h, tq = deep(L3.daylight(th)), stop = () => {}; hourNow = () => th;
      const slide = (to) => { stop(); const q0 = tq, q1 = deep(L3.daylight(to)); stop = travel(th, to, 500 + Math.abs(short(th, to)) * 95, (x, e) => { th = x; tq = q0 + (q1 - q0) * e; sky(tt, L3.daylight(x), tq); }); };
      const tick = () => { let y = 0; for (let i = 0; i < DAY.length; i++) { const b = $('h2', rows[i]).offsetHeight; if (DAY[i] === (cur || L3.nearest(th))) { knob.style.setProperty('--y', y + b / 2 + 'px'); break; } y += b + 1; } }; new ResizeObserver(tick).observe(list); tick();
      const open = (d) => { cur = d; rows.forEach((r, i) => { const on = DAY[i] === d; r.classList.toggle('is-on', on); $('h2 button', r).setAttribute('aria-expanded', on); }); tick(); if (d) slide(d.h); }; rows.forEach((r, i) => $('h2 button', r).addEventListener('click', () => open(cur === DAY[i] ? null : DAY[i])));
    },

    /* ================================================================ one service: the island close up, at the hour this service is at work. Point at another hour on the line and the day goes there. */
    service() {
      const s = L3.service(document.body.dataset.service), d = DAY.find((q) => q.id === s.id), F = L3.SHOT[s.id], sh = $('.sh'), box = $('.sh-s'), c = $('.sh-c'), line = $('.dl'), stops = $$('a', line); let api = null, x = d.h, q = deep(L3.daylight(x)), stop = () => {}, wait = 0; const few = small && !F.all; hourNow = () => x;
      const frame = () => { const w = box.clientWidth, t = box.clientHeight, [fx, fy, k] = innerWidth > 980 ? F.at : F.small; return { x: w * fx, y: t * fy, half: t * k }; };
      const go = (a) => { if (!api) return; const to = +a.dataset.h, q0 = q, q1 = deep(L3.daylight(to)); stops.forEach((n) => n.classList.toggle('is-lit', n === a)); line.style.setProperty('--at', a.style.getPropertyValue('--h')); if (Math.abs(short(x, to)) < .01) return stop(); stop(); stop = travel(x, to, 420 + Math.abs(short(x, to)) * 55, (v, e) => { x = v; q = q0 + (q1 - q0) * e; const day = L3.daylight(v); sky(sh, day, q); api.hour = v; }); };
      /* the plane keeps its place in the picture and the island turns away below it */
      const chase = (a) => { const jet = a.scene.children.find((o) => Math.abs(o.scale.x - .34) < .001); let was = null; if (jet) a.stage.ticks.push(() => { const n = Math.atan2(jet.position.z, jet.position.x), d = was == null ? 0 : n - was; was = n; if (!a.turn.held) a.turn.yaw += d - Math.round(d / (Math.PI * 2)) * Math.PI * 2; }); };
      const home = stops.find((a) => a.hasAttribute('aria-current')); home.classList.add('is-lit'); stops.forEach((a) => { a.addEventListener('pointerenter', (e) => { if (e.pointerType === 'touch') return; clearTimeout(wait); wait = setTimeout(() => go(a), 130); }); a.addEventListener('focus', () => { if (a.matches(':focus-visible')) go(a); }); }); line.addEventListener('pointerleave', () => { clearTimeout(wait); wait = setTimeout(() => go(home), 260); }); line.addEventListener('focusout', (e) => { if (!line.contains(e.relatedTarget)) go(home); }); L3.on('leave', () => { clearTimeout(wait); stop(); });
      if (!calm) L3.on('arrive', () => L3.painted(() => L3.world(c).then((W) => W.island(c, { small: few, day: L3.daylight, hour: x, yaw: F.yaw, drag: c, onsize: () => { if (api) api.frame(frame()); } })).then((a) => {
        api = L3.hero = a; L3.pose(a, s.id, few); a.frame(frame()); if (F.follow) chase(a); a.start(); requestAnimationFrame(() => requestAnimationFrame(() => sh.classList.add('is-3d')));
      }).catch((e) => console.info('Showing a still picture instead of 3D:', e.message)), L3.from ? 60 : 380)); L3.runs($('#runs'), s);
    },

    quote() {
      let pack = null, last = null; const slot = (id) => $('#q-' + id);
      L3.q = L3.quote({ kind: slot('kind'), route: slot('route'), units: slot('units'), pieces: slot('pieces'), extras: slot('extras'), weights: slot('weights'), say: slot('say'), ccy: slot('ccy'), axis: slot('axis'), done: slot('done'), bar: slot('bar'), at: $('#options') }, { pack: (...a) => { last = a; if (pack) pack.update(...a); }, onset: () => L3.goto(document.body) });
      const c = slot('pack'), flat = () => { c.remove(); $('.pk').classList.add('is-flat'); }; L3.on('arrive', () => L3.painted(() => L3.near($('.pk'), () => L3.world(c).then((W) => W.packing(c, { calm })).then((v) => { pack = v; if (last) v.update(...last); }).catch(flat), '500px'), L3.from ? 90 : 260));
    },

    /* ================================================================ work: noon. The next picture wipes in on the logo's slant. */
    work() {
      const wp = $('.wk-p'), wt = $('.wk-t'), wb = $('.wk-b'), focus = { juba: '42% 50%', steel: '50% 50%', amref: '50% 60%' }; let wn = null; const job = (id) => {
        const w = L3.work.find((x) => x.id === id), first = !wn; wn = id; const img = h('img', { src: L3.asset(`img/photo/${w.photo}.webp`), alt: w.alt, style: { objectPosition: focus[id] } }); wp.append(img); const old = $$('img', wp).slice(0, -1); wb.setAttribute('aria-labelledby', 'wt-' + id); wb.replaceChildren(h('p', w.text), h('blockquote', [`“${w.quote}”`, h('cite', w.by)]));
        if (first || calm) { old.forEach((o) => o.remove()); return; } const go = () => { img.animate([{ clipPath: 'polygon(calc(100% + 150px) 0, 200% 0, 200% 100%, 100% 100%)' }, { clipPath: 'polygon(0 0, 200% 0, 200% 100%, -150px 100%)' }], { duration: 950, easing: 'cubic-bezier(.7, 0, .16, 1)', fill: 'backwards' }).finished.then(() => old.forEach((o) => o.remove()), () => {}); img.animate([{ transform: 'scale(1.16) translateX(5%)' }, { transform: 'none' }], { duration: 1300, easing: 'cubic-bezier(.16, 1, .3, 1)' }); }; img.decode ? img.decode().then(go, go) : go(); if (window.gsap) gsap.from(wb.children, { opacity: 0, y: 14, duration: .55, stagger: .08, ease: 'power2.out', delay: .18 });
      };
      const asked = () => { const id = location.hash.slice(1); return L3.work.some((w) => w.id === id) ? id : null; }, first = asked() || 'juba', tabs = L3.tabs(wt, { pick: job, value: first }); job(first); addEventListener('hashchange', () => { const id = asked(); if (id) tabs.set(id); });
    },

    /* ================================================================ people: dusk, and the windows light up one after another, once */
    people() { L3.on('arrive', () => setTimeout(() => $('.pp-g').classList.add('is-lit'), 220)); },

    /* ================================================================ tracking: a departure board whose plates flip to the text */
    track() {
      class Flap {
        constructor(cls, text) { this.a = h('span.u'); this.b = h('span.l'); this.el = h('div.fp' + (cls ? '.' + cls : ''), { 'aria-hidden': 'true' }, [this.a, this.b]); this.now = ''; this.want = text; }
        turn(text, ms) { return new Promise((ok) => { const c = h('span.u', this.now), d = h('span.l', text); this.a.textContent = text; d.style.transform = 'rotateX(90deg)'; this.el.append(c, d); c.animate([{ transform: 'rotateX(0)' }, { transform: 'rotateX(-90deg)' }], { duration: ms * .5, easing: 'ease-in', fill: 'forwards' }).finished.then(() => { c.remove(); d.animate([{ transform: 'rotateX(90deg)' }, { transform: 'rotateX(0)' }], { duration: ms * .6, easing: 'cubic-bezier(.3, 1.4, .5, 1)', fill: 'forwards' }).finished.then(() => { this.b.textContent = this.now = text; d.remove(); ok(); }); }); }); }
        async to(text, via = [], wait = 0) { const me = this.job = {}; if (calm || !this.el.animate) { this.a.textContent = this.b.textContent = this.now = text; return; } await new Promise((k) => setTimeout(k, wait)); for (const t of [...via, text]) { if (this.job !== me) return; await this.turn(t, 210); } }
      }
      const board = $('#board'), P = L3.places, COL = [['ref', 'Reference', (s) => s.ref], ['cargo', 'Cargo', (s) => s.cargo.split(/ and | for |, /)[0]], ['from', 'From', (s) => P[s.from].name], ['to', 'To', (s) => P[s.to].name], ['due', 'Due', (s) => (s.eta === 0 ? 'Today' : s.eta === 1 ? 'Tomorrow' : L3.date(L3.day(s.eta)))], ['now', 'Now', (s) => s.now]], pool = { ref: ['L365-23998', 'L365-24015', 'L365-24063'], cargo: ['Tea', 'Billets', 'Spare parts', 'Coffee'], from: ['Mumbai', 'Dubai', 'Mombasa'], to: ['Kigali', 'Nairobi', 'London'], due: ['Today', L3.date(L3.day(9)), L3.date(L3.day(2))], now: ['Customs cleared', 'Loaded on board', 'At the border'] };
      board.append(h('div.fb-h', { 'aria-hidden': 'true' }, COL.map(([, n]) => h('span', n)))); const lines = L3.shipments.map((s) => { const cells = COL.map(([k, , f]) => new Flap('c-' + k + (k === 'now' ? '.fp-l' : ''), f(s))); return { s, cells, el: h('button.fb-r', { type: 'button', 'aria-label': `${s.ref}: ${s.cargo}, ${P[s.from].name} to ${P[s.to].name}. ${L3.due(s)}. ${s.now}.`, 'aria-pressed': 'false', on: { click: () => tf.run(s.ref) } }, cells.map((c) => c.el)) }; }); board.append(...lines.map((l) => l.el));
      const spinLine = (l, n, wait) => l.cells.forEach((c, i) => { const q = pool[COL[i][0]], via = []; for (let k = 0; k < n; k++) via.push(q[(k + i + lines.indexOf(l)) % q.length]); c.to(c.want, via, wait + i * 70); });

      const mapEl = $('#map'), card = $('#tk-card'), out = $('#tk-out'), zoom = $('.tk-z'), stage = $('.tk-b'), wide = () => innerWidth > 980, map = L3.map(mapEl, { pad: () => wide() ? { l: card.hidden ? 110 : card.offsetWidth + 150, t: 120, r: 130, b: 90 } : { l: 100, t: 84, r: 106, b: 84 } }); map.home(0);
      const more = (t, kids) => h('details.tk-more', { on: { toggle: () => L3.reach(card) } }, [h('summary', t), ...kids]);
      const show = (r) => {
        if (r.bad) return; zoom.hidden = true; card.hidden = false; lines.forEach((l) => { const on = l.s === r.s; l.el.classList.toggle('is-on', on); l.el.setAttribute('aria-pressed', on); if (on) spinLine(l, 1, 0); }); L3.goto(stage, { offset: wide() ? -58 : -80, focus: false });
        if (r.none) { out.replaceChildren(h('div.tk-r', [h('h2', 'Not one of the samples'), h('p.t2', `${r.none} Client service can check it by hand.`), h('div.tk-a', [L3.btn('lg--fill', { href: r.wa, target: '_blank', rel: 'noopener' }, [icon('wa'), 'Ask client service'])])])); L3.reach(card); map.home(1200); return; }
        const s = r.s; history.replaceState(null, '', '#' + s.ref); out.replaceChildren(h('div.tk-r', [h('h2', s.now), h('p.due', L3.due(s)), h('p.t2', `${s.cargo}. ${P[s.from].name} to ${P[s.to].name}, ${s.mode.toLowerCase()}.`), L3.bands(s.at), L3.steps(s), more('Shipment details', [L3.facts(s)]), more('Documents', [L3.docs(s)]), h('div.tk-a', [L3.btn('lg--fill', { href: L3.trackWa(s), target: '_blank', rel: 'noopener' }, [icon('wa'), 'Ask about this shipment'])])])); card.scrollTop = 0; L3.reach(card);
        map.ship(s).then(() => { if (s.legs.length < 2 || !map.box) return; zoom.hidden = false; const t = h('div.tb', { role: 'radiogroup', 'aria-label': 'Map view' }, [h('button', { type: 'button', role: 'radio', data: { v: 'all' } }, 'Whole trip'), h('button', { type: 'button', role: 'radio', data: { v: 'now' } }, 'Where it is now')]); zoom.replaceChildren(t); L3.tabs(t, { attr: 'aria-checked', pick: (v) => map.go(v === 'now' ? map.here : map.box, 1300) }); });
      };
      const tf = L3.trackForm($('#tk-form'), show), asked = () => { const n = decodeURIComponent(location.hash.slice(1)); if (n) tf.run(n, true); return !!n; }; if (small) tf.input.placeholder = 'Shipment number';
      addEventListener('hashchange', asked); L3.on('track:go', (n) => { if (n) tf.run(n); else tf.input.focus(); }); L3.on('arrive', () => { lines.forEach((l, i) => spinLine(l, 3, i * 190)); setTimeout(() => { if (!asked() && !L3.touch()) tf.input.focus({ preventScroll: true }); }, calm ? 0 : 420); });
    },

    contact() { L3.contact($('#ct-form')); },
  };
  PAGE[L3.page]();

  if (small && $('#c-track')) $('#c-track').placeholder = 'Shipment number';
  L3.rise('.hh, .sh h1, .ab-t'); L3.bot = L3.chat({ avoid: small ? '#ct-form, .he, .tk-c, .ax-w, .dn, #tk-form' : '#ct-form', tuck: small ? '' : '.ax-w, .dn, .tk-w' }); L3.arrive(); window.ready = 1;
})();
