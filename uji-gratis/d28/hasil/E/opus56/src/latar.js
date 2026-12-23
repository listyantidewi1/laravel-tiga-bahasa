import { kotak, bulat, garis, poli, tulis, tombol, TINTA } from './alat.js';
import { MINUMAN } from './game.js';
import { uap } from './minuman.js';
import { gambarPenjual } from './orang.js';

// Waktu berganti tiap naik level: pagi, siang, sore, malam.
const WAKTU = [
  { langit: ['#7cc6e8', '#fbe6c0'], surya: '#fff1b8', sy: 170, awan: 'rgba(255,255,255,.8)' },
  { langit: ['#3fa3dd', '#c5e9f5'], surya: '#fff7c9', sy: 115, awan: 'rgba(255,255,255,.9)' },
  { langit: ['#7a4d8f', '#ffa65c'], surya: '#ffdc7a', sy: 185, awan: 'rgba(255,205,170,.65)', tint: 'rgba(150,60,60,.2)' },
  { langit: ['#131c3f', '#3b4275'], surya: '#f3f0da', sy: 115, awan: 'rgba(110,120,170,.4)', tint: 'rgba(18,22,70,.5)', malam: true },
];
export const waktuLevel = (lv) => (lv - 1) % WAKTU.length;

const TOKO = [ // x, lebar, warna, y atap
  [-20, 150, '#e9c48f', 250], [135, 170, '#9cc3b5', 215], [312, 165, '#e2a08c', 245], [485, 140, '#efd9a6', 232],
  [632, 180, '#a9bfd6', 262], [820, 150, '#e6b27c', 226], [978, 165, '#b9cf9b', 252], [1150, 160, '#dfa9a0', 222],
];
const TENDA = ['#c4574a', '#4b8a78', '#4c76a3', '#cf8a35'];

export function gambarDiam(c, i) {
  const w = WAKTU[i];
  const g = c.createLinearGradient(0, 0, 0, 380);
  g.addColorStop(0, w.langit[0]); g.addColorStop(1, w.langit[1]);
  c.fillStyle = g; c.fillRect(-20, -20, 1320, 760);
  bulat(c, 1050, w.sy, 58, 58, w.surya + '44'); bulat(c, 1050, w.sy, 40, 40, w.surya);
  if (w.malam) for (let k = 0; k < 45; k++) { c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect((k * 211) % 1280, 65 + ((k * 67) % 130), 2, 2); }

  for (let x = -10; x < 1300; x += 74) bulat(c, x, 330, 62, 66 + ((x + 10) * 7) % 31, '#5b9b72'); // pohon jauh
  TOKO.forEach(([x, l, warna, y], n) => {
    kotak(c, x, y, l, 160, 2, warna, '#6d5344', 2.5);
    poli(c, [[x - 10, y + 4], [x + 16, y - 32], [x + l - 16, y - 32], [x + l + 10, y + 4]], n % 2 ? '#a5563f' : '#8a4a3a', '#6d5344', 2.5);
    for (let k = 0; k < 2; k++) kotak(c, x + 20 + k * (l - 72), y + 20, 32, 34, 3, w.malam ? '#ffd97a' : '#6f9fb4', '#6d5344', 2.5);
    const by = y + 74; // pintu gulung dan tenda garis
    c.fillStyle = '#c9bfae'; c.fillRect(x + 12, by, l - 24, 86);
    for (let k = by + 24; k < 390; k += 9) garis(c, [[x + 14, k], [x + l - 14, k]], '#a89c8a', 1.5);
    for (let k = 0; k < Math.floor((l - 12) / 18); k++) { c.fillStyle = k % 2 ? '#f6ecd6' : TENDA[n % 4]; c.fillRect(x + 6 + k * 18, by, 18, 18); }
  });
  for (const x of [540, 1120]) { garis(c, [[x, 130], [x, 392]], '#55504f', 7); garis(c, [[x - 28, 146], [x + 28, 146]], '#55504f', 5); }
  for (const d of [-24, 0, 24]) { // kabel listrik
    c.beginPath(); c.moveTo(-20, 150);
    c.quadraticCurveTo(250, 200 + d / 3, 540 + d, 146); c.quadraticCurveTo(830, 205 + d / 3, 1120 + d, 146); c.quadraticCurveTo(1220, 178, 1300, 155);
    c.strokeStyle = 'rgba(50,45,50,.65)'; c.lineWidth = 1.8; c.stroke();
  }
  // jalan lalu trotoar
  c.fillStyle = '#b9b2a4'; c.fillRect(-20, 386, 1320, 12);
  c.fillStyle = '#5d6068'; c.fillRect(-20, 398, 1320, 96);
  c.fillStyle = '#f1e7c4'; for (let x = 0; x < 1300; x += 92) c.fillRect(x, 440, 50, 5);
  c.fillStyle = '#efe5d0'; c.fillRect(-20, 494, 1320, 9);
  c.fillStyle = '#a79d8d'; c.fillRect(-20, 503, 1320, 9);
  c.fillStyle = '#d3c4aa'; c.fillRect(-20, 512, 1320, 230);
  for (const y of [556, 612, 680]) garis(c, [[-20, y], [1300, y]], '#bcab90', 2);
  for (let x = -300; x < 1700; x += 96) garis(c, [[640 + (x - 640) * 0.86, 512], [640 + (x - 640) * 1.12, 740]], '#bcab90', 2);
  if (w.tint) { // memudar ke atas supaya langit tidak bergaris
    const m = c.createLinearGradient(0, 130, 0, 280);
    m.addColorStop(0, 'rgba(18,22,70,0)'); m.addColorStop(1, w.tint);
    c.fillStyle = m; c.fillRect(-20, 130, 1320, 610);
  }
}

