/* Freight maths: chargeable weight, container fit, packing, service options, number checks. No DOM here, so it can be tested on its own. */
(() => {
  const root = typeof window === 'undefined' ? globalThis : window, L3 = (root.L3 = root.L3 || {});
  const F = (L3.freight = {});

  /* pieces: [{q, l, w, h, kg}] in centimetres and kilograms per piece */
  F.totals = (pieces) => pieces.reduce((t, p) => { const q = Math.max(0, +p.q || 0); t.pcs += q; t.kg += q * (+p.kg || 0); t.cbm += q * (+p.l || 0) * (+p.w || 0) * (+p.h || 0) / 1e6; t.longest = Math.max(t.longest, +p.l || 0, +p.w || 0); t.widest = Math.max(t.widest, Math.min(+p.l || 0, +p.w || 0)); t.tallest = Math.max(t.tallest, +p.h || 0); t.heaviest = Math.max(t.heaviest, +p.kg || 0); return t; }, { pcs: 0, kg: 0, cbm: 0, longest: 0, widest: 0, tallest: 0, heaviest: 0 });

  /* Industry volumetric rules: air 1 m³ = 167 kg (L×W×H ÷ 6000), road 1 m³ = 333 kg (÷ 3000), sea per tonne or m³, whichever is greater */
  F.chargeable = (t) => ({ air: Math.max(t.kg, t.cbm * 1e6 / 6000), road: Math.max(t.kg, t.cbm * 1e6 / 3000), sea: Math.max(t.kg / 1000, t.cbm, t.pcs ? 1 : 0) });

  /* How a loader would fill a box: rows across, tiers up, slices along, and the interlocked pattern that gets 10 standard pallets
     into a 20 ft and 21 into a 40 ft. Working room of 2 cm a pallet (1 cm a carton) is allowed. Returns boxes in cm from the front left floor corner. */
  const pinwheel = (S, L, W, X, need) => {
    if (S === L || S + L > W || 2 * L <= W) return null; let best = null;
    for (let m = 1; m * S <= X; m++) for (let p = Math.ceil(m * S / L); p * L <= X; p++) { const n = Math.floor((X - m * S) / L), q = Math.floor((X - p * L) / S), c = m + n + p + q; if (!best || c > best.c) best = { m, n, p, q, c }; }
    if (!best) return null; const spots = []; let x = 0; for (let i = 0; i < best.m; i++, x += S) spots.push([x, 0, 1]); for (let i = 0; i < best.n; i++, x += L) spots.push([x, 0, 0]); x = 0; for (let i = 0; i < best.p; i++, x += L) spots.push([x, 1, 0]); for (let i = 0; i < best.q; i++, x += S) spots.push([x, 1, 1]);
    spots.sort((a, b) => a[0] - b[0]); return spots.slice(0, need);
  };
  F.pack = (pieces, box, stack) => {
    const out = []; let x = 0, left = 0, kg = 0; const list = pieces.map((p, i) => ({ ...p, i, q: Math.round(+p.q || 0) })).filter((p) => p.q > 0 && p.l > 0 && p.w > 0 && p.h > 0).sort((a, b) => b.kg / (b.l * b.w * b.h) - a.kg / (a.l * a.w * a.h) || b.h - a.h);
    for (const p of list) {
      const g = Math.max(p.l, p.w) >= 80 ? 2 : 1, X = box.L - x, up = p.h > box.H ? 0 : stack === false || p.single ? 1 : Math.floor(box.H / p.h), cols = up ? Math.ceil(p.q / up) : 0, plans = [];
      if (up) for (const [l, w] of p.l === p.w ? [[p.l, p.w]] : [[p.l, p.w], [p.w, p.l]]) { const gw = w + g > box.W ? 0 : g, across = Math.floor((box.W + gw) / (w + gw)), gl = l + g > X ? 0 : g; if (!across || l > X) continue; const rows = Math.min(Math.floor((X + gl) / (l + gl)), Math.ceil(cols / across)), gap = (box.W - across * w) / (across + 1), at = []; for (let r = 0; r < rows; r++) for (let a = 0; a < across && at.length < cols; a++) at.push([r * (l + gl), gap + a * (w + gap), l, w]); plans.push({ at, len: rows * (l + gl) }); }
      const S = Math.min(p.l, p.w), L = Math.max(p.l, p.w), pw = up ? pinwheel(S + g, L + g, box.W, X, cols) : null; if (pw) { const at = pw.map(([px, lane, turned]) => { const l = turned ? S : L, w = turned ? L : S; return [px, lane ? box.W - w - 2 : 2, l, w]; }); plans.push({ at, len: Math.max(...at.map((a) => a[0] + a[2])) + g }); }
      plans.sort((a, b) => b.at.length - a.at.length || a.len - b.len); const best = plans[0]; let n = p.q, end = x; if (!best || !best.at.length) { left += n; continue; }
      for (const [px, py, l, w] of best.at) { for (let t = 0; t < up && n > 0; t++) { if (kg + (+p.kg || 0) > box.max) break; out.push({ x: x + px, y: py, z: t * p.h, l, w, h: p.h, i: p.i }); kg += +p.kg || 0; n--; end = Math.max(end, x + px + l + g); } if (!n || kg + (+p.kg || 0) > box.max) break; }
      left += n; x = Math.min(box.L, end);
    }
    return { placed: out, left, used: x, kg, fill: out.reduce((s, b) => s + b.l * b.w * b.h, 0) / (box.L * box.W * box.H) };
  };

  /* Pieces for someone who only knows the total weight */
  F.guess = (piece, kg, full) => {
    if (full) return [{ q: full === 20 ? 10 : 21, l: 120, w: 100, h: 150, kg: Math.round((kg || 20000) / (full === 20 ? 10 : 21)) }]; if (!(kg > 0)) return [{ ...piece }];
    if (kg < piece.kg * .6) { const f = Math.cbrt(Math.max(.02, kg / piece.kg)), k = (v) => Math.max(10, Math.round(v * f)); return [{ q: 1, l: k(piece.l), w: k(piece.w), h: k(piece.h), kg }]; }
    const q = Math.min(9999, Math.max(1, Math.round(kg / piece.kg))); return [{ ...piece, q, kg: Math.round(kg / q * 10) / 10 }];
  };

  /* Smallest sensible set of containers for the cargo */
  F.fit = (pieces, stack) => {
    const t = F.totals(pieces), B = L3.boxes; if (!t.pcs) return null;
    for (const k of ['20', '40', '40h']) { const p = F.pack(pieces, B[k], stack); if (!p.left) return { key: k, n: 1, box: B[k], pack: p }; }
    const one = F.pack(pieces, B['40h'], stack); if (!one.placed.length) return { oversize: true, key: '40h', n: 0, box: B['40h'], pack: one };
    const n = Math.max(2, Math.ceil(t.pcs / one.placed.length)); return n > 30 ? { key: '40h', n, box: B['40h'], pack: one, many: true } : { key: '40h', n, box: B['40h'], pack: one };
  };

  /* Service options for a route, cheapest first. Prices come from the sample rates in data.js. */
  F.options = (q) => {
    const P = L3.places, R = L3.rates, a = P[q.from], b = P[q.to], out = []; if (!a || !b || q.from === q.to) return out;
    const t = F.totals(q.pieces), c = F.chargeable(t), fit = F.fit(q.pieces, q.stack), cold = q.cold ? R.cold : { air: 1, road: 1, sea: 1 }; if (!t.pcs || !t.kg) return out;
    const local = a.ea && b.ea, sea = !a.ea ? a : b, land = a.ea ? a : b, zone = (local ? null : sea.z), over = !fit || fit.oversize, km = local ? Math.abs((a.road || 0) - (b.road || 0)) || 481 : land.road || 0;
    const via = q.from !== 'mombasa' && q.to !== 'mombasa' && local && [q.from, q.to].every((k) => ['kigali', 'juba', 'kampala'].includes(k)); const dist = via ? Math.max(520, km) : km;
    const cars = q.kind === 'cars'; const add = (o) => { const [lo, hi] = R.spread; out.push({ ...o, lo: Math.round(o.usd * lo / 5) * 5, hi: Math.round(o.usd * hi / 5) * 5 }); };
    const inlandDays = (d) => d < 5 ? [0, 0] : d < 600 ? [1, 2] : d < 1300 ? [3, 5] : [5, 8];
    const truck = (d) => { if (d < 5) return 0; const loads = cars && local ? Math.ceil(t.pcs / 6) : over ? Math.max(1, Math.ceil(t.kg / 27000)) : fit.n * (t.kg / fit.n > 27500 ? 2 : 1); return loads * (R.road.base + d * (fit && fit.key === '20' && !over ? R.road.box20 : R.road.ftl)) * (over ? 1.6 : 1) * cold.road; };

    if (local) {
      const d = inlandDays(dist), small = c.road < 9000 && !over && !cars;
      if (small) add({ id: 'ltl', mode: 'road', name: 'Shared truck', note: 'Your cargo rides with others going the same way.', usd: Math.max(R.road.minLtl, c.road * dist * R.road.kgKm + 35) * cold.road, days: [d[0] + 1, d[1] + 2], basis: `${L3.num ? L3.num(c.road) : Math.round(c.road)} kg chargeable (road, 333 kg per m³)` });
      add({ id: 'ftl', mode: 'road', name: over ? 'Low-loader' : cars ? 'Car carrier' : 'Dedicated truck', note: over ? 'Needs a route survey first, which we arrange.' : cars ? 'Driven on, strapped down, driven off at the other end.' : 'One truck, straight there, nobody else’s cargo.', usd: truck(dist), days: d, basis: over ? 'Out-of-gauge load' : cars ? `${Math.ceil(t.pcs / 6)} × two-deck carrier` : `${fit.n} × ${fit.box.name}` });
      if (!over && !cars && ((a.rail && b.rail) || (q.from === 'mombasa' && b.road > 481) || (q.to === 'mombasa' && a.road > 481))) { const on = Math.max(0, dist - 481), n = fit.n, w = R.rail[fit.key === '20' ? 20 : 40] * n * cold.road; add({ id: 'rail', mode: 'rail', name: on ? 'Rail and road' : 'Rail', note: on ? 'Train to Nairobi, then truck to the door.' : 'Container by train between Mombasa and Nairobi.', usd: w + (on ? truck(on) : 90 * n), days: on ? [d[0] + 1, d[1] + 2] : [1, 3], basis: `${n} × ${fit.box.name}` }); }
      if (a.air && b.air && t.heaviest < 4600 && t.tallest <= 160 && c.air <= 6000) add({ id: 'air', mode: 'air', name: 'Air', note: 'Airport to airport the same or next day.', usd: Math.max(R.air.min, c.air * R.air.perKg.ea) * cold.air, days: [1, 2], basis: `${Math.round(c.air).toLocaleString('en-GB')} kg chargeable (air, 167 kg per m³)` });
    } else {
      const inl = inlandDays(land.road || 0), clear = R.clear, s = sea.sail, f = sea.fly;
      if (land.air && t.heaviest < 6800 && t.tallest <= 240 && c.air <= 45000) add({ id: 'air', mode: 'air', name: 'Air', note: `Flown from ${a.name} to ${b.name}.`, usd: Math.max(R.air.min, c.air * R.air.perKg[zone]) * cold.air + clear, days: f, basis: `${Math.round(c.air).toLocaleString('en-GB')} kg chargeable (air, 167 kg per m³)` });
      if (!over && c.sea <= 15 && !q.cold && !q.single) add({ id: 'lcl', mode: 'sea', name: 'Shared container', note: 'You pay for the space you use. Allow extra time for grouping.', usd: Math.max(R.lcl.min, c.sea * R.lcl.perRT[zone]) + R.lcl.handling + clear + Math.max(R.road.minLtl * (land.road ? 1 : 0), c.road * (land.road || 0) * R.road.kgKm), days: [s[0] + 5 + inl[0], s[1] + 9 + inl[1]], basis: `${c.sea.toFixed(1)} revenue tonnes (1 t or 1 m³)` });
      add({ id: 'fcl', mode: 'sea', name: over ? 'Break-bulk or flat rack' : 'Full container', note: over ? 'Lifted on its own gear. We plan the lift and the lashing.' : land.road ? 'Sealed at origin, trucked inland from Mombasa.' : 'Sealed at origin, opened at your door.', usd: (over ? Math.max(1, t.cbm / 18) * R.fcl[40][zone] * 1.7 : fit.n * R.fcl[fit.key === '20' ? 20 : 40][zone]) * cold.sea + clear + truck(land.road || 0), days: [s[0] + inl[0], s[1] + inl[1] + 2], basis: over ? 'Out-of-gauge load' : `${fit.n} × ${fit.box.name}` });
      if (!over && land.road >= 481) { const n = fit.n, on = Math.max(0, land.road - 481); add({ id: 'searail', mode: 'rail', name: 'Container, sea and rail', note: 'Off the ship and onto the train, then truck for the last leg.', usd: n * (R.fcl[fit.key === '20' ? 20 : 40][zone] + R.rail[fit.key === '20' ? 20 : 40]) * cold.sea + clear + (on ? truck(on) : 90 * n), days: [s[0] + inl[0] + 1, s[1] + inl[1] + 4], basis: `${n} × ${fit.box.name}` }); }
    }
    out.sort((x, y) => x.usd - y.usd); if (!out.length) return out;
    const fast = out.reduce((m, o) => (o.days[1] < m.days[1] ? o : m)); out[0].tag = 'Lowest cost'; if (fast !== out[0]) fast.tag = 'Fastest'; else if (out.length > 1) out[0].tag = 'Lowest cost and fastest';
    // recommended: a fair trade between money and days, leaning on speed for chilled cargo
    const lo = out[0].usd, dm = fast.days[1], w = q.cold ? .6 : .25; const best = out.reduce((m, o) => { const s = o.usd / lo + w * o.days[1] / Math.max(1, dm); return s < m.s ? { s, o } : m; }, { s: 1e9 }).o; best.pick = true; return out;
  };

  /* ---------------------------------------------------------------- numbers people paste into the tracker */
  const VAL = {}; { let v = 10; for (const ch of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') { if (v % 11 === 0) v++; VAL[ch] = v++; } }
  F.boxCheck = (id) => { let s = 0; for (let i = 0; i < 10; i++) s += (i < 4 ? VAL[id[i]] : +id[i]) * 2 ** i; return s % 11 % 10; };
  F.awbCheck = (id) => +id.slice(3, 10) % 7;
  F.read = (raw) => {
    const s = String(raw || '').toUpperCase().replace(/[\s\-./]/g, ''); if (!s) return { kind: 'empty' };
    if (/^L365\d{5}$/.test(s)) return { kind: 'job', id: 'L365-' + s.slice(4), label: 'Logistics 365 job number' };
    if (/^[A-Z]{3}[UJZ]\d{7}$/.test(s)) return { kind: 'box', id: s, ok: F.boxCheck(s) === +s[10], label: 'container number' };
    if (/^[A-Z]{3}[UJZ]\d{6}$/.test(s)) return { kind: 'box', id: s, ok: false, short: true, label: 'container number' };
    if (/^\d{11}$/.test(s)) return { kind: 'awb', id: s.slice(0, 3) + '-' + s.slice(3), ok: F.awbCheck(s) === +s[10], label: 'air waybill' };
    if (/^(?=.*\d)[A-Z0-9]{6,18}$/.test(s)) return { kind: 'bl', id: s, label: 'bill of lading or booking number' };
    return { kind: 'odd', id: s };
  };
  F.find = (n) => (L3.shipments || []).find((x) => x.ref === n.id || x.box === n.id || x.awb === n.id) || null;
  if (typeof module !== 'undefined') module.exports = L3;
})();
