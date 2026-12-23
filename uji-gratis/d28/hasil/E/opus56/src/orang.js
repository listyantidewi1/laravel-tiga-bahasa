import { kotak, bulat, garis, poli, TINTA } from './alat.js';
import { gambarMinuman } from './minuman.js';

const RAMBUT = '#2a1b18';
const berisi = (c, titik, warna, luar, dalam) => { garis(c, titik, TINTA, luar); garis(c, titik, warna, dalam); };

// Orang menghadap ke kiri; titik (p.x, p.y) di telapak kaki.
export function gambarOrang(c, p, t, suasana) {
  const w = 27 * p.lebar;
  const ayun = p.diam ? 0 : Math.sin(p.jalan) * 15;
  const marah = suasana === 'marah';
  const naik = p.diam ? Math.sin(t * 2.5 + p.fase) * 1.4 : -Math.abs(Math.sin(p.jalan)) * 5;
  const getar = marah || suasana === 'kesal' ? Math.sin(t * 38) * 1.4 : 0;
  c.save(); c.translate(p.x + getar, p.y);
  bulat(c, 0, 1, 34 * p.lebar, 7, 'rgba(30,20,30,.25)');
  c.scale(p.tinggi, p.tinggi);

  for (const a of [-1, 1]) { // kaki
    const x0 = a * 11 * p.lebar, x1 = x0 + ayun * a;
    berisi(c, [[x0, -62], [x1, -8]], p.celana, 21, 15);
    kotak(c, x1 - 17, -11, 26, 11, 5, '#4a332a', TINTA, 2.4);
  }
  c.translate(0, naik);
  const lengan = (x, tx, ty) => {
    berisi(c, [[x, -122], [tx, ty]], p.kulit, 18, 12);
    berisi(c, [[x, -122], [x + (tx - x) * 0.45, -122 + (ty + 122) * 0.45]], p.baju, 20, 14.5);
  };
  if (marah) lengan(w - 6, w + 16, -168); else lengan(w - 6, w + 3 - ayun * 0.7, -76);

  if (p.tas) kotak(c, w - 9, -125, 22, 50, 9, p.aksen, TINTA);
  c.save();
  kotak(c, -w, -134, w * 2, 80, [19, 19, 9, 9], p.baju); c.clip();
  if (p.motif === 'garis') { c.fillStyle = 'rgba(255,255,255,.55)'; for (let y = -118; y < -54; y += 18) c.fillRect(-50, y, 100, 7); }
  if (p.motif === 'kancing') { garis(c, [[-7, -134], [-7, -54]], 'rgba(30,20,20,.4)', 2); for (let y = -114; y < -60; y += 15) bulat(c, -2, y, 2.4, 2.4, '#fff'); }
  if (p.motif === 'batik') {
    for (let i = 0; i < 15; i++) {
      const x = -32 + (i % 5) * 16 + (i % 2) * 5, y = -120 + Math.floor(i / 5) * 24;
      bulat(c, x, y, 5.5, 3.5, null, 'rgba(255,240,200,.75)', 2); bulat(c, x, y, 1.4, 1.4, 'rgba(60,25,10,.7)');
    }
  }
  c.fillStyle = 'rgba(40,20,40,.13)'; c.fillRect(w * 0.45, -134, 40, 90);
  c.restore();
  kotak(c, -w, -134, w * 2, 80, [19, 19, 9, 9], null, TINTA);

  kepala(c, p, suasana, t);
  if (p.nasib === 'senang') { lengan(-w + 7, -w - 13, -92); if (p.sejakPergi > 0.2) gambarMinuman(c, p.dapat, -w - 15, -86, 0.62, t); }
  else if (marah) lengan(-w + 7, -w - 14, -170 + Math.sin(t * 20) * 6);
  else lengan(-w + 7, -w - 2 + ayun * 0.7, -76);
  c.restore();
}

