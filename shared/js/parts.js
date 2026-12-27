/* Buttons that fill from the pointer, tabs with a sliding marker, icons and cut-out pictures. */
(() => {
  const L3 = window.L3, { h, $$ } = L3;

  /* ---------------------------------------------------------------- buttons. The colour spreads from the point where the pointer comes in. */
  const wire = (el) => {
    if (el.lgOn) return; el.lgOn = 1; const t = h('span.lg-t'); while (el.firstChild) t.append(el.firstChild); el.append(t); if (el.classList.contains('lg--go')) el.append(h('span.lg-a', { 'aria-hidden': 'true' }, [L3.icon(L3.go3 || 'arrow'), L3.icon(L3.go3 || 'arrow')]));
    const at = (e) => { const r = el.getBoundingClientRect(); el.style.setProperty('--mx', (e.clientX - r.left).toFixed(0) + 'px'); el.style.setProperty('--my', (e.clientY - r.top).toFixed(0) + 'px'); }; el.addEventListener('pointerenter', at); el.addEventListener('pointerleave', at); el.classList.add('is-live');
  };
  L3.liquid = (root) => { $$('.lg', root).concat(root && root.matches && root.matches('.lg') ? [root] : []).forEach(wire); return root; };
  L3.btn = (cls, attrs, kids) => L3.liquid(h((attrs && attrs.href ? 'a' : 'button') + '.lg' + (cls ? '.' + cls.split(' ').join('.') : ''), { type: attrs && attrs.href ? null : 'button', ...attrs }, kids));
  L3.label = (el, s) => { (L3.$('.lg-t', el) || el).textContent = s; };

  /* ---------------------------------------------------------------- tabs: the marker's leading edge moves first, the tail follows */
  L3.tabs = (el, { pick, value, attr = 'aria-selected' } = {}) => {
    const d = h('span.tb-d', { 'aria-hidden': 'true' }); el.prepend(d); const items = $$('button, a', el); let cur = -1;
    const place = (i, jump) => { const b = items[i]; if (!b || !el.offsetWidth) return; const l = b.offsetLeft, r = el.offsetWidth - l - b.offsetWidth; d.className = 'tb-d' + (cur < 0 || jump ? '' : i > cur ? ' to-r' : ' to-l'); if (jump) d.style.transition = 'none'; d.style.setProperty('--l', l + 'px'); d.style.setProperty('--r', r + 'px'); if (jump) { d.offsetWidth; d.style.transition = ''; } };
    const set = (v, quiet) => { const i = typeof v === 'number' ? v : items.findIndex((b) => b.dataset.v === v); if (i < 0) return; place(i, cur < 0); const was = cur; cur = i; items.forEach((b, k) => { if (attr) b.setAttribute(attr, k === i); else b.classList.toggle('is-on', k === i); if (attr) b.tabIndex = k === i ? 0 : -1; }); if (!quiet && was !== i && pick) pick(items[i].dataset.v, i); };
    if (attr) { items.forEach((b, i) => b.addEventListener('click', () => set(i))); el.addEventListener('keydown', (e) => { const k = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 1, ArrowUp: -1 }[e.key]; if (!k) return; e.preventDefault(); const n = (cur + k + items.length) % items.length; set(n); items[n].focus(); }); }
    set(value == null ? 0 : value, true); new ResizeObserver(() => place(cur, true)).observe(el); document.fonts && document.fonts.ready.then(() => place(cur, true)); return { set, get value() { return items[cur] && items[cur].dataset.v; } };
  };

  /* ---------------------------------------------------------------- small pictures. The vehicles are renders of the models used in the big scenes; anything else, and anything small, is a line icon. */
  const CUT = new Set(['road', 'sea', 'air', 'rail', 'fresh', 'store']);
  L3.i3d = (name, size, alt) => (CUT.has(name) && !(size && size < 44) ? h('span.i3', { data: { i: name }, style: size ? { '--s': size + 'px' } : null }, [h('img', { src: L3.asset(`img/cut/${name}-s.webp`), alt: alt || '', width: 360, height: 225, decoding: 'async', loading: 'lazy' })]) : h('span.gi', { data: { i: name }, style: size ? { '--s': size + 'px' } : null, 'aria-hidden': 'true' }, L3.icon(name)));
})();
