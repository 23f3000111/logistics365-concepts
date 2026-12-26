/* One day in Mombasa. Every colour of concept B comes from here: the sky behind the page, the light on the island, light or dark text. */
(() => {
  const L3 = window.L3 = window.L3 || {};
  // hour, sky top, sky middle, horizon, glow round the sun, sunlight, its strength, light from the sky, light from the ground, its strength, how much night
  const K = [
    [0, '#040C22', '#0A1F49', '#173A78', '#6F8FD0', '#A5C0F2', 1.5, '#3A5FA8', '#182A52', 1.75, 1],
    [4.4, '#050F28', '#0D2654', '#214682', '#7F97D0', '#A5C0F2', 1.4, '#3E63AA', '#1B2F58', 1.75, 1],
    [5.4, '#132A5C', '#3D4F8C', '#8F7AA6', '#FFB48A', '#D8B0C8', .9, '#6A7DB4', '#38426A', 1.9, .9],
    [6, '#27478A', '#7C74A6', '#E8A184', '#FFB27A', '#FFB184', 2.6, '#A3A3CB', '#62607A', 1.9, .55],
    [6.7, '#5C93D2', '#B0C0DE', '#FFD6B2', '#FFC490', '#FFC796', 3, '#B9C4DC', '#77766E', 1.2, .1],
    [8, '#6BB0E9', '#BADCF5', '#F4EBDD', '#FFE3B4', '#FFE6C2', 2.9, '#D3E5F6', '#97A083', 1.05, 0],
    [12, '#5AA7E6', '#AED7F6', '#E6F2FB', '#FFF2D8', '#FFF6E8', 3.1, '#DFEDFB', '#A4AF8C', 1.2, 0],
    [16, '#65AAE4', '#B8D9F3', '#F8E9D2', '#FFE0A8', '#FFE3B6', 2.9, '#D6E4F2', '#9AA083', 1.05, 0],
    [17.3, '#5D8CCB', '#BDB1D0', '#FFC696', '#FFB56A', '#FFBC7C', 3, '#B7B5CE', '#77685E', 1.2, .12],
    [18.3, '#263E80', '#8A5F90', '#EE8F62', '#FF9A55', '#FF9E5E', 2.7, '#A08CB8', '#5E546E', 1.95, .6],
    [19.2, '#0F2356', '#35407E', '#7C5E8E', '#D98A7A', '#B9B2E6', 1, '#5D70B0', '#303A64', 1.9, .95],
    [20.5, '#061230', '#0E2857', '#244A86', '#7F97D0', '#A5C0F2', 1.4, '#4167AC', '#1B2F58', 1.75, 1],
    [24, '#040C22', '#0A1F49', '#173A78', '#6F8FD0', '#A5C0F2', 1.5, '#3A5FA8', '#182A52', 1.75, 1],
  ];
  const hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)), css = (c) => `rgb(${c.map(Math.round).join(' ')})`, wrap = (h) => ((h % 24) + 24) % 24;
  L3.wrap = wrap;
  /** Colours at an hour, 0 to 24. rgb triplets 0 to 255, plus ready-made css strings. */
  L3.daylight = (hour) => {
    const h = wrap(hour); let i = 0; while (i < K.length - 2 && h >= K[i + 1][0]) i++; const a = K[i], b = K[i + 1], q = (h - a[0]) / (b[0] - a[0]), t = q * q * (3 - 2 * q), mixc = (k) => { const x = hex(a[k]), y = hex(b[k]); return x.map((v, j) => v + (y[j] - v) * t); }, mixn = (k) => a[k] + (b[k] - a[k]) * t;
    const o = { h, top: mixc(1), mid: mixc(2), low: mixc(3), glow: mixc(4), sun: mixc(5), power: mixn(6), up: mixc(7), down: mixc(8), fill: mixn(9), night: mixn(10) }; o.dark = h < 6.55 || h >= 17.5; o.css = { top: css(o.top), mid: css(o.mid), low: css(o.low), glow: css(o.glow) }; return o;
  };
  /** The time now in Kenya, as hours with a fraction. East Africa keeps UTC+3 all year. */
  L3.nairobi = (d = new Date()) => wrap(d.getUTCHours() + 3 + d.getUTCMinutes() / 60 + d.getUTCSeconds() / 3600);
  L3.clock = (h) => { const m = Math.round(wrap(h) * 60) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
})();
