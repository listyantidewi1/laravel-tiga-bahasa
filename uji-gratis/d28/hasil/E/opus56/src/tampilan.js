import { kotak, bulat, poli, tulis, tombol, TINTA } from './alat.js';
import { MINUMAN, NYAWA_AWAL, PEMBELI_PER_LEVEL } from './game.js';
import { gambarMinuman } from './minuman.js';
import { skalaSkor } from './efek.js';
import { bisu } from './audio.js';

export function gambarGelembung(c, p, depan, t) {
  const f = p.sabar / p.sabarMaks, W = 98, H = 104;
  const y = p.y - 228 * p.tinggi - 4;
  const goyang = f < 0.3 ? Math.sin(t * 30) * 1.5 : 0;
  kotak(c, p.x - 42 + goyang, y, 84, 13, 6, '#3a2a24', TINTA, 2.5);
  if (f > 0.03) kotak(c, p.x - 40 + goyang, y + 2, 80 * f, 9, 4, f > 0.6 ? '#4cbb5c' : f > 0.3 ? '#f5b82e' : '#e8402f');

  c.save(); c.translate(p.x, y - 16 + (depan ? Math.sin(t * 5) * 2 : 0));
  const tepi = depan ? '#d8433b' : TINTA, isi = depan ? '#fffdf5' : '#efe8da', tebal = depan ? 4 : 3;
  poli(c, [[-10, -4], [10, -4], [0, 11]], isi, tepi, tebal);
  kotak(c, -W / 2, -H, W, H, 18, isi, tepi, tebal);
  c.fillStyle = isi; c.fillRect(-9, -6, 18, 8);
  gambarMinuman(c, p.pesan, 0, -27, p.pesan === 2 ? 0.95 : 0.84, t);
  tulis(c, MINUMAN[p.pesan].nama, 0, -13, 15, TINTA);
  c.restore();
}

function hati(c, x, y, penuh) {
  c.beginPath(); c.moveTo(x, y + 12);
  c.bezierCurveTo(x - 26, y - 6, x - 11, y - 22, x, y - 7); c.bezierCurveTo(x + 11, y - 22, x + 26, y - 6, x, y + 12);
  c.fillStyle = penuh ? '#f0483e' : 'rgba(255,255,255,.12)'; c.fill();
  c.strokeStyle = penuh ? '#fff4dc' : 'rgba(255,255,255,.4)'; c.lineWidth = 2.5; c.stroke();
}

export function gambarHud(c, s) {
  c.fillStyle = 'rgba(43,29,22,.9)'; c.fillRect(-20, -20, 1320, 80);
  c.fillStyle = '#ffb938'; c.fillRect(-20, 58, 1320, 4);
  tulis(c, 'SKOR', 28, 31, 18, '#ffd27a', { rata: 'left' });
  tulis(c, String(s.skor), 88, 31, 34 * skalaSkor(), '#fff', { rata: 'left' });
  tulis(c, `Tertinggi ${Math.max(s.terbaik, s.skor)}`, 250, 32, 18, '#e2cfb4', { rata: 'left' });
  tulis(c, `LEVEL ${s.level}`, 640, 31, 26, '#fff', { rata: 'right' });
  for (let i = 0; i < PEMBELI_PER_LEVEL; i++) bulat(c, 668 + i * 23, 31, 7.5, 7.5, i < s.terlayani % PEMBELI_PER_LEVEL ? '#ffcf33' : 'rgba(255,255,255,.18)', '#ffcf33', 2);
  tulis(c, 'NYAWA', 1120, 31, 18, '#ffd27a', { rata: 'right' });
  for (let i = 0; i < NYAWA_AWAL; i++) hati(c, 1152 + i * 42, 33, i < s.nyawa);
}

export function gambarPetunjuk(c) {
  c.fillStyle = 'rgba(43,29,22,.85)'; c.fillRect(-20, 682, 1320, 60);
  let x = 235;
  for (const [k, teks, l = 26] of [['1', 'Es Teh'], ['2', 'Es Jeruk'], ['3', 'Kopi Susu'], ['Spasi', 'Serahkan', 62], ['P', 'Jeda'], ['M', bisu ? 'Suara mati' : 'Suara nyala']]) {
    tombol(c, k, x + l / 2, 700, l, 24);
    tulis(c, teks, x + l + 9, 702, 17, '#fff4dc', { rata: 'left' });
    x += l + 9 + c.measureText(teks).width + 34;
  }
}

function ajakan(c, teks, x, y, t) {
  const k = 1 + Math.sin(t * 4) * 0.025;
  c.save(); c.translate(x, y); c.scale(k, k);
  kotak(c, -200, -27, 400, 54, 27, '#ffcf33', TINTA, 4); tulis(c, teks, 0, 1, 25, TINTA);
  c.restore();
}

export function gambarJudul(c, s) {
  const x = 860, t = s.t;
  c.save(); c.translate(x, 150); c.rotate(-0.035);
  tulis(c, 'Es Teh', -50, -62, 92, '#ffcf33', { tepi: TINTA, tebalTepi: 18 });
  tulis(c, 'Ngebut', 40, 32, 116, '#fff4dc', { tepi: '#d8433b', tebalTepi: 20 });
  for (let i = 0; i < 3; i++) kotak(c, -285 + i * 22 - Math.sin(t * 7 + i) * 7, 6 + i * 22, 74 - i * 16, 9, 4, '#fff4dc', TINTA, 2);
  gambarMinuman(c, 0, 165, -34, 1.25, t);
  c.restore();
  ajakan(c, 'Tekan Enter untuk mulai', x, 290, t);
  if (s.terbaik) tulis(c, `Skor tertinggi: ${s.terbaik}`, x, 342, 22, '#fff', { tepi: TINTA });
}

export function gambarSelesai(c, s) {
  c.fillStyle = `rgba(25,12,18,${Math.min(0.62, s.tMode * 1.4)})`; c.fillRect(-20, -20, 1320, 760);
  const k = Math.min(1, s.tMode * 3.5);
  c.save(); c.translate(0, (1 - k) ** 3 * -600);
  kotak(c, 390, 150, 500, 420, 26, '#fff4dc', TINTA, 6);
  kotak(c, 390, 150, 500, 92, [26, 26, 0, 0], '#d8433b', TINTA, 6);
  tulis(c, 'Warung Tutup!', 640, 198, 46, '#fff4dc');
  tulis(c, 'SKOR', 640, 272, 20, '#8a5a3a'); tulis(c, String(s.skor), 640, 325, 78, '#d8433b');
  tulis(c, `${s.terlayani} pembeli terlayani  •  level ${s.level}`, 640, 386, 20, '#6d4a36');
  if (s.rekorBaru) { kotak(c, 480, 410, 320, 46, 12, '#ffcf33', TINTA); tulis(c, `Rekor baru: ${s.terbaik}!`, 640, 434, 25, TINTA); }
  else tulis(c, `Skor tertinggi: ${s.terbaik}`, 640, 433, 26, TINTA);
  ajakan(c, 'Tekan Enter untuk main lagi', 640, 512, s.t);
  c.restore();
}

export function gambarJeda(c) {
  c.fillStyle = 'rgba(25,12,18,.6)'; c.fillRect(-20, -20, 1320, 760);
  tulis(c, 'Istirahat dulu', 640, 330, 64, '#fff4dc', { tepi: TINTA, tebalTepi: 12 });
  tulis(c, 'Tekan P atau Enter untuk lanjut', 640, 395, 26, '#ffcf33');
}
