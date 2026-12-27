/* Logistics 365, shared core: DOM helpers, storage, events, formatting. Everything hangs off window.L3. */
(() => {
  const L3 = (window.L3 = window.L3 || {});
  L3.$ = (s, r) => (r || document).querySelector(s);
  L3.$$ = (s, r) => Array.from((r || document).querySelectorAll(s));

  /* h('button.chip', { type: 'button', on: { click }, data: { id } }, ['Text', node]) */
  L3.h = (spec, attrs, kids) => {
    const m = spec.match(/^([a-z0-9-]+)?((?:[.#][\w-]+)*)$/i), el = document.createElement((m && m[1]) || 'div');
    if (m && m[2]) m[2].replace(/([.#])([\w-]+)/g, (_, t, v) => { t === '.' ? el.classList.add(v) : (el.id = v); });
    if (Array.isArray(attrs) || typeof attrs === 'string' || attrs instanceof Node) { kids = attrs; attrs = null; }
    for (const k in attrs || {}) {
      const v = attrs[k], aria = k.startsWith('aria-'); if (v == null || (v === false && !aria)) continue;
      if (k === 'on') for (const e in v) el.addEventListener(e, v[e]);
      else if (k === 'data') for (const d in v) el.dataset[d] = v[d];
      else if (k === 'text') el.textContent = v; else if (k === 'html') el.innerHTML = v;
      else if (k === 'class') el.className += (el.className ? ' ' : '') + v;
      else if (k === 'style' && typeof v === 'object') for (const p in v) p.startsWith('--') ? el.style.setProperty(p, v[p]) : (el.style[p] = v[p]);
      else el.setAttribute(k, v === true && !aria ? '' : v);
    }
    [].concat(kids == null ? [] : kids).flat(Infinity).forEach((k) => { if (k != null && k !== false) el.appendChild(k instanceof Node ? k : document.createTextNode(String(k))); });
    return el;
  };

  /* line icons come from icons.js */
  L3.glyph = (name) => `<svg viewBox="0 0 256 256" fill="currentColor"><path d="${(L3.ico || {})[name] || ''}"/></svg>`;
  L3.icon = (name, cls) => { const w = document.createElement('span'); w.className = 'ic' + (cls ? ' ' + cls : ''); w.setAttribute('aria-hidden', 'true'); w.innerHTML = L3.glyph(name); return w; };

  /* Storage that never throws (private windows, blocked site data). store lasts, tab carries things from page to page and ends with the visit. */
  const box = (where) => ({
    get(k, d) { try { const v = window[where].getItem('l365.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { window[where].setItem('l365.' + k, JSON.stringify(v)); return true; } catch (e) { return false; } },
    del(k) { try { window[where].removeItem('l365.' + k); } catch (e) { /* nothing to do */ } },
  });
  L3.store = box('localStorage'); L3.tab = box('sessionStorage');
  const subs = {};
  L3.on = (e, f) => { (subs[e] = subs[e] || []).push(f); };
  L3.emit = (e, d) => { (subs[e] || []).forEach((f) => { try { f(d); } catch (x) { console.error(x); } }); };

  L3.calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  L3.touch = () => matchMedia('(hover: none)').matches;
  L3.asset = (p) => (L3.base || '../shared/') + p;
  L3.clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  L3.first = (n) => String(n || '').trim().split(/\s+/)[0] || '';
  L3.ref = () => 'Q-' + String(Math.floor(10000 + Math.random() * 90000));
  /* Kenyan numbers as people type them (0725 013 570, +254 725…), or any full international number */
  L3.phoneOk = (p) => { const d = String(p || '').replace(/[^\d+]/g, ''); return /^(0\d{9}|\+?254\d{9}|\+\d{8,15}|00\d{8,15})$/.test(d); };
  L3.emailOk = (e) => !e || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);
  /* the number is the company's real one, so a message sent from here says that it comes from a concept */
  L3.wa = (text) => 'https://wa.me/254725013570' + (text ? '?text=' + encodeURIComponent(text + '\n\n(Sent from a website concept. Its prices and shipments are samples.)') : '');
  L3.num = (n, d) => Number(n).toLocaleString('en-GB', { maximumFractionDigits: d == null ? 0 : d, minimumFractionDigits: 0 });
  L3.day = (n) => { const d = new Date(); d.setHours(9, 0, 0, 0); d.setDate(d.getDate() + n); return d; };
  L3.date = (d, long) => new Date(d).toLocaleDateString('en-GB', long ? { weekday: 'long', day: 'numeric', month: 'long' } : { day: 'numeric', month: 'short' });
  L3.stamp = (d) => new Date(d).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  L3.list = (a) => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];

  L3.copy = (t) => (navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(t).then(() => true, () => false) : Promise.resolve(false)).then((ok) => {
    if (ok) return true; const a = L3.h('textarea', { style: { position: 'fixed', opacity: '0' } }); a.value = t; document.body.appendChild(a); a.select(); let r = false; try { r = document.execCommand('copy'); } catch (e) { r = false; } a.remove(); return r;
  });
  L3.save = (name, text, type) => { const a = L3.h('a', { href: URL.createObjectURL(new Blob([text], { type: type || 'text/plain' })), download: name }); document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 400); };

  L3.toast = (msg, ms = 3200) => { // one at a time: a new message takes the place of the last, and it waits while you are on it
    let w = L3.$('.l3-toasts'); if (!w) { w = L3.h('div.l3-toasts', { role: 'status', 'aria-live': 'polite' }); document.body.appendChild(w); }
    const off = (o) => { o.classList.remove('is-in'); o.inert = true; setTimeout(() => o.remove(), 400); }; [...w.children].forEach(off);
    const t = L3.h('div.l3-toast', msg), later = () => setTimeout(() => (t.matches(':hover, :focus-within') ? later() : off(t)), ms); w.appendChild(t); requestAnimationFrame(() => t.classList.add('is-in')); later(); return t;
  };

  /* Everything a visitor sends lands here, and the enquiries desk reads it back */
  L3.file = (kind, item) => { const all = L3.store.get('desk', []); const id = item.id || kind + '-' + Date.now().toString(36); const i = all.findIndex((x) => x.id === id); const row = { ...(i > -1 ? all[i] : { created: new Date().toISOString(), status: 'New' }), ...item, id, kind, updated: new Date().toISOString() }; i > -1 ? (all[i] = row) : all.unshift(row); L3.store.set('desk', all.slice(0, 200)); return row; };

  /* Dialog helper: focus stays inside, Escape and the backdrop close it, focus returns where it was */
  L3.dialog = (el, { open, close } = {}) => {
    let last = null; const scrim = el.closest('.l3-scrim') || el;
    const keys = (e) => { if (e.key === 'Escape') { e.preventDefault(); api.close(); } if (e.key !== 'Tab') return; const f = L3.$$('a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex="0"]', el).filter((x) => x.offsetParent !== null); if (!f.length) return; const a = f[0], b = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); b.focus(); } else if (!e.shiftKey && document.activeElement === b) { e.preventDefault(); a.focus(); } };
    const api = {
      isOpen: false,
      open(focus) { if (api.isOpen) return; api.isOpen = true; last = document.activeElement; scrim.hidden = false; scrim.offsetWidth; scrim.classList.add('is-open'); document.addEventListener('keydown', keys); document.documentElement.classList.add('is-locked'); L3.emit('lock', true); setTimeout(() => { (focus || L3.$('[data-autofocus]', el) || el).focus({ preventScroll: true }); }, 60); open && open(); },
      close() { if (!api.isOpen) return; api.isOpen = false; scrim.classList.remove('is-open'); document.removeEventListener('keydown', keys); document.documentElement.classList.remove('is-locked'); L3.emit('lock', false); setTimeout(() => { if (!api.isOpen) scrim.hidden = true; }, L3.calm() ? 0 : 520); last && last.focus && last.focus({ preventScroll: true }); close && close(); },
    };
    scrim.addEventListener('pointerdown', (e) => { if (e.target === scrim) api.close(); }); return api;
  };
})();
