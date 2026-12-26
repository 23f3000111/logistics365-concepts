/* The chooser. Point at a concept and it previews itself: Corridor travels its route, Day and night moves the sun.
   Without a mouse, without script or with reduced motion it is two pictures and two links. */
(() => {
  const L3 = window.L3, { $, $$, h, clamp } = L3, gate = $('.gate'), A = $('.ga'), B = $('.gb'), calm = L3.calm(); L3.liquid(document);
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), css = (c) => `rgb(${c.map(Math.round).join(' ')})`;

  /* ---------------------------------------------------------------- Corridor: ship, truck, train, plane, depot. Each picture wipes over the last along the logo's slant. */
  let wipes = []; const drive = (p) => wipes.forEach((w, i) => w.style.setProperty('--t', smooth(i + .06, i + .97, p).toFixed(4)));

  /* ---------------------------------------------------------------- Day and night: the same sky the site uses, and four pictures of the island cross-fading under it */
  const DAY = [[0, 'night'], [4.8, 'night'], [5.8, 'dawn'], [7, 'day'], [16.8, 'day'], [18.2, 'dusk'], [19.7, 'night'], [24, 'night']], pics = {}, holder = $('.gb-p'), when = $('.gb-w'), clock = $('time', when); let shown = '', dusk = null;
  const pic = (n) => pics[n] || (pics[n] = holder.appendChild(h('img', { src: L3.asset(`img/still/island-${n}.webp`), alt: '', style: { opacity: 0 } })));
  const lum = (c) => c.map((v) => ((v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)).reduce((a, v, i) => a + v * [.2126, .7152, .0722][i], 0);
  const paint = (hour) => {
    const d = L3.daylight(hour), s = B.style; const deep = mix(d.top, d.mid, .5), pale = mix(d.low, d.mid, .45); let end = deep; for (let q = 0; q < 1 && 1.05 / (lum(end) + .05) < 6; q += .05) end = mix(deep, [9, 26, 66], q); // white text is only used once this is deep enough to read it on
    if (dusk == null) dusk = d.dark ? 1 : 0; for (const k in d.css) s.setProperty('--k-' + k, d.css[k]); s.setProperty('--k-end', css(mix(pale, end, dusk))); s.setProperty('--n', d.night.toFixed(3)); if (B.dataset.dark !== (d.dark ? '1' : '0')) B.dataset.dark = d.dark ? '1' : '0';
    const tall = innerWidth <= innerHeight, a = (d.h - 6) / 12 * Math.PI, at = (q) => [(-Math.cos(q) * (tall ? 38 : 17.5)).toFixed(2) + 'cqw', (-Math.sin(q) * (tall ? 14 : 29)).toFixed(2) + 'cqh'], up = (q) => clamp(.4 + Math.sin(q) * 3, 0, 1), S = at(a), M = at(a + Math.PI), G = Math.sin(a) > -.12 ? S : M;
    for (const [k, v] of [['sx', S[0]], ['sy', S[1]], ['so', up(a)], ['ox', M[0]], ['oy', M[1]], ['oo', up(a + Math.PI) * d.night], ['lx', G[0]], ['ly', G[1]]]) s.setProperty('--' + k, v);
    let i = 0; while (d.h >= DAY[i + 1][0]) i++; const [ha, na] = DAY[i], [hb, nb] = DAY[i + 1]; pic(na); const over = na === nb ? 0 : (d.h - ha) / (hb - ha); if (over) pic(nb); for (const n in pics) { const o = n === na ? 1 : n === nb ? over : 0; pics[n].style.opacity = o; pics[n].style.zIndex = n === nb && over ? 1 : 0; }
    const t = L3.clock(d.h); if (t !== shown) { shown = clock.textContent = t; clock.dateTime = t; when.hidden = false; }
  };

  /* ---------------------------------------------------------------- both follow the pointer a little behind it, and stop drawing when they have caught up */
  let p = 0, pt = 0, hour = L3.nairobi(), ht = null, raf = 0, last = 0; const near = (a, b) => a + ((b - a + 36) % 24) - 12; // the shortest way round the clock
  const tick = (n) => {
    const dt = Math.min(.05, last ? (n - last) / 1000 : .016), k = 1 - Math.exp(-6.5 * dt); last = n; let on = false;
    if (Math.abs(pt - p) > .001) { p += (pt - p) * k; drive(p); on = true; }
    const goal = ht == null ? near(hour, L3.nairobi()) : ht, dark = L3.daylight(hour).dark ? 1 : 0; if (Math.abs(goal - hour) > .004 || Math.abs(dark - dusk) > .004) { hour += (goal - hour) * k; dusk += (dark - dusk) * (1 - Math.exp(-9 * dt)); paint(hour); on = true; } else if (ht == null) hour = L3.nairobi();
    raf = on ? requestAnimationFrame(tick) : 0;
  };
  const wake = () => { if (!raf) { last = 0; raf = requestAnimationFrame(tick); } };
  paint(hour); setInterval(() => { if (ht == null && !document.hidden) { if (calm) paint(L3.nairobi()); else wake(); } }, 15000);

  const lean = (s) => { if (!/^to-/.test(gate.dataset.at || '')) s ? (gate.dataset.at = s) : delete gate.dataset.at; };
  gate.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return; const onA = A.contains(e.target), onB = B.contains(e.target); if (onA || onB) lean(onA ? 'a' : 'b'); if (calm) return; const W = gate.clientWidth, H = gate.clientHeight, x = e.clientX, y = e.clientY;
    if (onA) { pt = Math.round(clamp((x / W - .05) / .5, 0, 1) * wipes.length); /* whole steps, so it never rests on half a truck */ ht = null; }
    else if (onB) { const edge = innerWidth <= innerHeight ? 0 : W * .46 + (H / 2 - y) * .6745 + 60; hour = L3.wrap(hour); ht = 4.6 + 18.8 * clamp((x - edge) / (W - edge - 40), 0, 1); }
    wake();
  }, { passive: true });
  gate.addEventListener('pointerleave', () => { lean(null); ht = null; if (!calm) wake(); });
  $$('.lg[data-go]').forEach((a) => { a.addEventListener('focus', () => { if (a.matches(':focus-visible')) lean(a.dataset.go); }); a.addEventListener('blur', () => lean(null)); });

  /* opening one: the cut runs off the screen, then the site loads */
  $$('[data-go]').forEach((a) => a.addEventListener('click', (e) => { if (calm || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return; e.preventDefault(); gate.dataset.at = 'to-' + a.dataset.go; setTimeout(() => { location.href = a.href; }, 700); }));
  addEventListener('pageshow', (e) => { if (e.persisted) delete gate.dataset.at; });

  /* the rest of the pictures, once the page is up. On the web, also the 3D files both sites need. */
  addEventListener('load', () => setTimeout(() => {
    if (matchMedia('(hover: hover)').matches && !calm) { const box = $('.ga-p'); wipes = ['road', 'rail', 'air', 'store'].map((n) => box.appendChild(h('img.wipe', { src: L3.asset(`img/still/gate-${n}.webp`), alt: '', decoding: 'async' }))); drive(p); ['dawn', 'day', 'dusk', 'night'].forEach(pic); }
    A.insertBefore(h('img.full', { src: L3.asset('img/still/sea.webp'), alt: '', decoding: 'async' }), $('.all', A));
    if (/^http/.test(location.protocol) && !(navigator.connection && navigator.connection.saveData)) ['js/world.js', 'models/kit.js'].forEach((f) => document.head.append(h('link', { rel: 'prefetch', as: 'script', href: L3.asset(f) })));
  }, 500));
  window.ready = true;
})();
