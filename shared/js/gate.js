/* The chooser. Point at Corridor and its five stops follow one another; Terminal's yard starts to move. */
(() => {
  const L3 = window.L3, { $, $$, h } = L3, a = $('.gs-a'), b = $('.gs-b'), calm = L3.calm(); L3.liquid(document); if (calm || L3.touch()) return; let k = 0, t = 0, yard = null; const box = $('.gs-p', a);
  addEventListener('load', () => setTimeout(() => { for (let i = 1; i < 5; i++) box.append(h('img', { src: `site-a-corridor/img/stop/${i}.webp`, alt: '' })); yard = L365Yard($('.yd-c', b), 'site-b-terminal/img/yard/'); yard.stop(); }, 500));
  const show = (n) => { k = n; $$('img', box).forEach((im, i) => { if (i) im.classList.toggle('is-on', i === n); }); }; a.addEventListener('pointerenter', () => { clearInterval(t); t = setInterval(() => show((k + 1) % $$('img', box).length), 1700); }); a.addEventListener('pointerleave', () => { clearInterval(t); show(0); });
  b.addEventListener('pointerenter', () => yard && yard.play()); b.addEventListener('pointerleave', () => yard && yard.stop());
  window.ready = true;
})();