export function gambarAwan(c, i, t) {
  for (let k = 0; k < 4; k++) {
    const x = ((k * 370 + t * (7 + k * 2)) % 1560) - 140, y = 90 + ((k * 47) % 50);
    for (const [dx, dy, r] of [[-32, 6, 19], [0, 0, 28], [34, 7, 20]]) bulat(c, x + dx, y + dy, r * 1.3, r * 0.75, WAKTU[i].awan);
  }
}

const roda = (c, x, r) => { bulat(c, x, -r, r, r, '#26262c'); bulat(c, x, -r, r * 0.45, r * 0.45, '#b9bdc4'); };
function kendaraan(c, jenis, warna) { // menghadap kanan, dasar roda di y = 0
  if (jenis === 'motor') {
    roda(c, -26, 13); roda(c, 26, 13);
    poli(c, [[-34, -28], [-4, -28], [8, -17], [18, -40], [26, -38], [24, -14], [-20, -12]], warna, TINTA, 2);
    garis(c, [[-8, -32], [-6, -58]], '#48617c', 17); garis(c, [[-6, -52], [18, -42]], '#48617c', 7);
    bulat(c, -3, -74, 11, 12, '#d9b13b', TINTA, 2); c.fillStyle = '#31404e'; c.fillRect(1, -78, 8, 8);
    return;
  }
  const van = jenis === 'van', h = van ? 72 : 52;
  kotak(c, -66, -h, van ? 120 : 92, h - 14, [14, 24, 4, 4], warna, TINTA, 2.4);
  kotak(c, -74, -36, 150, 26, 8, warna, TINTA, 2.4);
  c.fillStyle = '#cfe6ee'; for (let k = 0; k < (van ? 3 : 2); k++) c.fillRect(-56 + k * 36, -h + 9, 28, van ? 23 : 15);
  c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(-72, -27, 146, 5);
  bulat(c, 72, -25, 4, 5, '#ffeaa0'); roda(c, -42, 14); roda(c, 44, 14);
}
const LALU_LINTAS = [['van', '#3f9b8b', -1, 150, 0], ['motor', '#c94a40', -1, 215, 900], ['sedan', '#e0dccf', 1, 185, 300], ['motor', '#3e6fae', 1, 240, 1300]];
export function gambarLaluLintas(c, t) {
  for (const [jenis, warna, arah, laju, awal] of LALU_LINTAS) {
    const p = ((t * laju + awal) % 2300) - 200;
    c.save();
    c.translate(arah > 0 ? p : 1280 - p, (arah > 0 ? 488 : 434) + Math.sin(t * 22 + awal) * 0.7); c.scale(arah, 1);
    kendaraan(c, jenis, warna);
    c.restore();
  }
}

