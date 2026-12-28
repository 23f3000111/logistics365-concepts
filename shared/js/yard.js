/* The first screen of Terminal: one moving scene for each service, and nothing in it that belongs to another. The pictures were taken by a camera without
   perspective, so a truck, ship or aircraft that moves is the same picture sliding along a line. Each scene is a few layers with the moving things between them,
   which lets a truck pass under the bridge and a pallet go into the rack. Rendered by tools/blender/yard_*.py, packed by tools/yard.py. */
(() => {
  /* for each scene: metres across the picture, its middle, and every moving thing's place [left, top, width] in metres from the point it stands on */
  const DATA = /*K*/{"road":{"at":[0.0,0.0],"ortho":66.0,"sun":[-0.949,0.305],"XB":13.0,"HB":7.5,"s":{"blue-logo0":[-12.585,-9.551,15.294],"blue-logo180":[-3.814,-4.335,15.104],"blue-logo90":[-12.648,-4.335,15.358],"blue-logo270":[-3.846,-9.551,15.136],"white-logo0":[-12.585,-9.551,15.294],"white-logo180":[-3.814,-4.335,15.104],"white-logo90":[-12.648,-4.335,15.358],"white-logo270":[-3.846,-9.551,15.136],"navy0":[-12.585,-9.551,15.294],"navy180":[-3.814,-4.335,15.104],"navy90":[-12.648,-4.335,15.358],"navy270":[-3.846,-9.551,15.136],"reefer0":[-13.347,-10.027,16.056],"reefer180":[-3.814,-4.335,15.453],"reefer90":[-13.347,-4.335,16.056],"reefer270":[-3.846,-10.027,15.485]}},"sea":{"at":[0.0,0.0],"ortho":176.0,"sun":[-0.949,0.305],"QY":38.0,"ZQ":4.2,"SY":26.4,"CR":[-4.0,30.4],"s":{"ship":[-53.985,-47.077,98.408],"tug":[-16.373,-14.804,29.954],"tug180":[-16.542,-17.427,30.969],"buoy-red":[-2.581,-4.335,4.146],"buoy-grn":[-2.581,-4.335,4.146],"trolley":[-4.823,-1.723,8.631],"load-blue-logo":[-5.458,-3.485,10.915],"load-white-logo":[-5.458,-3.485,10.915]}},"air":{"at":[5.0,9.0],"ortho":180.0,"sun":[-0.949,0.305],"XR":70.0,"XT":8.0,"s":{"jet90":[-28.125,-17.274,49.154],"jetsh":[-31.063,-14.971,49.76],"jet270":[-23.385,-25.755,51.49],"train90":[-16.822,-2.014,18.692],"train270":[-2.216,-11.534,18.173]}},"store":{"at":[-4.0,0.0],"ortho":34.0,"sun":[-0.949,0.305],"SX":0.74,"YR":2.6,"XE":-7.86,"YC":-5.3,"ZC":0.3,"YB":-9.3,"ZB":0.78,"LV":[0.0,1.72,3.44,5.16],"LX":1.13,"ZF":0.045,"Z0":0.275,"s":{"load":[-0.809,-1.587,1.618],"p-fork":[0.057,-0.886,1.34],"p-car":[-0.139,-1.262,0.964],"p-in":[-0.172,-1.965,0.687],"p-body":[-2.245,-1.994,2.926],"cartons":[-0.034,-0.323,8.238],"empty":[-2.28,-2.559,4.391,1.1882],"full":[-2.52,-2.667,4.326,1.1775]}}}/*K*/;
  const U = (x, y, z = 0) => [.70711 * (x + y), .40825 * (x - y) - .8165 * z], N = (n) => +n.toFixed(3), LIN = 'linear', clamp = (n) => Math.max(0, Math.min(1, n)), soft = (n) => { n = clamp(n); return n * n * (3 - 2 * n); };

  /* ================================================================ what moves in each scene. M is the stage: it puts pictures down and keeps the clock */
  const SCENES = {
    /* ---- road: two carriageways and a bridge. Kenya drives on the left */
    road(M) {
      const L = 156, lane = (y, z, dir, v, list, axis = 'x') => list.forEach(([k, at]) => { const e = M.put(k + (axis === 'x' ? (dir > 0 ? 0 : 180) : (dir > 0 ? 90 : 270))), p = (s) => (axis === 'x' ? [s, y, z] : [y, s, z]); M.line(e, p(-L / 2 * dir), p(L / 2 * dir), L / v, at / L); });
      const B = M.d.XB, H = M.d.HB + .03;
      lane(8.15, 0, 1, 11.5, [['white-logo', 6], ['reefer', 44], ['blue-logo', 78], ['navy', 122]]); lane(4.45, 0, 1, 15, [['blue-logo', 24], ['white-logo', 104]]); M.over('o1');
      lane(-4.45, 0, -1, 15, [['navy', 52], ['reefer', 128]]); lane(-8.15, 0, -1, 11.5, [['white-logo', 18], ['blue-logo', 64], ['reefer', 112]]); M.over('o2');
      lane(B - 2, H, 1, 10, [['white-logo', 88], ['blue-logo', 146]], 'y'); lane(B + 2, H, -1, 10, [['blue-logo', 70], ['navy', 138]], 'y'); M.over('o3');
    },
    /* ---- sea: one ship leaves with a tug while two cranes work the other. The water is drawn live */
    sea(M) {
      const d = M.d, T = 62, V = 6.5, ship = { y: -27, at: 16 }, water = M.water(); M.base();
      const crane = (cx, y0, z0, kind, T_, at) => {   // from the ship to the quay, and the next one back again
        const y1 = d.QY + 12.6, z1 = d.ZQ + 2.75, hi = d.ZQ + 26.5, zt = d.ZQ + 36.4 * .86, P = [[0, y0, z0], [1.6, y0, z0], [6.4, y0, hi], [11.6, y1, hi], [15.6, y1, z1], [17.2, y1, z1], [21.4, y1, hi], [26.6, y0, hi], [30.4, y0, z0], [31, y0, z0]], k = T_ / 31;
        const pos = (t) => { t = (t % T_) / k; let i = 0; while (P[i + 1][0] < t) i++; const f = soft((t - P[i][0]) / (P[i + 1][0] - P[i][0])); return [P[i][1] + (P[i + 1][1] - P[i][1]) * f, P[i][2] + (P[i + 1][2] - P[i][2]) * f]; };
        M.path(M.put('trolley'), T_, (t) => ({ p: [cx, pos(t)[0], zt] }), at); const [rope] = M.box('yd-rp', 2.4, 1, -1.2, 0); M.path(rope, T_, (t) => { const [y, z] = pos(t); return { p: [cx, y, zt - 1.2], sy: (zt - 1.8 - z) * .8165 }; }, at);
        M.path(M.put('load-' + kind), T_, (t) => { const [y, z] = pos(t); return { p: [cx, y, z] }; }, at);
      };
      crane(d.CR[0], d.SY + 1.2, 10.7 + 2.75, 'blue-logo', 31, 3); crane(d.CR[1], d.SY + 1.2, 13.4 + 2.75, 'white-logo', 36, 17); M.over('o1');
      const tug2 = M.put('tug180'); M.path(tug2, T, (t) => ({ p: [150 - 4.9 * t, 1, 0] }), 21, 2); const X = (t) => -168 + V * t; M.path(M.put('buoy-grn'), 5, (t) => ({ p: [33, -12.5, .22 * Math.sin(t / 5 * 6.2832)] }), 0, 12);
      M.path(M.put('ship'), T, (t) => ({ p: [X(t), ship.y, 0] }), ship.at, 2); M.path(M.put('tug'), T, (t) => ({ p: [X(t) + 92, ship.y - 13, 0] }), ship.at, 2); M.path(M.put('buoy-red'), 6, (t) => ({ p: [24, -64, .22 * Math.sin(t / 6 * 6.2832)] }), 2, 12);
      water((s) => { const a = (s + ship.at) % T, b = (s + 21) % T; return [[X(a), ship.y, 62, 9.4, 1], [X(a) + 92, ship.y - 13, 15.4, 6, 1], [150 - 4.9 * b, 1, 15.4, 6, -1]]; });
    },
    /* ---- air: one freighter taxis to the runway, one takes off */
    air(M) {
      const d = M.d, train = (x, dir, at) => M.line(M.put(dir > 0 ? 'train90' : 'train270'), [x, -150 * dir, 0], [x, 175 * dir, 0], 325 / 7, at);
      train(-24.2, 1, .36); train(-19.8, -1, .62);
      const TX = 36; [.44, .94].forEach((at) => M.line(M.put('jet270'), [d.XT, 185, 0], [d.XT, -150, 0], TX, at));
      const T = 13, y = (t) => -160 + 22 * t + .9 * t * t, up = (t) => 13 * soft((t - 3.2) / 2), z = (t) => { let s = 0; for (let q = 4; q < t; q += .05) s += (22 + 1.8 * q) * Math.sin(15 * soft((q - 3.9) / 2) * Math.PI / 180) * .05; return s; };
      M.path(M.put('jetsh'), T, (t) => { const h = z(t); return { p: [d.XR + d.sun[0] * h, y(t) + d.sun[1] * h, 0], o: 1 - .45 * clamp(h / 30) }; }, 2.4, 75); M.path(M.put('jet90'), T, (t) => ({ p: [d.XR, y(t), z(t)], up: up(t) }), 2.4, 75);
    },
    /* ---- storage: one forklift takes pallets from the conveyor into the rack, the other takes them out */
    store(M) {
      const d = M.d, T = 27, SX = d.SX, XE = d.XE, Y0 = .2, YI = d.YR + .56 - d.LX, YP = d.YC + d.LX, ZR = d.LV[1] + .005 - d.ZF + .02, Z0 = d.Z0;
      /* a value that moves between moments: [from, to, value at the end] */
      const run = (v0, steps) => (t) => { let v = v0; for (const [a, b, w, ease] of steps) { if (t < a) return v; if (t < b) { const f = (t - a) / (b - a); return v + (w - v) * (ease === 'out' ? 1 - (1 - f) ** 2 : ease === 'in' ? f * f : soft(f)); } v = w; } return v; };
      const A = { x: run(SX, [[9.2, 12, XE], [21.8, 24.6, SX]]), y: run(Y0, [[2.1, 3.7, YI], [4.8, 6.3, Y0], [13.5, 16, YP], [16.5, 18.7, Y0]]), h: run(90, [[7.8, 9.3, 180], [12, 13.5, 270], [18.8, 20.4, 360], [24.6, 26.2, 450]]), z: run(Z0, [[0, 2.2, ZR + .12], [3.8, 4.4, ZR], [4.5, 4.8, ZR - .05], [6, 7.7, Z0]]), l: (t) => t < 4.4 || t > 16.3, parts: (t) => t < 7.8 || t > 26.2, end: 27 };
      const B = { x: run(SX + 30, [[2.8, 9.6, SX + 4.6, 'out'], [9.6, 11.8, SX], [21.4, 27, SX + 30, 'in']]), y: run(Y0, [[15, 16.4, YI], [17, 18.4, Y0]]), h: run(180, [[11.9, 13.4, 90], [19.8, 21.3, 0]]), z: run(Z0, [[13.4, 15, ZR - .05], [16.4, 16.9, ZR + .12], [18.2, 19.7, Z0]]), l: (t) => t > 16.6, parts: (t) => t > 13.4 && t < 19.8 };
      const at = 24.4, S = (e, f) => M.path(e, T, f, at, 0), P = (q) => [q.x, q.y], part = (n, q, zf) => S(M.put(n), (t) => ({ p: [q.x(t), q.y(t), zf(t)], on: q.parts(t) }));
      for (const q of [A, B]) part('p-fork', q, q.z); S(M.put('load'), (t) => ({ p: [SX, d.YR + .56, d.LV[1] + .005], on: t >= 4.4 && t < 16.6 })); for (const q of [A, B]) S(M.put('load'), (t) => ({ p: [q.x(t), q.y(t) + d.LX, q.z(t) + d.ZF - .02], on: q.parts(t) && q.l(t) })); M.over('o1');
      for (const q of [A, B]) {
        part('p-car', q, q.z); part('p-in', q, (t) => Math.max(0, q.z(t) - .9) * .5); part('p-body', q, () => 0);
        for (const full of [0, 1]) { const [win, pic] = M.sheet(full ? 'full' : 'empty'); S(win, (t) => ({ p: [q.x(t), q.y(t), 0], on: !q.parts(t) && +q.l(t) === full })); M.frames(pic, T, (t) => { const h = q.h(t); return full ? Math.round(((h < 270 ? h + 360 : h) - 270) / 3) : Math.round((Math.min(270, h) - 90) / 3); }, at); }
      }
      const pitch = 1.75; for (let k = 6; k >= 0; k--) S(M.put('load'), (t) => ({ p: [XE - k * pitch + pitch * soft((t - 18.2) / 2.6), d.YC, d.ZC], on: k > 0 || t < 16.3 }));
      for (let k = -1; k < 3; k++) M.line(M.put('cartons'), [k * 12 - 7, d.YB, d.ZB], [k * 12 + 5, d.YB, d.ZB], 12 / .9, .3);
    },
  };

  /* ================================================================ the stage */
  window.L365Yard = (box, dir, id, { calm = false, still = false, fit = null } = {}) => {
    const d = DATA[id], k = 100 / d.ortho, base = `${dir}${id}/`, root = document.createElement('div'), anims = [], imgs = [], wait = []; root.className = 'yd-m'; let live = null, on = false, t0 = 0, held = 0, ok = false;
    const pic = (name, cls) => { const i = new Image(); i.src = base + name + '.webp'; i.alt = ''; i.className = cls; i.decoding = 'async'; i.draggable = false; imgs.push(i); return i; }, W = (n) => N(n * k) + 'cqw', xy = (p) => { const [u, v] = U(...p); return `translate3d(${W(u)},${W(v)},0)`; };
    const place = (el, [l, t, w]) => { el.style.cssText += `left:calc(50% + ${W(l - d.at[0])});top:calc(50% + ${W(t - d.at[1])});width:${W(w)}`; root.append(el); return el; };
    const add = (el, keys, T, at) => { const a = el.animate(keys, { duration: T * 1000, iterations: Infinity }); a.pause(); a.s = at * 1000; a.currentTime = a.s; anims.push(a); };
    const M = {
      d, put: (n) => { const e = pic(n, 'yd-k'), s = d.s[n]; e._s = s; return place(e, s); }, over: (n) => root.append(pic(n, 'yd-o')), base: () => root.append(pic('bg', 'yd-o')),
      box: (sel, w, h, l, t) => { const e = document.createElement('i'); e.className = 'yd-k ' + sel; place(e, [l, t, w]); e.style.height = W(h); return [e]; },
      line: (e, a, b, T, at) => add(e, [{ transform: xy(a) }, { transform: xy(b) }], T, at * T),
      /* f(t) gives where it is (p), how far its nose is up (up), whether it is there at all (on) and how solid (o); sampled into steps the browser can run by itself */
      path(e, T, f, at, n = 0) {
        const steps = n || Math.round(T / .06), one = (t) => { const s = f(t); let tr = xy(s.p); if (s.up) { const a = s.up * Math.PI / 180, c = Math.cos(a), q = Math.sin(a), fx = .70711, fy = -.40825, gx = fx * c, gy = fy * c - .8165 * q, wx = .70711, wy = .40825, D = fx * wy - fy * wx; tr += ` matrix(${[(gx * wy - wx * fy) / D, (gy * wy - wy * fy) / D, (wx * fx - gx * wx) / D, (wy * fx - gy * wx) / D].map((v) => v.toFixed(5)).join(',')},0,0)`; } else if (f.up) tr += ' matrix(1,0,0,1,0,0)'; if (s.sy !== undefined) tr += ` scaleY(${N(s.sy)})`; return { tr, o: s.o, on: s.on }; };
        f.up = f(T / 2).up !== undefined; if (f.up) e.style.transformOrigin = `${W(-e._s[0])} ${W(-e._s[1])}`; let last = null, keys = [], vis = [], was = null, op = [];
        for (let i = 0; i <= steps; i++) { const q = one(Math.min(T - 1e-4, i / steps * T)), offset = i / steps; if (q.tr === last && i < steps) { keys.held = { transform: q.tr, offset }; } else { if (keys.held) { keys.push(keys.held); keys.held = null; } keys.push({ transform: q.tr, offset }); last = q.tr; } if (q.o !== undefined) op.push({ opacity: N(q.o), offset }); if (q.on !== undefined && q.on !== was) { if (was !== null) vis.push({ opacity: was ? 1 : 0, offset }); vis.push({ opacity: q.on ? 1 : 0, offset }); was = q.on; } }
        add(e, keys, T, at); if (op.length) add(e, op, T, at); if (vis.length) { vis.push({ opacity: was ? 1 : 0, offset: 1 }); vis[0].offset = 0; add(e, vis, T, at); }
      },
      sheet: (n) => { const s = d.s[n], win = document.createElement('i'), p = pic(n, ''); win.className = 'yd-k yd-f'; place(win, s); win.style.aspectRatio = s[3]; win.append(p); return [win, p]; },
      frames(e, T, f, at) { const keys = [], n = Math.round(T / .05), tr = (i) => `translate(${-(i % 8) * 12.5}%,${-Math.floor(i / 8) * 12.5}%)`; let last = -1; for (let i = 0; i < n; i++) { const q = Math.max(0, Math.min(60, f(i / n * T))); if (q !== last) { keys.push({ transform: tr(q), offset: i / n, easing: 'steps(1, end)' }); last = q; } } keys.push({ transform: tr(last), offset: 1 }); add(e, keys, T, at); },
      water: () => { const c = document.createElement('canvas'); let ships = null; c.className = 'yd-o'; root.append(c); wait.push(sea(c, d).then((draw) => { live = (s) => draw(s, ships(s)); }).catch((e) => { console.info('Still water:', e.message); c.remove(); root.classList.add('is-flat'); })); return (f) => { ships = f; }; },
    };
    if (id !== 'sea') M.base(); SCENES[id](M); if (fit) fit(imgs);
    const now = () => (on ? held + (performance.now() - t0) / 1000 : held); let raf = 0; const tick = () => { raf = 0; if (!on) return; if (live) { live(now()); raf = requestAnimationFrame(tick); } };
    const api = {
      root, anims, ready: Promise.all([...wait, ...imgs.map((i) => (i.decode ? i.decode().catch(() => {}) : 0))]).then(() => { box.append(root); ok = true; if (live) live(held); if (on) { on = false; api.play(); } return new Promise((go) => requestAnimationFrame(() => requestAnimationFrame(go))); }),
      play() { if (on || still) return; on = true; if (!ok || calm) return; t0 = performance.now(); anims.forEach((a) => a.play()); if (live && !raf) raf = requestAnimationFrame(tick); },
      stop() { if (!on) return; held = ok && !calm ? now() : held; on = false; anims.forEach((a) => a.pause()); cancelAnimationFrame(raf); raf = 0; },
      /* t seconds after its first picture, standing still */
      seek(t) { api.stop(); held = t; anims.forEach((a) => { a.currentTime = a.s + t * 1000; }); if (ok && live) live(t); },
      /* back to its first picture */
      reset() { const was = on; api.stop(); held = 0; anims.forEach((a) => { a.currentTime = a.s; }); if (ok && live) live(0); if (was) api.play(); },
    };
    return api;
  };

  /* ================================================================ water: ripples, light and the wake of each ship, in one small shader */
  const sea = async (c, d) => {
    const g = c.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power' }), rest = () => new Promise((go) => setTimeout(go, 0)); if (!g) throw new Error('no WebGL');
    const F = `precision highp float; uniform vec2 R; uniform vec4 V; uniform float t, Q; uniform sampler2D N; uniform vec4 S[3]; uniform float D[3];
      void main() {
        vec2 q = vec2(gl_FragCoord.x / R.x - .5, .5 - gl_FragCoord.y / R.y) * V.xy + V.zw; float a = q.x / .70711, b = q.y / .40825; vec2 w = vec2(a + b, a - b) * .5;
        vec4 A = texture2D(N, w / 61. + vec2(.0068, .0041) * t), B = texture2D(N, vec2(w.y, -w.x) / 37. + vec2(-.0093, .0062) * t), C = texture2D(N, w / 14.3 + vec2(.021, -.013) * t), E = texture2D(N, w / 190. + vec2(.001, .002) * t);
        vec2 n = (A.xy - .5) * .62 + vec2(-(B.y - .5), B.x - .5) * .5 + (C.xy - .5) * .34; float swell = (A.a - .5) + (B.a - .5);
        vec3 col = mix(vec3(.082, .285, .425), vec3(.155, .425, .555), clamp(.45 + swell * .5 + (E.b - .5) * .55, 0., 1.));
        vec3 m = normalize(vec3(n, 1.)), eye = vec3(.57735, -.57735, .57735); float f = pow(1. - max(dot(m, eye), 0.), 4.); col = mix(col, vec3(.72, .84, .92), f * 1.15); float s = max(dot(m, normalize(eye + vec3(.36, .08, 1.02))), 0.); col += vec3(1., .97, .9) * pow(s, 90.) * .2;
        float foam = 0., calmed = 0., grain = texture2D(N, w / 17. + vec2(.004, .002) * t).b * .6 + texture2D(N, w.yx / 7.1).b * .4;
        for (int i = 0; i < 3; i++) {
          float l = S[i].z, hb = S[i].w, x = (w.x - S[i].x) * D[i], y = abs(w.y - S[i].y), k = hb / 9.4, back = -l + 2. * k - x;
          float tail = smoothstep(0., 7. * k, back) * exp(-back / (105. * k + 12.)), wide = hb * .62 + back * .055; foam += tail * smoothstep(wide * 1.25, wide * .35, y) * .92; calmed += tail * smoothstep(wide * 1.6, wide * .8, y);
          float bow = l - 3. * k - x, arm = hb * .16 + bow * .36, on = smoothstep(0., 5. * k, bow) * exp(-bow / (30. * k + 6.)); foam += on * exp(-pow((y - arm) / (.9 * k + .03 * bow + .35), 2.)) * .9;
          float side = smoothstep(-l - 6. * k, -l + 6. * k, x) * smoothstep(l - 1. * k, l - 9. * k, x); foam += side * smoothstep(hb + 3.4 * k, hb - .6 * k, y) * (.32 + .3 * smoothstep(.2 * l, l, x));
        }
        float wall = smoothstep(4.5, 0., Q - w.y); foam += wall * .3; col *= 1. - .22 * smoothstep(9., 0., Q - w.y); col = mix(col, vec3(.2, .5, .62), clamp(calmed, 0., 1.) * .4);
        foam = clamp(foam, 0., 1.); foam *= smoothstep(.62 - foam * .5, .86 - foam * .36, grain + foam * .12); col = mix(col, vec3(.93, .965, .98), clamp(foam, 0., 1.) * .88); gl_FragColor = vec4(col, 1.);
      }`;
    const later = g.getExtension('KHR_parallel_shader_compile'), p = g.createProgram(), sh = [[g.VERTEX_SHADER, 'attribute vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }'], [g.FRAGMENT_SHADER, F]].map(([ty, src]) => { const s = g.createShader(ty); g.shaderSource(s, src); g.compileShader(s); g.attachShader(p, s); return s; }); g.linkProgram(p); await rest();
    const S = 256, h = new Float32Array(S * S), n = new Float32Array(S * S); let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const wave = async (out, count, lo, hi, pow, lean) => { for (let i = 0; i < count; i++) { if (i % 12 === 0) await rest(); /* a little at a time, so that the page never waits for it */ const f = lo + (hi - lo) * rnd() ** 1.6, a = lean ? (rnd() - .5) * 2.4 + .7 : rnd() * 6.2832, kx = Math.round(Math.cos(a) * f), ky = Math.round(Math.sin(a) * f), l = Math.hypot(kx, ky) || 1, ph = rnd() * 6.2832, A = l ** -pow, wx = 6.2832 * kx / S, wy = 6.2832 * ky / S, sx = new Float32Array(S), cx = new Float32Array(S); for (let x = 0; x < S; x++) { sx[x] = Math.sin(wx * x + ph); cx[x] = Math.cos(wx * x + ph); } for (let y = 0; y < S; y++) { const s = Math.sin(wy * y) * A, k = Math.cos(wy * y) * A, o = y * S; for (let x = 0; x < S; x++) out[o + x] += sx[x] * k + cx[x] * s; } } };
    await wave(h, 90, 2, 34, 1.05, true); await wave(n, 90, 3, 46, .62, false); await rest(); const px = new Uint8Array(S * S * 4), sd = (a) => Math.sqrt(a.reduce((s, v) => s + v * v, 0) / a.length), hs = sd(h), ns = sd(n), b8 = (v) => Math.max(0, Math.min(255, Math.round(127.5 + v * 127.5)));
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const o = y * S + x, i = o * 4; px[i] = b8((h[y * S + (x + 1) % S] - h[y * S + (x + S - 1) % S]) / hs * .8); px[i + 1] = b8((h[((y + 1) % S) * S + x] - h[((y + S - 1) % S) * S + x]) / hs * .8); px[i + 2] = b8(n[o] / ns * .4); px[i + 3] = b8(h[o] / hs * .4); }
    const tx = g.createTexture(); g.bindTexture(g.TEXTURE_2D, tx); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, S, S, 0, g.RGBA, g.UNSIGNED_BYTE, px); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR);
    for (let i = 0; later && i < 200 && !g.getProgramParameter(p, later.COMPLETION_STATUS_KHR); i++) await new Promise((go) => setTimeout(go, 16));
    if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(sh.map((s) => g.getShaderInfoLog(s)).join(' ') || 'shader'); g.useProgram(p);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); const at = g.getAttribLocation(p, 'p'); g.enableVertexAttribArray(at); g.vertexAttribPointer(at, 2, g.FLOAT, false, 0, 0);
    const u = (n) => g.getUniformLocation(p, n), uR = u('R'), uT = u('t'), uS = u('S[0]'), uD = u('D[0]'); g.uniform4f(u('V'), d.ortho, d.ortho / 1.6, d.at[0], d.at[1]); g.uniform1f(u('Q'), d.QY); let w = 0;
    return (s, ships) => { const r = Math.min(1.25, devicePixelRatio || 1), nw = Math.min(1700, Math.round(c.clientWidth * r)) || 1040; if (nw !== w) { w = nw; c.width = w; c.height = Math.round(w / 1.6); g.viewport(0, 0, c.width, c.height); g.uniform2f(uR, c.width, c.height); } g.uniform1f(uT, s + 40); g.uniform4fv(uS, ships.flatMap((q) => q.slice(0, 4))); g.uniform1fv(uD, ships.map((q) => q[4])); g.drawArrays(g.TRIANGLES, 0, 3); };
  };
})();
