/* The clock behind concept B: the hour each service and each page lives at, and how to paint the sky for it. Also read by tools/pages/daynight.mjs. */
(() => {
  const L3 = window.L3, wrap = L3.wrap;

  /* one moment of the day for each service: hour, what is happening (home page), what happens (timetable and service page) */
  const DAY = L3.DAY = [
    { h: 2.25, id: 'air', t: 'A freighter is climbing out of Nairobi with the night’s flowers.', w: 'The night freighter leaves Nairobi' }, { h: 5.5, id: 'fresh', t: 'Avocados are leaving the packhouse, still cold.', w: 'Avocados leave the packhouse, still cold' },
    { h: 8, id: 'sea', t: 'Cranes are lifting containers off the ship.', w: 'Cranes lift the first containers off the ship' }, { h: 10, id: 'heavy', t: 'A transformer is moving inland on a surveyed route.', w: 'A transformer sets off on a surveyed route' },
    { h: 12, id: 'rail', t: 'The container train is heading inland.', w: 'The container train heads inland' }, { h: 14.5, id: 'relief', t: 'Land Cruisers for aid teams are being strapped down for Juba.', w: 'Land Cruisers are strapped down for Juba' },
    { h: 17.75, id: 'road', t: 'Trucks are leaving the yard for Kampala.', w: 'Trucks leave the yard for Kampala' }, { h: 23, id: 'store', t: 'The warehouse is picking tomorrow’s loads.', w: 'The warehouse picks tomorrow’s loads' },
  ];
  const short = L3.short = (a, b) => { const d = wrap(b - a); return d > 12 ? d - 24 : d; };
  L3.nearest = (x) => DAY.reduce((m, d) => (Math.abs(short(x, d.h)) < Math.abs(short(x, m.h)) ? d : m));

  /* the other pages, from morning round to the next dawn. The home page has no hour of its own: there it is now. */
  const AT = L3.AT = { services: 8, quote: 9.5, work: 12, people: 18 + 1 / 3, track: 21, contact: 5 + 1 / 3 };
  L3.hourOf = (file) => { const n = String(file).replace(/\.html.*$/, ''), s = L3.services.find((x) => x.page === n); return s ? DAY.find((d) => d.id === s.id).h : AT[n] == null ? L3.nairobi() : AT[n]; };

  /* how each service page looks at the island: turn, where the middle of the island sits and how close it is, on a wide screen and on a phone
     ([x, y, k]: fractions of the picture, then half the island's width against the picture's height), the second of the loop it starts on.
     rig: which truck should be in view, and how far along its road (0 to 1). all: every truck on a phone too. follow: the camera flies along with the plane. */
  L3.SHOT = {
    air: { yaw: -.92, at: [.80, .55, 1.45], small: [.52, .56, 1.2], t: 14.3, follow: true }, fresh: { yaw: .42, at: [.62, .40, 1.6], small: [.1, .42, 1.5], t: 12, rig: [1, .66] },
    sea: { yaw: -.8, at: [.92, .50, 1.3], small: [.8, .5, 1.15], t: 34 }, heavy: { yaw: .4, at: [.62, .42, 1.8], small: [.3, .42, 1.75], t: 12, rig: [3, .68], all: true },
    rail: { yaw: 2.9, at: [.70, .50, 1.7], small: [.3, .5, 1.3], t: 35 }, relief: { yaw: .2, at: [.60, .75, 2.2], small: [.2, .75, 1.8], t: 12, rig: [2, .55] },
    road: { yaw: .55, at: [.62, .46, 1.9], small: [.06, .44, 1.7], t: 18, rig: [0, .64] }, store: { yaw: .34, at: [.52, .62, 1.7], small: [0, .6, 1.45], t: 12, rig: [0, .7] },
  };
  const LOOP = 31.2; /* seconds a truck needs from one edge of the island to the other */
  L3.pose = (a, id, few) => { const F = L3.SHOT[id]; if (F.rig) { const q = F.rig[1] - F.rig[0] / (few ? 3 : 4); a.stage.draw((q - Math.floor(q)) * LOOP); } a.stage.t = F.t; };

  /* white text needs a sky deep enough to read it on: how much violet to stir in at this hour, 0 to .8 */
  const VIOLET = [58, 33, 96], stir = (c, q) => c.map((v, i) => v + (VIOLET[i] - v) * q), lum = (c) => c.map((v) => ((v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)).reduce((a, v, i) => a + v * [.2126, .7152, .0722][i], 0);
  L3.deep = (d) => { let q = 0; if (d.dark) while (q < .8 && [d.top, d.mid, d.low].some((c) => 1.05 / (lum(stir(c, q)) + .05) < 5.1)) q += .02; return q; };
  L3.skyCss = (d, q = 0) => { const o = {}; for (const k in d.css) o['--k-' + k] = q && k !== 'glow' ? `rgb(${stir(d[k], q).map(Math.round).join(' ')})` : d.css[k]; o['--n'] = d.night.toFixed(3); return o; };
  L3.sky = (el, d, q = 0) => { const c = L3.skyCss(d, q), v = d.dark ? '1' : '0'; for (const k in c) el.style.setProperty(k, c[k]); if (el.dataset.dark !== v) el.dataset.dark = v; };

  /* where the sun and the moon stand, as fractions of a picture's width and height. Below 1 they are up. */
  const arc = (q) => [.08 + .84 * q, q > -.12 && q < 1.12 ? .94 - .74 * Math.sin(Math.PI * q) : 1.3];
  L3.discs = (x) => { const h = wrap(x), d = (h - 5.6) / 12.9, n = wrap(h - 18.1) / 12; return { sun: arc(d), moon: arc(n > 1.6 ? n - 2 : n) }; };
})();
