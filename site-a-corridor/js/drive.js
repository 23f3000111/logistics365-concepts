/* Concept A, Corridor: the drive from the ship to the depot on the home page, moved by scrolling, and the quick tools on top of it.
   The drive is a filmed 3D scene: 241 pictures, five stops. Pictures load coarse to fine, so it can be scrolled at once and sharpens as it goes. */
(() => {
  const L3 = window.L3, { $, $$, h, clamp } = L3, calm = L3.calm(), tall = innerWidth < 760 && innerHeight > innerWidth, N = 241;

  /* ---------------------------------------------------------------- the film. Only the pictures around the current one are kept ready to draw. */
  const film = (canvas, { step, dir, w, hh, onready }) => {
    const n = Math.floor((N - 1) / step) + 1, url = (i) => `img/${dir}/${String(i * step).padStart(3, '0')}.webp`, img = [], bmp = new Map(), KEEP = tall ? 14 : 22, g = canvas.getContext('2d', { alpha: false, desynchronized: false }); canvas.width = w; canvas.height = hh;
    let want = 0, at = 0, shown = -1, on = true, raf = 0, ready = false, way = 1, first = null; const order = [], seen = new Set(), add = (i) => { if (i < n && !seen.has(i)) { seen.add(i); order.push(i); } }; for (let k = 0; k < 5; k++) add(Math.round(k * (n - 1) / 4)); for (let s = 32; s >= 1; s >>= 1) for (let i = 0; i < n; i += s) add(i);
    const near = (i) => { if (img[i]) return i; for (let d = 1; d < n; d++) { if (img[i - d]) return i - d; if (img[i + d]) return i + d; } return -1; };
    const prep = (i) => { if (i < 0 || i >= n || !img[i] || bmp.has(i)) return; bmp.set(i, null); (window.createImageBitmap ? createImageBitmap(img[i]) : img[i].decode().then(() => img[i])).then((b) => { if (bmp.has(i)) { bmp.set(i, b); kick(); } else if (b.close) b.close(); }).catch(() => bmp.delete(i)); };
    const trim = (c) => { if (bmp.size <= KEEP) return; [...bmp.keys()].sort((a, b) => Math.abs(b - c) - Math.abs(a - c)).slice(0, bmp.size - KEEP).forEach((i) => { const b = bmp.get(i); if (i !== shown && b) { b.close && b.close(); bmp.delete(i); } }); };
    const draw = () => {
      raf = 0; if (!on) return; at += ready ? (want - at) * .34 : want - at; if (Math.abs(want - at) < .04) at = want; const c = near(Math.round(at)); if (c < 0 || (!ready && want === first && Math.abs(c - at) > 2)) return; /* until the scroll moves, the still picture stays until its own place in the film has arrived */
      for (let k = 0; k <= 7; k++) { prep(c + k * way); if (k < 4) prep(c - k * way); } trim(c); let i = bmp.get(c) ? c : -1; if (i < 0) for (let d = 1; d < 9 && i < 0; d++) { if (bmp.get(c - d * way)) i = c - d * way; else if (bmp.get(c + d * way)) i = c + d * way; }
      if (i >= 0 && i !== shown) { g.drawImage(bmp.get(i), 0, 0, w, hh); shown = i; if (!ready) { ready = true; onready(); } } if (at !== want || shown !== c) kick();
    }; const kick = () => { if (!raf && on) raf = requestAnimationFrame(draw); };
    let q = 0, busy = 0; const live = new Map(), pull = () => { while (busy < 6 && q < order.length && on) { const i = order[q++], im = new Image(); busy++; live.set(i, im); im.decoding = 'async'; im.onload = () => { live.delete(i); img[i] = im; busy--; if (Math.abs(i - at) < 12 || !ready) kick(); pull(); }; im.onerror = () => { live.delete(i); busy--; pull(); }; im.src = url(i); } }; pull();
    return { set(p) { const v = p * (n - 1); way = v >= want ? 1 : -1; want = v; if (first === null) first = v; kick(); }, stop() { on = false; cancelAnimationFrame(raf); raf = 0; live.forEach((im, i) => { im.onload = im.onerror = null; im.src = ''; order.splice(q, 0, i); }); live.clear(); busy = 0; /* what was still on its way is asked for again later */ }, start() { on = true; kick(); pull(); }, get at() { return shown * step; }, get loaded() { return img.filter(Boolean).length; } };
  };

  L3.drive = () => {
    const STOPS = [['Sea', 0], ['Road', .25], ['Rail', .5], ['Air', .75], ['Store', 1]], RANGE = [[-1, .13], [.17, .35], [.39, .61], [.65, .85], [.89, 2]], dr = $('.dr'), chs = $$('.ch'), rail = $('.rl'), pic = $('.dr-p'); let reel = null, p = 0, on = 0;
    const span = () => dr.offsetHeight - innerHeight, jump = (i) => { const y = dr.offsetTop + span() * STOPS[i][1]; L3.lenis ? L3.lenis.scrollTo(y, { duration: 1.3 + Math.abs(STOPS[i][1] - p) * 5, easing: (x) => x < .5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2 }) : scrollTo(0, y); };
    const stops = STOPS.map(([name], i) => h('button', { type: 'button', on: { click: () => jump(i) } }, name)); rail.append(h('span.rl-p', { 'aria-hidden': 'true' }), ...stops); let lit = -1; const light = (i) => { if (i === lit) return; lit = i; stops.forEach((b, k) => k === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); };

    /* the words for each stop: lines slide out of a mask, in from below going forward and from above coming back */
    const parts = new Map(), cut = (c) => { if (parts.has(c)) return parts.get(c); const s = SplitText.create($('h1, h2', c), { type: 'lines', mask: 'lines', linesClass: 'ln', aria: 'none' }), o = { lines: s.lines, rest: $$('p, .lg', c), s }; parts.set(c, o); return o; };
    const swap = (n, dir) => { if (n === on) return; const a = chs[on], b = chs[n]; on = n; if (calm || !window.gsap) { a && a.classList.remove('is-on'); b && b.classList.add('is-on'); return; } if (a) { const q = cut(a); gsap.killTweensOf([q.lines, q.rest]); gsap.to(q.lines, { yPercent: -108 * dir, duration: .4, stagger: .03, ease: 'power3.in' }); gsap.to(q.rest, { autoAlpha: 0, duration: .25, onComplete: () => a !== chs[on] && a.classList.remove('is-on') }); } if (b) { b.classList.add('is-on'); const q = cut(b); gsap.killTweensOf([q.lines, q.rest]); gsap.fromTo(q.lines, { yPercent: 108 * dir }, { yPercent: 0, duration: .95, stagger: .08, ease: 'expo.out', delay: .12 }); gsap.fromTo(q.rest, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: .6, stagger: .07, ease: 'power2.out', delay: .34 }); } };
    addEventListener('resize', () => { parts.forEach((q, c) => { if (c !== chs[on]) { gsap.set([q.lines, q.rest], { clearProps: 'all' }); q.s.revert(); parts.delete(c); } }); });

    let last = 0, still = 0; const drive = () => {
      p = clamp((scrollY - dr.offsetTop) / span(), 0, 1); const dir = p >= last ? 1 : -1; last = p; swap(RANGE.findIndex(([a, b]) => p >= a && p < b), dir); let near = 0; STOPS.forEach((s, i) => { if (Math.abs(s[1] - p) < Math.abs(STOPS[near][1] - p)) near = i; }); light(near); rail.style.setProperty('--p', p.toFixed(4));
      if (reel) reel.set(p); else if (near !== still) { still = near; pic.src = `img/stop/${near}.webp`; }
    };
    addEventListener('scroll', drive, { passive: true }); addEventListener('resize', drive); drive();
    if (window.gsap && !calm && scrollY < 80) document.fonts.ready.then(() => { const q = cut(chs[0]); gsap.from(q.lines, { yPercent: 110, duration: 1.2, stagger: .1, ease: 'expo.out', delay: .1 }); gsap.from(q.rest, { autoAlpha: 0, y: 16, duration: .8, delay: .5 }); gsap.from('.con, .rl', { y: 40, autoAlpha: 0, duration: 1.1, stagger: .1, ease: 'expo.out', delay: .35, clearProps: 'all' }); });
    if (!calm) L3.painted(() => { reel = L3.hero = film($('.dr-c'), { ...(tall ? { step: 2, dir: 'drive-s', w: 720, hh: 900 } : { step: 1, dir: 'drive', w: 1440, hh: 810 }), onready: () => dr.classList.add('is-run') }); reel.set(p); new IntersectionObserver(([e]) => (e.isIntersecting ? reel.start() : reel.stop()), { rootMargin: '200px' }).observe(dr); }, 200);

    /* ---- quick tools */
    const panels = { track: $('#p-track'), quote: $('#p-quote'), ask: $('#p-ask') }; L3.tabs($('.con .tb'), { pick: (v) => { for (const k in panels) panels[k].hidden = k !== v; } }); L3.quick(panels);
  };
})();
