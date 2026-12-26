/* Liquid glass: buttons that hold liquid, tabs with a stretching droplet, and the 3D icons that turn when you point at them. */
(() => {
  const L3 = window.L3, { h, $$, clamp } = L3, N = 12;

  /* ---------------------------------------------------------------- one button is one vial: a row of springs for the surface */
  const live = new Set(); let raf = 0, last = 0;
  const io = new IntersectionObserver((es) => es.forEach((e) => { const v = e.target.vial; if (!e.isIntersecting || !v) return; io.unobserve(e.target); v.box(); v.goal = v.rest; v.tv += 1.5; for (let i = 0; i <= N; i++) v.v[i] += Math.sin(i * .42 + v.ph) * 3.2; v.wake(); }), { threshold: .4 });
  const ro = new ResizeObserver((es) => es.forEach((e) => { const v = e.target.vial; if (v && e.target.offsetWidth) { v.box(); v.paint(); } }));
  class Vial {
    constructor(el) {
      this.el = el; el.vial = this; this.solid = el.classList.contains('lg--fill'); this.rest = this.solid ? .90 : .0; this.level = this.rest; this.goal = this.rest; this.lv = 0; this.tilt = 0; this.tv = 0; this.ph = (Vial.n = (Vial.n || 0) + 1) * 1.7; this.y = new Float32Array(N + 1); this.v = new Float32Array(N + 1); this.box();
      const t = h('span.lg-t'); while (el.firstChild) t.append(el.firstChild); this.t = t; this.t2 = t.cloneNode(true); this.q = h('span.lg-q', { 'aria-hidden': 'true' }, [this.t2]); el.append(t, this.q, h('span.lg-s', { 'aria-hidden': 'true' })); el.classList.add('is-live'); this.paint(); ro.observe(el); if (this.solid && !L3.calm()) { this.level = .16; this.goal = .16; this.paint(); io.observe(el); }
      el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'touch') return; this.box(); this.px = e.clientX; this.goal = 1.16; this.hit(e, -5.2); }); el.addEventListener('pointerleave', () => { this.goal = this.rest; this.tv += .9 * (Math.random() < .5 ? -1 : 1); this.wake(); });
      el.addEventListener('pointermove', (e) => { const dx = clamp(e.clientX - this.px, -26, 26); this.px = e.clientX; el.style.setProperty('--mx', (e.clientX - this.r.left).toFixed(0) + 'px'); el.style.setProperty('--my', (e.clientY - this.r.top).toFixed(0) + 'px'); this.tv -= dx * .030; const i = this.col(e); this.v[i] += Math.abs(dx) * .22; this.wake(); }, { passive: true });
      el.addEventListener('pointerdown', (e) => { this.box(); this.goal = 1.16; this.hit(e, 9); }); el.addEventListener('pointerup', (e) => { if (e.pointerType === 'touch') { clearTimeout(this.k); this.k = setTimeout(() => { this.goal = this.rest; this.wake(); }, 420); } }); el.addEventListener('pointercancel', () => { this.goal = this.rest; this.wake(); });
      el.addEventListener('focus', () => { if (el.matches(':focus-visible')) { this.box(); this.goal = 1.16; this.tv += .6; this.wake(); } }); el.addEventListener('blur', () => { this.goal = this.rest; this.wake(); });
    }
    box() { this.r = this.el.getBoundingClientRect(); this.w = this.el.offsetWidth || 160; this.hh = this.el.offsetHeight || 52; }
    col(e) { return clamp(Math.round((e.clientX - this.r.left) / this.w * N), 0, N); }
    hit(e, f) { const i = this.col(e); for (let k = -2; k <= 2; k++) if (i + k >= 0 && i + k <= N) this.v[i + k] += f * (1 - Math.abs(k) * .28); this.wake(); }
    slosh(f) { this.box(); this.tv += f; this.wake(); }
    wake() { if (L3.calm()) { this.level = this.goal; this.paint(); return; } live.add(this); if (!raf) { last = 0; raf = requestAnimationFrame(loop); } }
    step(dt, draw) {
      const a = 150 * (this.goal - this.level) - 15 * this.lv; this.lv += a * dt; this.level += this.lv * dt; this.tv += (-62 * this.tilt - 3.6 * this.tv) * dt; this.tilt += this.tv * dt; let e = Math.abs(this.goal - this.level) * 40 + Math.abs(this.lv) * 8 + Math.abs(this.tilt) * 20 + Math.abs(this.tv) * 3; const y = this.y, v = this.v;
      for (let i = 0; i <= N; i++) { const j = Math.max(0, i - 1), k = Math.min(N, i + 1); v[i] += (-120 * y[i] + 420 * (y[j] + y[k] - 2 * y[i]) + 26 * (v[j] + v[k] - 2 * v[i])) * dt; v[i] *= Math.exp(-4.4 * dt); } for (let i = 0; i <= N; i++) { y[i] += v[i] * dt * 8; e += Math.abs(y[i]) * .6 + Math.abs(v[i]) * .3; } if (draw) this.paint(); return e > .5;
    }
    paint() {
      const { w, hh: H, y } = this, top = H * (1 - this.level), sl = this.tilt * H * .55, sw = Math.min(1.7, H * .034), at = (i) => { const e = Math.min(i, N - i); return clamp(top + sl * (i / N - .5) * 2 + y[i] + Math.sin(i / N * 5.4 + this.ph) * sw - (e < 1 ? 2.4 : e < 2 ? .8 : 0), -4, H + 4); }; if (!this.solid && this.level < .015 && !this.goal) { this.q.style.clipPath = 'inset(100% 0 0 0)'; return; }
      let p = `M0 ${H + 2}L0 ${at(0).toFixed(1)}`; const dx = w / N; for (let i = 0; i < N; i++) { const a = at(i), b = at(i + 1); p += `Q${(i * dx).toFixed(1)} ${a.toFixed(1)} ${((i + .5) * dx).toFixed(1)} ${((a + b) / 2).toFixed(1)}`; } this.q.style.clipPath = `path("${p}L${w} ${at(N).toFixed(1)}L${w} ${H + 2}Z")`;
    }
    text(s) { [this.t, this.t2].forEach((n) => { n.textContent = s; }); requestAnimationFrame(() => { this.box(); this.paint(); }); }
  }
  const loop = (n) => { const dt = last ? Math.min((n - last) / 1000, .04) : .016, k = Math.ceil(dt / .0062); last = n; for (const s of [...live]) { let on = false; for (let i = 0; i < k; i++) on = s.step(dt / k, i === k - 1); /* small steps: a slow frame must not whip up the surface */ if (!on || !s.el.isConnected) { live.delete(s); if (Math.abs(s.goal - s.level) < .02) { s.level = s.goal; s.y.fill(0); s.v.fill(0); s.tilt = s.tv = 0; s.paint(); } } } raf = live.size ? requestAnimationFrame(loop) : 0; };
  L3.liquid = (root) => { $$('.lg', root).concat(root && root.matches && root.matches('.lg') ? [root] : []).forEach((el) => { if (!el.vial) new Vial(el); }); return root; };
  L3.btn = (cls, attrs, kids) => L3.liquid(h((attrs && attrs.href ? 'a' : 'button') + '.lg' + (cls ? '.' + cls.split(' ').join('.') : ''), { type: attrs && attrs.href ? null : 'button', ...attrs }, kids));
  L3.label = (el, s) => { el.vial ? el.vial.text(s) : (el.textContent = s); };
  addEventListener('resize', () => { clearTimeout(L3._lg); L3._lg = setTimeout(() => $$('.lg').forEach((e) => { if (e.vial) { e.vial.box(); e.vial.paint(); } }), 160); });
  /* liquid in view answers a fast scroll, as it would in a moving truck */
  let sy = 0, st = 0; addEventListener('scroll', () => { const y = scrollY, n = performance.now(); if (n - st > 60) { const d = clamp((y - sy) / Math.max(16, n - st), -3, 3); sy = y; st = n; if (Math.abs(d) > 1.1 && !L3.calm()) $$('.lg--fill').slice(0, 24).forEach((e) => { if (e.vial && !live.has(e.vial)) { const r = e.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0 && r.width) { e.vial.box(); e.vial.tv += d * .34; e.vial.wake(); } } }); } }, { passive: true });

  /* ---------------------------------------------------------------- tabs. The droplet's leading edge moves first, the tail catches up. */
  L3.tabs = (el, { pick, value, attr = 'aria-selected' } = {}) => {
    const d = h('span.tb-d', { 'aria-hidden': 'true' }); el.prepend(d); const items = $$('button, a', el); let cur = -1;
    const place = (i, jump) => { const b = items[i]; if (!b || !el.offsetWidth) return; const l = b.offsetLeft, r = el.offsetWidth - l - b.offsetWidth; d.className = 'tb-d' + (cur < 0 || jump ? '' : i > cur ? ' to-r' : ' to-l'); if (jump) d.style.transition = 'none'; d.style.setProperty('--l', l + 'px'); d.style.setProperty('--r', r + 'px'); if (jump) { d.offsetWidth; d.style.transition = ''; } };
    const set = (v, quiet) => { const i = typeof v === 'number' ? v : items.findIndex((b) => b.dataset.v === v); if (i < 0) return; place(i, cur < 0); const was = cur; cur = i; items.forEach((b, k) => { if (attr) b.setAttribute(attr, k === i); else b.classList.toggle('is-on', k === i); if (attr) b.tabIndex = k === i ? 0 : -1; }); if (!quiet && was !== i && pick) pick(items[i].dataset.v, i); };
    if (attr) { items.forEach((b, i) => b.addEventListener('click', () => set(i))); el.addEventListener('keydown', (e) => { const k = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 1, ArrowUp: -1 }[e.key]; if (!k) return; e.preventDefault(); const n = (cur + k + items.length) % items.length; set(n); items[n].focus(); }); }
    set(value == null ? 0 : value, true); new ResizeObserver(() => place(cur, true)).observe(el); document.fonts && document.fonts.ready.then(() => place(cur, true)); return { set, get value() { return items[cur] && items[cur].dataset.v; } };
  };

  /* ---------------------------------------------------------------- 3D icons: a still, plus a full turn that loads the first time it is wanted */
  const F = 20, X = 5, Y = 4, spec = () => L3.i3 || {};
  const spin = (el) => {
    if (el.busy || L3.calm()) return; const n = el.dataset.i, m = spec()[n]; if (!m) return; el.busy = 1; const go = () => { const i = el.lastChild; el.classList.add('is-spin'); const t0 = performance.now(), T = 1050; const f = (now) => { const t = clamp((now - t0) / T, 0, 1), e = t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2, k = Math.floor(e * F) % F; i.style.backgroundPosition = `${k % X / (X - 1) * 100}% ${Math.floor(k / X) / (Y - 1) * 100}%`; if (t < 1 && el.isConnected) requestAnimationFrame(f); else { el.classList.remove('is-spin'); el.busy = 0; } }; requestAnimationFrame(f); };
    if (el.ready) return go(); const src = L3.asset(`img/icon/${n}-spin.webp`), im = new Image(); im.onload = () => { const i = h('i'); Object.assign(i.style, { backgroundImage: `url("${src}")`, width: m.k * 100 + '%', height: m.k * 100 + '%', left: -m.x * 100 + '%', top: -m.y * 100 + '%' }); el.append(i); el.ready = 1; go(); }; im.onerror = () => { el.busy = 0; }; im.src = src;
  };
  L3.spin = spin;
  L3.i3d = (name, size, alt) => { const el = h('span.i3', { data: { i: name }, style: size ? { '--s': size + 'px' } : null }, [h('img', { src: L3.asset(`img/icon/${name}.webp`), alt: alt || '', width: 288, height: 288, decoding: 'async', loading: 'lazy' })]); wire(el); return el; };
  const wire = (el) => { if (el.wired) return; el.wired = 1; requestAnimationFrame(() => { const host = el.closest('a, button, [data-spin]') || el; host.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch') spin(el); }); host.addEventListener('focusin', () => spin(el)); host.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') spin(el); }); }); };
  L3.icons3d = (root) => { $$('.i3[data-i]', root).forEach((el) => { if (!el.firstChild) el.append(h('img', { src: L3.asset(`img/icon/${el.dataset.i}.webp`), alt: '', width: 288, height: 288, decoding: 'async' })); wire(el); }); };
})();
