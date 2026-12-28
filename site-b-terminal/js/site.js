/* Concept B, Terminal: what each page does. */
(() => {
  const L3 = window.L3, { $, $$, h, icon } = L3, calm = L3.calm(), small = innerWidth < 760; if (window.gsap && window.SplitText) gsap.registerPlugin(SplitText);

  /* ================================================================ between pages: the two doors of a container close, and open on the next page */
  const [left, right, name] = $('.dors').children, move = (el, a, b, ms, easing, delay = 0) => el.animate([a, b], { duration: ms, easing, delay, fill: 'both' }).finished, x = (v) => ({ transform: `translateX(${v}%)` }), IN = 'cubic-bezier(.7, 0, .2, 1)';
  L3.cover = {
    out() { move(name, { opacity: 0 }, { opacity: 1 }, 200, 'ease-out', 260).catch(() => {}); return Promise.all([move(left, x(-101), x(0), 430, IN), move(right, x(101), x(0), 430, IN)]).then(() => ({ '--pd': 1 })).catch(() => ({})); },
    in() { move(name, { opacity: 1 }, { opacity: 0 }, 160, 'ease-in').catch(() => {}); return Promise.all([move(left, x(0), x(-101), 560, IN, 80), move(right, x(0), x(101), 560, IN, 80)]).catch(() => {}); },
    clear() { [left, right, name].forEach((n) => n.getAnimations().forEach((a) => a.cancel())); },
  };
  L3.go3 = 'dash'; L3.liquid(document); L3.smooth(); L3.nav($('.nav')); L3.on('leave', () => L3.hero && L3.hero.stop && L3.hero.stop()); L3.on('stay', () => L3.hero && L3.hero.start && L3.hero.start());

  const PAGE = {
    home() {
      /* ---- one moving scene for each service. Pick one and it is drawn over the last: the trucks give way to ships, the ships to aircraft. Each starts at its first picture */
      const stage = $('.yd'), scenes = $$('.yd-s'), tabs = $$('.yd-t button'), link = $('.yd-l'), made = {}; let on = 'road', seen = true, timer = 0;
      const slot = (id) => scenes.find((s) => s.dataset.v === id), make = (id) => { if (!made[id]) { made[id] = L365Yard(slot(id), 'img/yard/', id, { calm }); $('img', slot(id)).loading = 'eager'; } return made[id]; }, play = () => Object.keys(made).forEach((id) => made[id][seen && id === on ? 'play' : 'stop']());
      const pick = (id, focus) => {
        if (id === on) return; const was = on, y = make(id); on = id; y.reset(); scenes.forEach((s) => { s.classList.toggle('is-was', s.dataset.v === was); s.classList.toggle('is-on', s.dataset.v === id); });
        tabs.forEach((b) => { const sel = b.dataset.v === id; b.setAttribute('aria-selected', sel); b.tabIndex = sel ? 0 : -1; if (sel && focus) b.focus(); }); const s = L3.service(id); link.href = s.page + '.html'; $('span', link).textContent = s.name;
        if (seen) y.play(); clearTimeout(timer); timer = setTimeout(() => { scenes.forEach((q) => q.classList.remove('is-was')); play(); }, calm ? 0 : 1100);   /* the last scene keeps moving until it is covered */
      };
      tabs.forEach((b, i) => { b.tabIndex = i ? -1 : 0; b.addEventListener('click', () => pick(b.dataset.v)); b.addEventListener('pointerenter', () => make(b.dataset.v)); b.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); pick(tabs[(i + d + tabs.length) % tabs.length].dataset.v, true); } }); });
      L3.painted(() => {
        /* the scenes nobody has asked for yet are fetched one by one, after the first is running; a phone gets only their first pictures until it asks */
        const few = small || (navigator.connection && navigator.connection.saveData);
        make('road').ready.then(() => { play(); if (few) return L3.idle(() => scenes.forEach((s) => { $('img', s).loading = 'eager'; })); ['sea', 'air', 'store'].reduce((p, id) => p.then(() => new Promise((go) => L3.idle(() => make(id).ready.then(go)))), Promise.resolve()); });
        new IntersectionObserver(([e]) => { seen = e.isIntersecting; play(); }).observe(stage);
      }, 250);
      L3.hero = { stop() { seen = false; play(); }, start() { seen = true; play(); } }; L3.yard = { made, pick, get on() { return on; } };
      if (!calm && window.gsap && !document.documentElement.classList.contains('is-in')) gsap.from('.yd-p > *', { y: 18, autoAlpha: 0, duration: .8, stagger: .07, ease: 'power3.out', clearProps: 'all' });

      /* ---- the four vehicles come in from the side they drive from */
      if (!calm) { const o = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { o.unobserve(e.target); e.target.classList.add('is-in'); } }), { rootMargin: '0px 0px -18% 0px' }); $$('.vh-i').forEach((n) => { if (n.getBoundingClientRect().top > innerHeight) { n.classList.add('is-off'); o.observe(n); } }); }

      /* ---- what clients say, one at a time */
      const box = $('.tm-w'), W = L3.work; let k = 0; const quote = h('blockquote'), by = h('p.tm-c'), pic = h('div.tm-p'), pics = W.map((w, i) => { const im = h('img', { src: L3.asset(`img/photo/${w.photo}-s.webp`), alt: w.alt, loading: 'lazy' }); if (!i) im.className = 'is-on'; return im; }); pic.append(...pics);
      const say = (n, first) => { k = n; const set = () => { quote.textContent = `“${W[n].quote}”`; by.replaceChildren(h('b', W[n].by), h('a.txt', { href: 'work.html#' + W[n].id }, W[n].title)); }; pics.forEach((p, i) => p.classList.toggle('is-on', i === n)); if (first || calm || !window.gsap) return set(); gsap.to([quote, by], { x: -26, autoAlpha: 0, duration: .24, ease: 'power2.in', onComplete: () => { set(); gsap.fromTo([quote, by], { x: 34, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: .6, stagger: .06, ease: 'power3.out' }); } }); };
      say(0, true); box.append(pic, h('div.tm-x', { 'aria-live': 'polite' }, [quote, by]), L3.btn('lg--ink lg--go', { on: { click: () => say((k + 1) % W.length) } }, 'Next client'));
      L3.quick({ track: $('#p-track'), quote: $('#p-quote') });
    },
    services() { L3.compare($('#cmp')); },
    service() { L3.runs($('#runs'), L3.service(document.body.dataset.service)); L3.quick({ track: $('#p-track') }); },
    quote() { L3.quotePage(); },
    track() { L3.trackPage({ small, pad: (wide) => (wide ? { l: 130, t: 70, r: 120, b: 90 } : { l: 70, t: 50, r: 70, b: 60 }) }); },
    work() { const to = () => { const el = document.getElementById(location.hash.slice(1)); if (el) L3.goto(el); }; if (location.hash) L3.on('arrive', () => setTimeout(to, 200)); addEventListener('hashchange', to); },
    people() {}, contact() { L3.contact($('#ct-form')); L3.asks($('.fq')); },
  };
  PAGE[L3.page]();

  if (small && $('#c-track')) $('#c-track').placeholder = 'Shipment number';
  L3.rise('.hh'); L3.shots('.ph:is(figure), .sx-c figure'); L3.bot = L3.chat({ quiet: '.con, .pk', avoid: small ? '#ct-form, .yd, .tk-c, .qt-o, .mq-f' : '#ct-form, .mq-f', tuck: small ? '' : '.qt-o' }); L3.arrive(); window.ready = 1;
})();
