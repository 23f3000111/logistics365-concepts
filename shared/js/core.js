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

  const ICONS = {
    phone: 'M5.2 3.8h3.4l1.8 4.6-2.2 1.5a11.6 11.6 0 0 0 5.9 5.9l1.5-2.2 4.6 1.8v3.4a2 2 0 0 1-2.2 2A16.8 16.8 0 0 1 3.2 6a2 2 0 0 1 2-2.2z',
    wa: 'M4 20l1.3-4.1A8.2 8.2 0 1 1 8.4 19zM8.6 8.4c.3 3.6 3.4 6.7 7 7l1-1.7-2.3-1.3-1 .9a6.6 6.6 0 0 1-2.6-2.6l.9-1L10.3 7.4z',
    close: 'M6 6l12 12M18 6L6 18', plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', check: 'M5 12.6l4.4 4.4L19 7.4', search: 'M10.8 17.6a6.8 6.8 0 1 0 0-13.6 6.8 6.8 0 0 0 0 13.6zM15.8 15.8L20 20', swap: 'M7 4v14M4 15l3 3 3-3M17 20V6M14 9l3-3 3 3', pin: 'M12 21s-6.8-6-6.8-11.2a6.8 6.8 0 0 1 13.6 0C18.8 15 12 21 12 21zM12 12.2a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
    mail: 'M3.6 6h16.8v12H3.6zM4.2 7l7.8 5.8L19.800 7', doc: 'M6.500 3.500h7.500l3.500 3.500v13.500h-11zM14 3.500V7h3.500M9 12h6M9 15.500h6', clock: 'M12 20.500a8.500 8.500 0 1 0 0-17 8.500 8.500 0 0 0 0 17zM12 7.200V12l3.200 2', send: 'M4.500 12L20 4.500 15.500 20l-3.700-6.200zM11.800 13.800L20 4.500', chat: 'M4 5.500h16v10.500H10l-4.500 4v-4H4z', trash: 'M5 7h14M9.500 7V4.500h5V7M7 7l.8 12.500h8.400L17 7', copy: 'M8.500 8.500h11v11h-11zM5 15.500h-.500v-11h11V5', menu: 'M4 8h16M4 16h16', down: 'M6 9.500l6 6 6-6', next: 'M9.500 6l6 6-6 6', cube: 'M12 3.500l7.500 4.200v8.600L12 20.500l-7.500-4.200V7.700zM4.500 7.700L12 12l7.500-4.300M12 12v8.500', sun: 'M12 16.500a4.500 4.500 0 1 0 0-9 4.500 4.500 0 0 0 0 9zM12 3v1.500M12 19.500V21M3 12h1.500M19.500 12H21', user: 'M12 11.500a3.700 3.700 0 1 0 0-7.400 3.700 3.700 0 0 0 0 7.400zM4.800 20c.8-3.700 3.700-5.700 7.200-5.700s6.400 2 7.200 5.700', play: 'M8 5.500v13l10.500-6.500z', download: 'M12 4v11M7.500 11l4.500 4.500 4.500-4.500M5 19.500h14',
  };
  L3.glyph = (name) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${ICONS[name] || ''}"/></svg>`;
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
