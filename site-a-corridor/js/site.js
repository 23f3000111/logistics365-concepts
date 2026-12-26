/* Concept A, Corridor: what each page does. The drive on the home page lives in drive.js. */
(() => {
  const L3 = window.L3, { $, $$, h, icon } = L3, calm = L3.calm(), small = innerWidth < 760, root = document.documentElement; if (window.gsap && window.SplitText) gsap.registerPlugin(SplitText);

  /* ================================================================ between pages: the flag's six bands sweep across, forward or back along the menu */
  const LINE = ['index', 'services', ...L3.services.map((s) => s.page), 'quote', 'track', 'work', 'people', 'contact'], stop = (f) => LINE.indexOf(f.replace('.html', '')), here = Math.max(0, stop(location.pathname.slice(location.pathname.lastIndexOf('/') + 1)));
  const pass = $('.pass'), bands = $$('i', pass), at = (x) => ({ transform: `translateX(${x}%) skewX(-34deg)` }), sweep = (a, b, ms, gap, easing) => Promise.all(bands.map((el, i) => el.animate([at(a), at(b)], { duration: ms, delay: i * gap, easing, fill: 'both' }).finished)).catch(() => {});
  L3.cover = {
    out(to) { const d = stop(to) < here ? -1 : 1; pass.style.visibility = 'visible'; return sweep(106 * d, 0, 300, 20, 'cubic-bezier(.45, 0, .25, 1)').then(() => ({ '--pd': d })); },
    in() { const d = +root.style.getPropertyValue('--pd') || 1; return sweep(0, -106 * d, 440, 24, 'cubic-bezier(.55, 0, .15, 1)'); },
    clear() { pass.style.visibility = ''; bands.forEach((b) => b.getAnimations().forEach((a) => a.cancel())); },
  };

  L3.icons3d(); L3.liquid(document); L3.smooth(); L3.nav($('.nav')); L3.on('leave', () => L3.hero && L3.hero.stop()); L3.on('stay', () => L3.hero && !calm && L3.hero.start()); /* the graphics chip is kept free for the bands */

  /* ================================================================ the flag as a stage. Its bands slide in as the page opens, then the vehicle drives on, and it can be turned.
     A picture takes its place wherever 3D is missing, or slow to come. */
  const stage = (id) => {
    const box = $('.sv-v'), flag = $('.fl'), pic = $('.sv-i'), c = $('.sv-c'), ZOOM = { air: .8, rail: .84, relief: .87, sea: .87, store: .8 }, zoom = () => (small ? 1.04 : 1) * (ZOOM[id] || .9); let view = null, late = 0; flag.style.setProperty('--in', calm ? 1 : 0);
    L3.on('arrive', () => {
      requestAnimationFrame(() => flag.style.setProperty('--in', 1)); if (!c.offsetWidth) return; late = setTimeout(() => box.classList.add('is-pic'), 2800);
      L3.painted(() => L3.world(c).then((W) => W.viewer(c, { calm, small, first: id, lift: small ? .3 : .85 })).then((v) => {
        clearTimeout(late); view = L3.hero = v; const cam = v.cam; cam.zoom = zoom(); cam.updateProjectionMatrix(); v.stage.ticks.push((dt) => { const z = zoom() - cam.zoom; if (Math.abs(z) > .0005) { cam.zoom += z * Math.min(1, dt * 5); cam.updateProjectionMatrix(); } });
        v.show(id); v.start(); if (calm) v.still(); box.classList.remove('is-pic'); box.classList.add('is-live');
      }).catch((e) => { clearTimeout(late); box.classList.add('is-pic'); console.info('Showing a picture instead of 3D:', e.message); }), L3.from ? 90 : 300);
    });
    return (n) => { id = n; pic.src = L3.asset(`img/service/${n}.webp`); if (view) view.show(n); };
  };
  /* a drop of glass that sits under the current icon, goes to the one you point at and comes home */
  const rail = (el) => {
    const items = $$('a', el), now = items.find((a) => a.hasAttribute('aria-current')), d = h('span.tb-d', { 'aria-hidden': 'true' }); el.prepend(d); let was = -1, k = 0;
    const put = (a, jump) => { const i = items.indexOf(a), l = a.offsetLeft, t = a.offsetTop; d.className = 'tb-d' + (jump || was < 0 ? '' : i > was ? ' to-r' : i < was ? ' to-l' : ''); was = i; if (jump) d.style.transition = 'none'; d.style.setProperty('--l', l + 'px'); d.style.setProperty('--r', el.clientWidth - l - a.offsetWidth + 'px'); d.style.top = t + 'px'; d.style.height = a.offsetHeight + 'px'; if (jump) { d.offsetWidth; d.style.transition = ''; } items.forEach((x) => x.classList.toggle('is-lit', x === a)); };
    put(now, true); new ResizeObserver(() => put(now, true)).observe(el); document.fonts && document.fonts.ready.then(() => put(now, true));
    items.forEach((a) => { a.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch') { clearTimeout(k); put(a); } }); a.addEventListener('focus', () => put(a)); }); el.addEventListener('pointerleave', () => { k = setTimeout(() => put(now), 160); }); el.addEventListener('focusout', (e) => { if (!el.contains(e.relatedTarget)) put(now); });
  };

  const PAGE = {
    home() {
      L3.drive(); const f = $('.go-f'); if (!calm) { f.classList.add('is-wait'); L3.near(f, () => f.classList.remove('is-wait'), '0px 0px -20% 0px'); } /* the bands come in once, as you reach the end of the drive */
    },

    /* ---- point at a service and it drives onto the flag; press it and its page opens */
    services() {
      const list = $('.sv-l'), rows = $$('a', list), drop = h('span.sv-d', { 'aria-hidden': 'true' }), show = stage('road'), line = $('.sv-k p'), more = $('[data-k=more]'), cost = $('[data-k=price]'); let on = null, t = 0; list.prepend(drop);
      const put = (jump) => { if (jump) drop.style.transition = 'none'; drop.style.transform = `translateY(${on.offsetTop}px)`; drop.style.height = on.offsetHeight + 'px'; if (jump) { drop.offsetWidth; drop.style.transition = ''; } };
      const pick = (a, jump) => { if (a === on) return; on = a; const s = L3.service(a.dataset.v); rows.forEach((r) => r.classList.toggle('is-lit', r === a)); put(jump); if (!jump) show(s.id); line.textContent = s.line; more.href = s.page + '.html'; L3.label(more, 'About ' + s.name.charAt(0).toLowerCase() + s.name.slice(1)); cost.href = L3.quoteUrl(s.start); };
      rows.forEach((a) => { a.addEventListener('pointerenter', (e) => { if (e.pointerType === 'touch') return; clearTimeout(t); t = setTimeout(() => pick(a), on ? 80 : 0); }); a.addEventListener('focus', () => pick(a)); }); list.addEventListener('pointerleave', () => clearTimeout(t)); pick(rows[0], true); new ResizeObserver(() => put(true)).observe(list);
    },

    service() { const s = L3.service(document.body.dataset.service); stage(s.id); rail($('.sp-n')); L3.runs($('#runs'), s); },

    quote() {
      let pack = null, last = null; const slot = (id) => $('#q-' + id), top = () => L3.goto(document.body);
      L3.q = L3.quote({ kind: slot('kind'), route: slot('route'), units: slot('units'), pieces: slot('pieces'), extras: slot('extras'), weights: slot('weights'), say: slot('say'), ccy: slot('ccy'), options: slot('options'), done: slot('done'), bar: slot('bar'), at: $('#options') }, { pack: (...a) => { last = a; if (pack) pack.update(...a); }, onset: top });
      const c = slot('pack'), flat = () => { c.remove(); $('.pk').classList.add('is-flat'); }; L3.painted(() => L3.near($('.pk'), () => L3.world(c).then((W) => W.packing(c, { calm })).then((v) => { pack = v; if (last) v.update(...last); }).catch(flat), '500px'), 260);
    },

    track() {
      const el = $('#map'), card = $('#tk-card'), out = $('#tk-out'), zoom = $('.tk-z'), wide = () => innerWidth > 980, P = L3.places;
      const map = L3.map(el, { pad: () => (wide() ? { l: card.offsetWidth + 150, t: 130, r: 120, b: 80 } : { l: 100, t: 84, r: 96, b: 84 }) }); map.home(0);
      const samples = () => { const d = h('div'); L3.samples(d, (ref) => tf.run(ref)); return h('div.tk-s', ['Sample shipments:', d]); }, more = (t, kids) => h('details.tk-more', { on: { toggle: () => L3.reach(card) } }, [h('summary', t), ...kids]);
      const show = (r) => {
        if (r.bad) { out.replaceChildren(samples()); return; } zoom.hidden = true; if (!wide()) L3.goto(card, { offset: -76, focus: false });
        if (r.none) { out.replaceChildren(h('div.tk-r', [h('h2', 'Not one of the samples'), h('p.t2', `${r.none} Client service can check it by hand.`), h('div.tk-a', [L3.btn('lg--fill', { href: r.wa, target: '_blank', rel: 'noopener' }, [icon('wa'), 'Ask client service'])])]), samples()); L3.reach(card); map.home(1200); return; }
        const s = r.s; history.replaceState(null, '', '#' + s.ref); out.replaceChildren(h('div.tk-r', [h('h2', s.now), h('p.due', L3.due(s)), h('p.t2', `${s.cargo}. ${P[s.from].name} to ${P[s.to].name}, ${s.mode.toLowerCase()}.`), L3.bands(s.at), L3.steps(s), more('Shipment details', [L3.facts(s)]), more('Documents', [L3.docs(s)]), h('div.tk-a', [L3.btn('lg--fill', { href: L3.trackWa(s), target: '_blank', rel: 'noopener' }, [icon('wa'), 'Ask about this shipment'])])])); card.scrollTop = 0; L3.reach(card);
        map.ship(s).then(() => { if (s.legs.length < 2 || !map.box) return; zoom.hidden = false; const t = h('div.tb.glass', { role: 'radiogroup', 'aria-label': 'Map view' }, [h('button', { type: 'button', role: 'radio', data: { v: 'all' } }, 'Whole trip'), h('button', { type: 'button', role: 'radio', data: { v: 'now' } }, 'Where it is now')]); zoom.replaceChildren(t); L3.tabs(t, { attr: 'aria-checked', pick: (v) => map.go(v === 'now' ? map.here : map.box, 1300) }); });
      };
      const tf = L3.trackForm($('#tk-form'), show); out.replaceChildren(samples()); if (small) tf.input.placeholder = 'Shipment number';
      const asked = () => { const n = decodeURIComponent(location.hash.slice(1)); if (n) tf.run(n, true); return !!n; }; addEventListener('hashchange', asked); L3.on('track:go', (n) => { if (n) tf.run(n); }); L3.on('arrive', () => setTimeout(() => { if (!asked() && !L3.touch()) tf.input.focus({ preventScroll: true }); }, calm ? 0 : 260));
    },

    /* ---- slanted panels, after the strip on the client's own About page */
    work() {
      const sl = $('.sl'), focus = { juba: '40%', steel: '40%', amref: '50%' }, pick = (id) => $$('.sl-i', sl).forEach((n) => { const y = n.dataset.v === id; n.classList.toggle('is-on', y); $('.sl-b', n).setAttribute('aria-expanded', y); });
      L3.work.forEach((w) => sl.append(h('article.sl-i', { data: { v: w.id }, style: { '--o': focus[w.id] } }, [h('img', { src: L3.asset(`img/photo/${w.photo}.webp`), alt: w.alt }), h('span.sl-n', { 'aria-hidden': 'true' }, w.title), h('div.sl-c.glass', [h('h2', w.title), h('p', w.text), h('blockquote', [`“${w.quote}”`, h('cite', w.by)])]), h('button.sl-b', { type: 'button', 'aria-label': w.title, on: { click: () => pick(w.id) } })])));
      const asked = () => { const id = location.hash.slice(1); if (L3.work.some((w) => w.id === id)) pick(id); }; pick('juba'); asked(); addEventListener('hashchange', asked);
    },

    people() {}, contact() { L3.contact($('#ct-form')); },
  };
  PAGE[L3.page]();

  if (small && $('#c-track')) $('#c-track').placeholder = 'Shipment number';
  L3.rise('.hh, .sp h1, .ab-t'); L3.bot = L3.chat({ avoid: small ? '#ct-form, .dr, .tk-c, .qt-o' : '#ct-form', tuck: small ? '' : '.qt-o' }); L3.arrive(); window.ready = 1;
})();
