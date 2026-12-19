import { canvas, c, W, H, resize } from './draw.js';
import { drinks, enableSound, frontOrder, game, prepare, serve, start, update } from './game.js';
import { render, hitTest } from './ui.js';

Object.assign(document.body.style, {
  display: 'grid', placeItems: 'center', background: '#261d30',
  touchAction: 'none', userSelect: 'none',
});
canvas.setAttribute('role', 'img');
canvas.setAttribute('aria-live', 'polite');
function describeScene() {
  if (game.mode === 'title') return `Es Teh Ngebut. Rekor ${game.best}. Enter untuk mulai. 1 es teh, 2 es jeruk, 3 kopi susu. Spasi untuk menyajikan. P untuk jeda, M untuk suara.`;
  if (game.mode === 'pause') return 'Jeda. Enter untuk lanjut.';
  if (game.mode === 'over') return `Game over. Skor ${game.score}. Rekor ${game.best}. Enter untuk main lagi.`;
  const order = drinks[frontOrder()] ?? 'menunggu pembeli';
  const ready = drinks[game.selected] ?? 'belum ada';
  return `Pesanan: ${order}. Disiapkan: ${ready}. Nyawa ${game.lives}. Skor ${game.score}. Level ${game.level}.`;
}
document.body.appendChild(canvas);
resize();
window.addEventListener('resize', resize);

function action(key) {
  if (!key) return;
  if (key === 'm') game.muted = !game.muted;
  enableSound();
  if (game.mode === 'title' || game.mode === 'over') {
    if (key === 'enter') start();
  } else if (key === 'p' || key === 'escape' || (game.mode === 'pause' && key === 'enter')) {
    game.mode = game.mode === 'play' ? 'pause' : 'play';
  } else if (game.mode === 'play') {
    if (['1', '2', '3'].includes(key)) prepare(Number(key) - 1);
    if (key === ' ') serve();
  }
}
window.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const key = e.key.toLowerCase();
  if (!['enter', '1', '2', '3', ' ', 'escape', 'p', 'm'].includes(key)) return;
  e.preventDefault();
  if (!e.repeat) action(key);
});
function pointer(e) {
  const rect = canvas.getBoundingClientRect();
  return hitTest((e.clientX - rect.left) * W / rect.width, (e.clientY - rect.top) * H / rect.height);
}
canvas.addEventListener('pointerdown', e => action(pointer(e)));
canvas.addEventListener('pointermove', e => {
  canvas.style.cursor = pointer(e) ? 'pointer' : 'default';
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden && game.mode === 'play') game.mode = 'pause';
});

let last = performance.now();
function frame(now) {
  const dt = Math.max(0, Math.min(0.15, (now - last) / 1000));
  last = now;
  update(dt);
  const description = describeScene();
  if (canvas.getAttribute('aria-label') !== description) canvas.setAttribute('aria-label', description);
  c.save();
  if (game.shake > 0) {
    c.translate(Math.sin(now * 0.092) * game.shake * 30, Math.cos(now * 0.072) * game.shake * 18);
    c.translate(W / 2, H / 2);
    c.scale(1.02, 1.02);
    c.translate(-W / 2, -H / 2);
  }
  render(now / 1000);
  c.restore();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
