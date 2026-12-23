import { s, tekan, perbarui, kejadian, keJudul } from './game.js';
import { bangunkan, bunyikan, gantiBisu } from './audio.js';
import { gambarDiam, gambarAwan, gambarLaluLintas, gambarWarung, waktuLevel, MEJA, BAKI } from './latar.js';
import { gambarOrang, suasanaPembeli } from './orang.js';
import { gambarMinuman } from './minuman.js';
import { tanggapi, perbaruiEfek, gambarButir, gambarPesan, geser } from './efek.js';
import { gambarGelembung, gambarHud, gambarPetunjuk, gambarJudul, gambarSelesai, gambarJeda } from './tampilan.js';

const W = 1280, H = 720;
const kanvas = document.createElement('canvas');
const c = kanvas.getContext('2d');
kanvas.setAttribute('role', 'img');
kanvas.setAttribute('aria-label', 'Game Es Teh Ngebut. Enter mulai, 1 2 3 membuat minuman, Spasi menyerahkan.');
document.body.style.cssText = 'display:grid;place-items:center;background:#1c1210';
document.body.appendChild(kanvas);

// Latar diam disimpan di canvas terpisah, digambar ulang hanya saat ukuran atau waktu hari berubah.
const latar = document.createElement('canvas');
let skala = 1, latarKe = -1;
function ukur() {
  const k = Math.min(innerWidth / W, innerHeight / H);
  kanvas.style.width = `${W * k}px`;
  kanvas.style.height = `${H * k}px`;
  skala = Math.max(0.25, k * Math.min(devicePixelRatio || 1, 2));
  kanvas.width = latar.width = Math.round(W * skala);
  kanvas.height = latar.height = Math.round(H * skala);
  latarKe = -1;
}
addEventListener('resize', ukur);
ukur();

kejadian(tanggapi);
kejadian(bunyikan);
addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.altKey || e.metaKey) return;
  if (e.code === 'Space' || e.code === 'Enter') e.preventDefault();
  if (e.repeat) return;
  bangunkan();
  if (e.code === 'KeyM') gantiBisu();
  else tekan(e.code);
});
document.addEventListener('visibilitychange', () => { if (document.hidden && s.mode === 'main') tekan('KeyP'); });

function gambar() {
  const w = waktuLevel(s.level);
  if (latarKe !== w) {
    const l = latar.getContext('2d');
    l.setTransform(skala, 0, 0, skala, 0, 0);
    gambarDiam(l, w);
    latarKe = w;
  }
  const [gx, gy] = s.mode === 'jeda' ? [0, 0] : geser();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.drawImage(latar, 0, 0); // lapisan tetap agar tepi tidak kosong saat bergetar
  c.setTransform(skala, 0, 0, skala, gx * skala, gy * skala);
  if (gx || gy) c.drawImage(latar, 0, 0, W, H);
  gambarAwan(c, w, s.t);
  gambarLaluLintas(c, s.t);
  gambarWarung(c, s, w === 3);
  if (s.gelas) gambarMinuman(c, s.gelas.jenis, BAKI, MEJA - 9, 1, s.t, s.gelas.isi);

  for (let i = s.antre.length - 1; i >= 0; i--) gambarOrang(c, s.antre[i], s.t, suasanaPembeli(s.antre[i]));
  if (s.mode !== 'judul') for (let i = s.antre.length - 1; i >= 0; i--) gambarGelembung(c, s.antre[i], i === 0, s.t);
  for (const p of s.pergi) gambarOrang(c, p, s.t, suasanaPembeli(p));
  gambarButir(c);

  if (s.mode === 'judul') gambarJudul(c, s);
  else gambarHud(c, s);
  gambarPetunjuk(c);
  gambarPesan(c);
  if (s.mode === 'selesai') gambarSelesai(c, s);
  if (s.mode === 'jeda') gambarJeda(c);
}

keJudul();
let lalu = performance.now();
function putaran(kini) {
  const dt = Math.min(0.05, Math.max(0, (kini - lalu) / 1000));
  lalu = kini;
  perbarui(dt);
  if (s.mode !== 'jeda') perbaruiEfek(dt);
  gambar();
  requestAnimationFrame(putaran);
}
requestAnimationFrame(putaran);