export const MEJA = 446; // tinggi permukaan meja
export const BAKI = 425; // letak x gelas yang siap diserahkan
export function gambarWarung(c, s, malam) {
  const t = s.t;
  bulat(c, 255, 624, 235, 13, 'rgba(30,20,30,.25)');
  c.fillStyle = '#6c4630'; c.fillRect(62, 200, 396, 246); // dinding belakang
  for (let x = 95; x < 450; x += 36) garis(c, [[x, 204], [x, 444]], '#5b3a28', 2);
  if (malam) {
    const g = c.createRadialGradient(300, 262, 5, 300, 262, 220);
    g.addColorStop(0, 'rgba(255,214,110,.75)'); g.addColorStop(1, 'rgba(255,200,90,0)');
    c.fillStyle = g; c.fillRect(62, 200, 396, 246);
  }

  kotak(c, 74, 259, 190, 108, 6, '#26423a', '#c08a4e', 6);
  tulis(c, 'MENU', 169, 275, 17, '#ffe28a');
  MINUMAN.forEach((m, i) => {
    tulis(c, `${i + 1}. ${m.nama}`, 86, 299 + i * 23, 16, '#fdf6e3', { rata: 'left' });
    tulis(c, m.harga, 253, 299 + i * 23, 14, '#ffd27a', { rata: 'right' });
  });
  gambarPenjual(c, 345, 352, t, s.gelas && s.gelas.isi < 1, s.mode === 'selesai');
  for (const x of [50, 454]) kotak(c, x, 170, 14, 290, 2, '#a8703c', TINTA);

  for (let k = 0; k < 10; k++) { // atap tenda bergaris
    const a = 62 + k * 39.2, b = 22 + k * 47;
    c.beginPath(); c.moveTo(a, 168); c.lineTo(a + 39.2, 168); c.lineTo(b + 47, 228); c.arc(b + 23.5, 228, 23.5, 0, Math.PI); c.closePath();
    c.fillStyle = k % 2 ? '#fff4dc' : '#d8433b'; c.fill(); c.strokeStyle = TINTA; c.lineWidth = 2.6; c.stroke();
  }
  kotak(c, 54, 158, 408, 13, 5, '#a8703c', TINTA);

  for (const x of [130, 385]) { // roda gerobak
    bulat(c, x, 592, 31, 31, '#3a2a24', TINTA); bulat(c, x, 592, 22, 22, '#e6c894', TINTA, 2.5);
    for (let a = 0; a < 3; a++) { const dx = 21 * Math.cos(a * 1.05), dy = 21 * Math.sin(a * 1.05); garis(c, [[x - dx, 592 - dy], [x + dx, 592 + dy]], '#8a5a30', 4); }
  }
  kotak(c, 46, 456, 420, 122, 6, '#2f8f7f', TINTA, 4);
  kotak(c, 62, 474, 388, 88, 6, '#fff1d2', TINTA);
  tulis(c, 'WARUNG', 256, 490, 16, '#2f8f7f');
  tulis(c, 'Es Teh Ngebut', 256, 520, 37, '#d8433b', { tepi: '#ffd97a', tebalTepi: 5 });
  tulis(c, 'dingin • segar • sat set', 256, 549, 14, '#7a4a2c');
  kotak(c, 34, MEJA - 2, 446, 18, 5, '#c98d4f', TINTA, 3.5);

  // tiga wadah bahan, sesuai tombol 1-3
  const aktif = s.gelas && s.gelas.isi < 1 ? s.gelas.jenis : -1;
  [100, 180, 260].forEach((x, i) => {
    c.save(); c.translate(x, MEJA - 3); if (aktif === i) c.scale(1.07, 0.93);
    if (i < 2) { // stoples
      kotak(c, -24, -56, 48, 55, 8, 'rgba(225,245,250,.85)', TINTA); kotak(c, -21, -42, 42, 38, 6, i ? '#ffab2b' : '#a94d17');
      if (i) for (const [a, b] of [[-9, -34], [8, -31]]) bulat(c, a, b, 7, 7, '#ffd36b', '#f07f10', 2);
      else for (const [a, b] of [[-9, -36], [7, -34]]) kotak(c, a - 6, b - 6, 12, 12, 3, 'rgba(255,255,255,.6)');
      kotak(c, -27, -64, 54, 10, 4, i ? '#4bb36b' : '#d8433b', TINTA);
    } else { // teko kopi
      garis(c, [[-20, -26], [-36, -46]], TINTA, 11); garis(c, [[-20, -26], [-36, -46]], '#c9ced3', 5);
      bulat(c, 25, -28, 10, 14, null, TINTA, 5); poli(c, [[-25, -1], [-17, -48], [17, -48], [25, -1]], '#c9ced3', TINTA);
      kotak(c, -20, -56, 40, 10, 4, '#5b3a28', TINTA); uap(c, -2, -60, t);
    }
    c.restore();
    tombol(c, String(i + 1), x, MEJA - 16, 24, 24);
  });
  kotak(c, BAKI - 32, MEJA - 9, 64, 8, 4, '#e8edf0', TINTA, 2.5);
}
