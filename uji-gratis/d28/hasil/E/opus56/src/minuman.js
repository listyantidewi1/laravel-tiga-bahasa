import { kotak, garis, poli, bulat, TINTA } from './alat.js';

const WARNA = [['#c9641c', '#8e3d0e'], ['#ffc23a', '#f58f16'], ['#c99a6b', '#8d5b35']];
export const WARNA_MINUMAN = ['#b5541a', '#f58f16', '#8d5b35'];

// Gelas dengan titik (x, y) di tengah alasnya. isi 0..1.
export function gambarMinuman(c, jenis, x, y, skala = 1, t = 0, isi = 1) {
  c.save(); c.translate(x, y); c.scale(skala, skala);
  const panas = jenis === 2, H = panas ? 44 : 58, A = 21, B = panas ? 17 : 15;
  if (panas) { // gagang dan tatakan
    bulat(c, 22, -24, 9, 11, null, TINTA, 7);
    bulat(c, 22, -24, 9, 11, null, '#f3efe4', 3);
    bulat(c, 0, 0, 29, 5, '#f3efe4', TINTA, 2);
  }
  const bentuk = [[-A, -H], [A, -H], [B, 0], [-B, 0]];
  poli(c, bentuk, 'rgba(235,248,255,.75)');
  c.save(); poli(c, bentuk); c.clip();
  const atas = -2 - (H - 10) * isi;
  const g = c.createLinearGradient(0, atas, 0, 0);
  g.addColorStop(0, WARNA[jenis][0]); g.addColorStop(1, WARNA[jenis][1]);
  c.fillStyle = g; c.fillRect(-30, atas, 60, -atas);
  if (panas) { // buih di atas, susu kental di dasar
    c.fillStyle = '#f2e3c8'; c.fillRect(-30, atas, 60, 5 * isi);
    c.fillStyle = 'rgba(255,240,215,.5)'; c.fillRect(-30, -9 * isi, 60, 9);
  } else if (isi > 0.35) {
    for (let i = 0; i < 3; i++) { // es batu mengambang
      c.save();
      c.translate([-9, 7, -1][i], atas + [7, 9, 22][i] + Math.sin(t * 2.4 + i * 2) * 1.6);
      c.rotate(0.3 * i + Math.sin(t * 1.5 + i) * 0.12);
      kotak(c, -6.5, -6.5, 13, 13, 3, 'rgba(255,255,255,.72)', 'rgba(255,255,255,.95)', 1.2);
      c.restore();
    }
  }
  c.fillStyle = 'rgba(255,255,255,.38)'; c.fillRect(-A + 7, -H, 4, H);
  c.restore();
  poli(c, bentuk, null, TINTA, 2.6);
  if (!panas) {
    const sedotan = [[4, -H + 10], [13, -H - 17], [21, -H - 19]];
    garis(c, sedotan, TINTA, 6.5);
    garis(c, sedotan, jenis ? '#4bb36b' : '#ef5148', 3.6);
    if (jenis === 1) { bulat(c, -A, -H + 1, 10, 10, '#ff9d1e', TINTA, 2); bulat(c, -A, -H + 1, 6.5, 6.5, '#ffd36b'); }
  } else if (isi >= 1) uap(c, 0, -H - 4, t);
  c.restore();
}

export function uap(c, x, y, t) {
  for (let i = 0; i < 3; i++) {
    const f = (t * 0.7 + i / 3) % 1, titik = [];
    for (let k = 0; k <= 6; k++) titik.push([x - 10 + i * 10 + Math.sin(k * 0.9 + t * 4 + i) * 3, y - f * 12 - k * 2.6]);
    const a = 0.85 * Math.sin(f * Math.PI);
    garis(c, titik, `rgba(120,95,85,${a * 0.35})`, 5.5); // tepi tipis agar terlihat di latar terang
    garis(c, titik, `rgba(255,255,255,${a})`, 3.4);
  }
}
