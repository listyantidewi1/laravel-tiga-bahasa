// Titik awal "Es Teh Ngebut": menyiapkan canvas, masukan tombol, dan putaran utama.
import { W, H, gambarLatar, gambarWarung, gambarHUD, gambarSpanduk, gambarJudul, gambarTamat } from './gambar.js';
import { gambarPembeli, gambarGelembung } from './pembeli.js';
import { gambarEfek } from './efek.js';
import { G, update, tombol } from './game.js';
import { nyalakanSuara } from './suara.js';

const kanvas = document.createElement('canvas');
kanvas.width = W;
kanvas.height = H;
kanvas.style.display = 'block';
Object.assign(document.body.style, { display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#1c1228' });
document.body.appendChild(kanvas);
const ctx = kanvas.getContext('2d');

function sesuaikan() {
  const s = Math.min(innerWidth / W, innerHeight / H);
  kanvas.style.width = `${Math.floor(W * s)}px`;
  kanvas.style.height = `${Math.floor(H * s)}px`;
}
addEventListener('resize', sesuaikan);
sesuaikan();

addEventListener('keydown', (e) => {
  if (['Space', 'Enter', 'Digit1', 'Digit2', 'Digit3'].includes(e.code)) e.preventDefault();
  if (e.repeat) return;
  tombol(e.code, e.key);
});
addEventListener('pointerdown', () => nyalakanSuara());

function render() {
  const t = G.t;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.save();
  if (G.getar > 0) {
    const m = G.getar * 26;
    ctx.translate((Math.random() - 0.5) * m, (Math.random() - 0.5) * m);
  }
  gambarLatar(ctx, t, G.kendaraan);
  gambarWarung(ctx, t, G);
  for (let i = G.antre.length - 1; i >= 0; i--) gambarPembeli(ctx, G.antre[i], t);
  for (let i = G.antre.length - 1; i >= 0; i--) gambarGelembung(ctx, G.antre[i], i === 0, t);
  for (const p of G.pulang) gambarPembeli(ctx, p, t);
  gambarEfek(ctx);
  ctx.restore();

  if (G.kilat > 0) {
    ctx.fillStyle = `rgba(230,57,70,${G.kilat * 0.9})`;
    ctx.fillRect(0, 0, W, H);
  }
  if (G.mode === 'judul') {
    gambarJudul(ctx, G, t);
  } else {
    gambarHUD(ctx, G, t);
    gambarSpanduk(ctx, G);
    if (G.mode === 'tamat') gambarTamat(ctx, G, t);
  }
}

let lalu = performance.now();
function putar(kini) {
  let sisa = Math.min(0.25, (kini - lalu) / 1000);
  lalu = kini;
  while (sisa > 0.0001) {
    const dt = Math.min(sisa, 1 / 30);
    update(dt);
    sisa -= dt;
  }
  render();
  requestAnimationFrame(putar);
}
requestAnimationFrame(putar);
