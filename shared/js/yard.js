/* The container yard of Terminal. The scenes are still pictures taken by a camera without perspective, so a truck that drives past is the same
   picture sliding along a line. The page moves the trucks itself: sharp at any size, and the trucks keep driving when the scene changes. */
window.L365Yard = (box, dir, { calm = false } = {}) => {
  /* where things are, in hundredths of the picture's width, for each metre along the road (x), across it (y) and up (z). Written by tools/yard.py */
  const K = /*K*/{"x": [1.1405, 0.6585], "y": [1.1405, -0.6584], "z": [0.0, -1.3169], "blue-logo-0": [19.303, 24.452, 24.808], "blue-logo-180": [33.485, 32.817, 24.423], "white-logo-0": [19.303, 24.452, 24.808], "white-logo-180": [33.485, 32.817, 24.423], "navy-0": [19.303, 24.452, 24.808], "navy-180": [33.485, 32.817, 24.423]}/*K*/;
  const el = (cls, src, s) => { const i = new Image(); i.src = dir + src; i.alt = ''; i.className = cls; i.decoding = 'async'; i.draggable = false; i.style.cssText = `position:absolute;left:${s[0]}cqw;top:${s[1]}cqw;width:${s[2]}cqw;height:auto;will-change:transform`; return i; };
  const to = (x, y = 0, z = 0) => `translate3d(${(x * K.x[0] + y * K.y[0] + z * K.z[0]).toFixed(3)}cqw,${(x * K.x[1] + y * K.y[1] + z * K.z[1]).toFixed(3)}cqw,0)`;
  const road = document.createElement('div'), run = []; road.className = 'yd-r'; const GAP = 44, N = 6, HALF = GAP * N / 2, SPEED = 13.5;
  /* Kenya drives on the left. The far lane is drawn first; the near lane passes in front of it */
  for (const [y, turn, kinds, off] of [[2.9, 0, ['blue-logo', 'white-logo'], .1], [-2.9, 180, ['white-logo', 'blue-logo', 'navy'], .55]]) for (let i = 0; i < N; i++) {
    const k = kinds[i % kinds.length] + '-' + turn, i0 = el('yd-k', k + '.webp', K[k]), a = to(-HALF, y), b = to(HALF, y); road.append(i0); const at = (i + off) / N;
    if (calm) i0.style.transform = to((turn ? -1 : 1) * (-HALF + at * GAP * N), y); else run.push(i0.animate({ transform: turn ? [b, a] : [a, b] }, { duration: GAP * N / SPEED * 1000, iterations: Infinity, iterationStart: at }));
  }
  box.append(road);
  return { play() { run.forEach((r) => r.play()); }, stop() { run.forEach((r) => r.pause()); } };
};
