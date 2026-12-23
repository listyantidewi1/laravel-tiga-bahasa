import { bulat, tulis, kotak, TINTA } from './alat.js';
import { gambarMinuman, WARNA_MINUMAN } from './minuman.js';
import { MEJA, BAKI } from './latar.js';

let butir = [], getar = 0, kilat = 0, spanduk = null, info = null, denyutSkor = 0;
const tenang = matchMedia('(prefers-reduced-motion: reduce)');
const r = (a, b) => a + Math.random() * (b - a);
const tambah = (o) => butir.push({ vx: 0, vy: 0, g: 0, umur: 0, ...o });

const TANGGAPAN = {
  mulai() {
    butir = []; getar = kilat = 0; info = null;
    spanduk = { teks: 'Warung buka!', sub: 'Layani antrean secepatnya', umur: 0 };
  },
  buat({ jenis }) {
    for (let i = 0; i < 9; i++) tambah({ tipe: 'titik', x: BAKI + r(-10, 10), y: MEJA - 50, vx: r(-90, 90), vy: r(-190, -60), g: 620, lama: 0.5, warna: WARNA_MINUMAN[jenis], ukur: r(2, 5) });
  },
  serah({ p, jenis }) {
    tambah({ tipe: 'gelas', jenis, x: BAKI, y: MEJA - 9, tx: p.x - 85, ty: MEJA + 110, lama: 0.2 });
  },
  berhasil({ p, nilai, bonus }) {
    denyutSkor = 1;
    for (let i = 0; i < (bonus ? 9 : 5); i++) tambah({ tipe: 'koin', x: p.x - 60 + r(-10, 10), y: MEJA - 10, vx: r(-150, 100), vy: r(-560, -330), g: 1300, lama: r(0.95, 1.3), lantai: MEJA + 150, putar: r(0, 6) });
    tambah({ tipe: 'teks', teks: `+${nilai}`, sub: bonus ? `Cepat! bonus ${bonus}` : '', x: p.x - 20, y: 265, vy: -40, lama: 1.1, warna: '#ffe14d' });
  },
  salah({ p, sebab }) {
    getar = 0.45; kilat = 1;
    for (let i = 0; i < 9; i++) tambah({ tipe: 'asap', x: p.x + r(-20, 20), y: 425, vx: r(-70, 70), vy: r(-130, -50), lama: r(0.5, 0.9), ukur: r(7, 14) });
    tambah({ tipe: 'teks', teks: sebab, sub: '−1 nyawa', x: Math.min(p.x, 1130), y: 265, vy: -30, lama: 1.4, warna: '#ff8a7a' });
  },
  level({ level }) {
    spanduk = { teks: `Level ${level}!`, sub: 'Antrean makin ramai, pembeli makin buru-buru', umur: 0 };
    for (let i = 0; i < 60; i++) tambah({ tipe: 'kertas', x: r(200, 1080), y: r(-60, 40), vx: r(-60, 60), vy: r(120, 330), g: 120, lama: r(1.2, 2), putar: r(0, 6), warna: ['#d8433b', '#ffd34d', '#3d9a62', '#2f7fc1', '#fff'][i % 5] });
  },
  info({ teks }) { info = { teks, umur: 0 }; },
  selesai() { spanduk = info = null; },
};
export const tanggapi = (jenis, data) => TANGGAPAN[jenis](data);

export function perbaruiEfek(dt) {
  getar = Math.max(0, getar - dt); kilat = Math.max(0, kilat - dt * 3); denyutSkor = Math.max(0, denyutSkor - dt * 4);
  if (spanduk && (spanduk.umur += dt) > 1.7) spanduk = null;
  if (info && (info.umur += dt) > 1.3) info = null;
  for (const b of butir) {
    b.umur += dt; b.vy += b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt;
    if (b.lantai && b.y > b.lantai) { b.y = b.lantai; b.vy *= -0.5; b.vx *= 0.7; }
  }
  butir = butir.filter((b) => b.umur < b.lama);
}

export const skalaSkor = () => 1 + denyutSkor * 0.25;
export function geser() {
  if (!getar || tenang.matches) return [0, 0];
  const a = getar * 34;
  return [r(-a, a), r(-a, a) * 0.7];
}

export function gambarButir(c) {
  for (const b of butir) {
    const f = b.umur / b.lama;
    c.globalAlpha = b.tipe === 'gelas' ? 1 : Math.min(1, (1 - f) * 3);
    if (b.tipe === 'titik') bulat(c, b.x, b.y, b.ukur, b.ukur, b.warna);
    if (b.tipe === 'asap') bulat(c, b.x, b.y, b.ukur * (1 + f), b.ukur * (1 + f), 'rgba(245,240,240,.85)', 'rgba(90,60,60,.35)', 2);
    if (b.tipe === 'gelas') gambarMinuman(c, b.jenis, b.x + (b.tx - b.x) * f, b.y + (b.ty - b.y) * f - Math.sin(f * Math.PI) * 45, 0.9 - f * 0.25);
    if (b.tipe === 'koin') {
      const w = Math.abs(Math.cos(b.umur * 13 + b.putar));
      bulat(c, b.x, b.y, 3 + 10 * w, 13, '#ffcf33', TINTA, 2.5);
      if (w > 0.35) bulat(c, b.x, b.y, 6.5 * w, 8.5, null, '#d58d10', 2);
    }
    if (b.tipe === 'kertas') { c.save(); c.translate(b.x, b.y); c.rotate(b.umur * 5 + b.putar); c.fillStyle = b.warna; c.fillRect(-6, -4, 12, 8); c.restore(); }
    if (b.tipe === 'teks') {
      const k = Math.min(1, b.umur * 9);
      tulis(c, b.teks, b.x, b.y, 36 * k, b.warna, { tepi: TINTA, tebalTepi: 8 });
      if (b.sub) tulis(c, b.sub, b.x, b.y + 28, 18 * k, '#fff', { tepi: TINTA });
    }
  }
  c.globalAlpha = 1;
}

export function gambarPesan(c) {
  if (kilat) { c.fillStyle = `rgba(210,30,20,${kilat * 0.22})`; c.fillRect(-20, -20, 1320, 760); }
  if (info) tulis(c, info.teks, 640, 655, 24, '#fff', { tepi: TINTA, tebalTepi: 7 });
  if (spanduk) {
    const u = spanduk.umur, k = Math.min(1, u * 7);
    c.globalAlpha = Math.min(1, (1.7 - u) * 4);
    kotak(c, 840 - 270 * k, 82, 540 * k, 92, 18, '#d8433b', TINTA, 4);
    tulis(c, spanduk.teks, 840, 117, 42 * k, '#fff4dc'); tulis(c, spanduk.sub, 840, 152, 18 * k, '#ffe28a');
    c.globalAlpha = 1;
  }
}
