/* Concept A, Corridor: what each page does. The drive on the home page lives in drive.js. */
(() => {
  const L3 = window.L3, { $, $$, h } = L3, calm = L3.calm(), small = innerWidth < 760; if (window.gsap && window.SplitText) gsap.registerPlugin(SplitText);

  /* no L3.cover here: pages of this site change at once, with nothing sliding across */
  L3.liquid(document); L3.smooth(); L3.nav($('.nav')); L3.on('leave', () => L3.hero && L3.hero.stop()); L3.on('stay', () => L3.hero && L3.hero.start());

  const PAGE = {
    home() { L3.drive(); },

    /* point at a service and its photograph slides up; press it and its page opens */
    services() {
      const rows = $$('.sv-l a'), figs = $$('.sv-v figure'), line = $('.sv-k p'), cost = $('[data-k=price]'); let on = null, t = 0;
      const pick = (a) => { if (a === on) return; on = a; const s = L3.service(a.dataset.v); rows.forEach((r) => r.classList.toggle('is-lit', r === a)); figs.forEach((f) => { const y = f.dataset.v === s.id; f.classList.toggle('is-was', !y && f.classList.contains('is-on')); f.classList.toggle('is-on', y); if (y) $('img', f).loading = 'eager'; }); line.textContent = s.good; cost.href = L3.quoteUrl(s.start); };
      rows.forEach((a) => { a.addEventListener('pointerenter', (e) => { if (e.pointerType === 'touch') return; clearTimeout(t); t = setTimeout(() => pick(a), 90); }); a.addEventListener('focus', () => pick(a)); a.addEventListener('pointerleave', () => clearTimeout(t)); }); pick(rows[0]); L3.compare($('#cmp'));
      L3.painted(() => figs.forEach((f) => { $('img', f).loading = 'eager'; }), 900);
    },

    service() { L3.runs($('#runs'), L3.service(document.body.dataset.service)); },
    quote() { L3.quotePage(); },
    track() { L3.trackPage({ small, pad: (wide, card) => (wide ? { l: card.offsetWidth + 150, t: 60, r: 120, b: 80 } : { l: 70, t: 50, r: 70, b: 60 }) }); },

    /* three jobs, one open at a time */
    work() {
      const sl = $('.sl'), focus = { juba: '40%', steel: '40%', amref: '50%' }, pick = (id) => $$('.sl-i', sl).forEach((n) => { const y = n.dataset.v === id; n.classList.toggle('is-on', y); $('.sl-c', n).inert = !y; $('.sl-b', n).setAttribute('aria-expanded', y); });
      L3.work.forEach((w) => sl.append(h('article.sl-i', { data: { v: w.id }, style: { '--o': focus[w.id] } }, [h('img', { src: L3.asset(`img/photo/${w.photo}.webp`), alt: w.alt }), h('span.sl-n', { 'aria-hidden': 'true' }, w.title), h('div.sl-c', [h('h2', w.title), h('p', w.text), h('blockquote', [`“${w.quote}”`, h('cite', w.by)])]), h('button.sl-b', { type: 'button', 'aria-label': w.title, on: { click: () => pick(w.id) } })])));
      const asked = () => { const id = location.hash.slice(1); if (L3.work.some((w) => w.id === id)) pick(id); }; pick('juba'); asked(); addEventListener('hashchange', asked);
    },

    people() {}, contact() { L3.contact($('#ct-form')); L3.asks($('.fq')); },
  };
  PAGE[L3.page]();

  if (small && $('#c-track')) $('#c-track').placeholder = 'Shipment number';
  L3.rise('.hh, .sp h1'); L3.shots('.ph:is(figure), .cd figure'); L3.bot = L3.chat({ quiet: '.con, .pk', avoid: small ? '#ct-form, .dr, .tk-c, .qt-o' : '#ct-form', tuck: small ? '' : '.qt-o' }); L3.arrive(); window.ready = 1;
})();