function kepala(c, p, suasana, t) {
  const y = -160, marah = suasana === 'marah', kulit = marah ? '#e0654b' : p.kulit, k = p.kepala;
  const kerudung = k === 'kerudung';
  if (k === 'panjang') kotak(c, -22, y - 28, 55, 66, 20, RAMBUT, TINTA);
  if (k === 'kuncir') { bulat(c, 34, y - 4, 10, 20, RAMBUT, TINTA); bulat(c, 27, y - 14, 5, 5, p.aksen, TINTA, 2); }
  if (k === 'keriting') {
    for (let i = 0; i < 8; i++) { const a = -2.7 + i * 0.47; bulat(c, 3 + Math.cos(a) * 26, y - 5 + Math.sin(a) * 25, 12, 12, RAMBUT, TINTA, 2.5); }
  }
  if (kerudung) {
    poli(c, [[-24, y + 12], [30, y + 4], [33, y + 46], [2, y + 54], [-26, y + 42]], p.aksen, TINTA);
    bulat(c, 3, y - 1, 32, 33, p.aksen, TINTA);
    bulat(c, -4, y, 23, 25, kulit, TINTA);
  } else {
    bulat(c, 22, y + 3, 6, 8, kulit, TINTA, 2.5);
    bulat(c, 0, y, 27, 28, kulit, TINTA);
  }

  const atas = (isi) => {
    c.beginPath(); c.arc(0, y, 28, Math.PI * 1.06, Math.PI * 2.02); c.quadraticCurveTo(8, y - 12, -27, y - 6); c.closePath();
    c.fillStyle = isi; c.fill(); c.strokeStyle = TINTA; c.lineWidth = 3; c.lineJoin = 'round'; c.stroke();
  };
  if (['pendek', 'panjang', 'kuncir', 'keriting', 'peci'].includes(k)) atas(RAMBUT);
  if (k === 'peci') poli(c, [[-26, y - 14], [-22, y - 40], [23, y - 40], [28, y - 13]], '#1f2430', TINTA);
  if (k === 'topi') { atas(p.aksen); berisi(c, [[-24, y - 9], [-45, y - 5]], p.aksen, 11, 6); }
  if (k === 'helm') {
    c.beginPath(); c.arc(2, y - 2, 34, Math.PI * 0.98, Math.PI * 2.2); c.lineTo(12, y - 12); c.lineTo(-32, y - 9); c.closePath();
    c.fillStyle = p.aksen; c.fill(); c.strokeStyle = TINTA; c.lineWidth = 3; c.stroke();
    garis(c, [[-4, y - 30], [18, y - 25]], 'rgba(255,255,255,.7)', 4);
  }
  if (k === 'caping') { poli(c, [[-46, y - 9], [0, y - 48], [48, y - 9]], '#dcb66b', TINTA); garis(c, [[-24, y - 18], [0, y - 38], [25, y - 18]], '#b48a42', 2.5); }
  if (k === 'botak') garis(c, [[2, y - 20], [11, y - 16]], 'rgba(255,255,255,.7)', 4);

  // wajah
  const kedip = (t + p.fase) % 3.4 < 0.12 && !marah;
  for (const x of [-15, 2]) {
    if (kedip) garis(c, [[x - 3, y + 1], [x + 3, y + 1]], TINTA, 2.5); else bulat(c, x, y + 1, 3, 4, TINTA);
    if (p.kacamata) bulat(c, x, y + 1, 8, 8, 'rgba(220,240,255,.35)', TINTA, 2.2);
  }
  if (marah || suasana === 'kesal') { garis(c, [[-22, y - 10], [-11, y - 5]], TINTA, 3.4); garis(c, [[9, y - 10], [-2, y - 5]], TINTA, 3.4); }
  c.beginPath();
  if (marah) { c.ellipse(-7, y + 15, 7, 5, 0, 0, 7); c.fillStyle = '#6e1716'; c.fill(); }
  else if (suasana === 'senang') { c.arc(-7, y + 9, 8, 0, Math.PI); c.closePath(); c.fillStyle = '#8f2620'; c.fill(); }
  else if (suasana === 'kesal') c.arc(-7, y + 19, 6, Math.PI * 1.1, Math.PI * 1.9);
  else if (suasana === 'biasa') { c.moveTo(-12, y + 14); c.lineTo(-2, y + 14); }
  else c.arc(-7, y + 10, 6, 0.3, Math.PI - 0.3);
  c.strokeStyle = TINTA; c.lineWidth = 2.6; c.stroke();
}

export function suasanaPembeli(p) {
  if (p.nasib) return p.nasib;
  const r = p.sabar / p.sabarMaks;
  return r > 0.6 ? 'ramah' : r > 0.3 ? 'biasa' : 'kesal';
}

// Penjual menghadap kanan ke arah antrean, separuh badan di balik meja. (x, y) di bahu.
const PENJUAL = { kulit: '#c68b59', kepala: 'pendek', aksen: '#d8433b', fase: 0 };
export function gambarPenjual(c, x, y, t, sibuk, sedih) {
  c.save(); c.translate(x, y + Math.sin(t * 3) * 1.5); c.scale(-1, 1);
  c.save(); c.translate(0, 134);
  kotak(c, -33, -134, 66, 90, 18, '#f7f1e1', TINTA);
  poli(c, [[-20, -112], [20, -112], [27, -40], [-27, -40]], '#2f8f63', TINTA);
  kepala(c, PENJUAL, sedih ? 'kesal' : 'senang', t);
  poli(c, [[25, -178], [43, -190], [40, -170]], '#d8433b', TINTA, 2.5); // ikat kepala
  poli(c, [[-28, -170], [27, -174], [25, -183], [-26, -181]], '#d8433b', TINTA, 2.5);
  c.restore();
  const a = sibuk ? Math.sin(t * 34) * 7 : 0;
  for (const [d, ty] of [[-1, 52 + a], [1, 52 - a]]) berisi(c, [[d * 29, 16], [d * 43, ty]], PENJUAL.kulit, 18, 12);
  c.restore();
}
