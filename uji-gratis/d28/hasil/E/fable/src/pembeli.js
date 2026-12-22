// Pembeli: dibuat acak supaya tiap orang terlihat berbeda, digambar dengan bentuk-bentuk canvas.
import { MINUMAN, kotak, tulis, gambarMinuman } from './gambar.js';

export const Y_ANTRE = 606;
export const Y_PULANG = 652;

const KULIT = ['#f6d3b0', '#ecbe93', '#d9a273', '#b9814f', '#8f5d3a'];
const BAJU = ['#e63946', '#2a9d8f', '#3d6fb4', '#f4a261', '#8e6bbf', '#ef6f9a', '#3fa34d', '#f2c14e', '#5c6b73', '#fafafa', '#1d3557', '#ff7b54'];
const CELANA = ['#2b3a55', '#4a4e69', '#6b4f3a', '#22333b', '#7a8a99', '#3b5d50'];
const RAMBUT = ['#1b1b1b', '#2e1f14', '#4a2f1b', '#77736f', '#7a3b12'];
const AKSEN = ['#ffffff', '#ffd166', '#06d6a0', '#ef476f', '#118ab2', '#f78c6b', '#c77dff', '#2b2d42'];
const GAYA = ['pendek', 'panjang', 'cepol', 'topi', 'hijab', 'peci', 'kuncir'];
const SEPATU = ['#2b2b2b', '#7a4a2a', '#f1f1f1', '#c0392b'];

const acak = (a) => a[Math.floor(Math.random() * a.length)];
// "Tas kocok": mengambil tanpa mengulang sampai habis, supaya pembeli berurutan tidak kembar.
const tas = {};
function ambil(nama, sumber) {
  if (!tas[nama] || !tas[nama].length) {
    tas[nama] = [...sumber].sort(() => Math.random() - 0.5);
  }
  return tas[nama].pop();
}

export function buatPembeli(x) {
  const gaya = ambil('gaya', GAYA);
  const baju = ambil('baju', BAJU);
  let aksen = acak(AKSEN);
  if (aksen === baju) aksen = '#ffd166';
  return {
    x, y: Y_ANTRE,
    kulit: acak(KULIT), baju, celana: acak(CELANA), rambut: acak(RAMBUT), aksen, gaya,
    sepatu: acak(SEPATU),
    tinggi: 0.86 + Math.random() * 0.24,
    lebar: 0.88 + Math.random() * 0.34,
    kacamata: Math.random() < 0.25,
    motif: Math.floor(Math.random() * 4),
    rok: ['hijab', 'panjang', 'cepol', 'kuncir'].includes(gaya) && Math.random() < 0.5,
    pesanan: 0, sabar: 1, sabarMaks: 10,
    status: 'antre', arah: -1, jalan: true, fase: Math.random() * 6,
    memegang: -1, tunda: 0, laju: 360,
  };
}

function lengan(ctx, x, sudut, p) {
  ctx.save();
  ctx.translate(x, -122);
  ctx.rotate(sudut);
  ctx.fillStyle = p.baju;
  kotak(ctx, -7, -4, 14, 28, 6); ctx.fill();
  ctx.fillStyle = p.kulit;
  kotak(ctx, -5.5, 20, 11, 26, 5); ctx.fill();
  ctx.restore();
}

// Sosok digambar menghadap kiri (ke arah warung); dicerminkan bila berjalan ke kanan.
export function gambarPembeli(ctx, p, t) {
  const s = p.tinggi;
  const w = 50 * p.lebar;
  const ayun = p.jalan ? Math.sin(p.fase) : 0;
  const lompat = p.jalan ? Math.abs(Math.cos(p.fase)) * 5 : 0;
  const marah = p.status === 'marah';
  const senang = p.status === 'senang';
  const gelisah = p.status === 'antre' && p.sabar < 0.25;
  const gx = gelisah || (marah && p.tunda > 0) ? Math.sin(t * 45) * 2 : 0;

  ctx.save();
  ctx.translate(p.x + gx, p.y);
  ctx.fillStyle = 'rgba(0,0,0,.18)';
  ctx.beginPath(); ctx.ellipse(0, 3, 34 * s, 8, 0, 0, 7); ctx.fill();
  ctx.scale(p.arah > 0 ? -s : s, s);
  ctx.translate(0, -lompat);
  ctx.lineCap = 'round';

  // bagian rambut/kerudung di belakang kepala
  if (p.gaya === 'panjang') { ctx.fillStyle = p.rambut; kotak(ctx, -22, -172, 50, 64, 18); ctx.fill(); }
  if (p.gaya === 'hijab') { ctx.fillStyle = p.aksen; kotak(ctx, -31, -184, 62, 88, 26); ctx.fill(); }
  if (p.gaya === 'kuncir') {
    ctx.fillStyle = p.rambut;
    ctx.beginPath(); ctx.ellipse(29, -150 + ayun * 2, 9, 20, -0.4, 0, 7); ctx.fill();
  }

  // kaki
  for (const k of [-1, 1]) {
    ctx.save();
    ctx.translate(k * 10, -58);
    ctx.rotate(k * ayun * 0.45);
    ctx.fillStyle = p.celana;
    kotak(ctx, -8, 0, 16, 52, 6); ctx.fill();
    ctx.fillStyle = p.sepatu;
    kotak(ctx, -15, 46, 25, 12, 5); ctx.fill();
    ctx.restore();
  }

  // lengan belakang
  const kibas = Math.sin(t * 22) * 0.25;
  lengan(ctx, w / 2 - 5, marah ? -2.5 - kibas : -ayun * 0.5, p);

  // badan
  ctx.fillStyle = p.baju;
  kotak(ctx, -w / 2, -132, w, 82, 16); ctx.fill();
  ctx.fillStyle = p.aksen;
  if (p.motif === 1) { ctx.fillRect(-w / 2, -110, w, 8); ctx.fillRect(-w / 2, -92, w, 8); }
  if (p.motif === 2) { ctx.fillRect(-1.5, -126, 3, 70); for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(-6, -112 + i * 18, 2.5, 0, 7); ctx.fill(); } }
  if (p.motif === 3) { ctx.beginPath(); ctx.arc(-w / 5, -102, 8, 0, 7); ctx.fill(); }
  if (p.rok) {
    ctx.fillStyle = p.aksen === '#ffffff' ? '#c77dff' : p.aksen;
    ctx.beginPath();
    ctx.moveTo(-w / 2, -66); ctx.lineTo(w / 2, -66); ctx.lineTo(w / 2 + 7, -22); ctx.lineTo(-w / 2 - 7, -22);
    ctx.closePath(); ctx.fill();
  }

  // lengan depan (memegang minuman bila sudah dilayani)
  const xl = -w / 2 + 5;
  if (senang && p.memegang >= 0) {
    lengan(ctx, xl, 1.15, p);
    gambarMinuman(ctx, p.memegang, xl - 42, -122 + 34, 0.62, t);
  } else {
    lengan(ctx, xl, marah ? 2.5 + kibas : ayun * 0.5, p);
  }

  // kepala
  ctx.fillStyle = p.kulit;
  ctx.fillRect(-7, -140, 14, 14);
  ctx.beginPath(); ctx.arc(0, -156, 25, 0, 7); ctx.fill();
  if (marah) {
    ctx.fillStyle = 'rgba(230,57,70,.4)';
    ctx.beginPath(); ctx.arc(0, -156, 25, 0, 7); ctx.fill();
  }
  if (senang) {
    ctx.fillStyle = 'rgba(255,120,120,.45)';
    ctx.beginPath(); ctx.arc(-17, -148, 5, 0, 7); ctx.arc(7, -148, 5, 0, 7); ctx.fill();
  }

  // wajah
  ctx.strokeStyle = '#2a1f2d';
  ctx.fillStyle = '#2a1f2d';
  ctx.lineWidth = 2.5;
  for (const ex of [-13, 3]) {
    if (senang) {
      ctx.beginPath(); ctx.arc(ex, -157, 4, Math.PI, 0); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.arc(ex, -158, 3, 0, 7); ctx.fill();
    }
    if (marah || gelisah) {
      const d = ex < 0 ? 1 : -1;
      ctx.beginPath(); ctx.moveTo(ex - 6 * d, -169); ctx.lineTo(ex + 5 * d, -164); ctx.stroke();
    }
  }
  ctx.beginPath();
  if (senang) ctx.arc(-5, -149, 8, Math.PI * 0.12, Math.PI * 0.88);
  else if (marah || gelisah) ctx.arc(-5, -136, 7, Math.PI * 1.2, Math.PI * 1.8);
  else if (p.sabar > 0.5) ctx.arc(-5, -147, 5, Math.PI * 0.15, Math.PI * 0.85);
  else { ctx.moveTo(-10, -143); ctx.lineTo(0, -143); }
  ctx.stroke();
  if (p.kacamata) {
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(-13, -158, 7, 0, 7); ctx.moveTo(10, -158); ctx.arc(3, -158, 7, 0, 7);
    ctx.moveTo(-6, -158); ctx.lineTo(-4, -158); ctx.moveTo(10, -158); ctx.lineTo(24, -160);
    ctx.stroke();
  }
  if (gelisah) {
    ctx.fillStyle = '#6ec6ff';
    const jy = -170 + ((t * 30) % 14);
    ctx.beginPath(); ctx.moveTo(19, jy - 7); ctx.quadraticCurveTo(25, jy + 3, 19, jy + 4); ctx.quadraticCurveTo(13, jy + 3, 19, jy - 7); ctx.fill();
  }

  // rambut / penutup kepala
  const tudung = (warna) => {
    ctx.fillStyle = warna;
    ctx.beginPath(); ctx.arc(1, -159, 26.5, Math.PI * 0.98, Math.PI * 2.12); ctx.closePath(); ctx.fill();
  };
  if (p.gaya === 'hijab') {
    ctx.fillStyle = p.aksen;
    ctx.beginPath();
    ctx.arc(0, -157, 29, 0, Math.PI * 2);
    ctx.ellipse(-4, -153, 17, 19, 0, 0, Math.PI * 2);
    ctx.fill('evenodd');
  } else if (p.gaya === 'topi') {
    tudung(p.aksen);
    kotak(ctx, -44, -166, 32, 8, 4); ctx.fill();
    ctx.fillStyle = p.rambut;
    ctx.fillRect(14, -160, 12, 10);
  } else {
    tudung(p.rambut);
    if (p.gaya === 'cepol') { ctx.beginPath(); ctx.arc(10, -188, 11, 0, 7); ctx.fill(); }
    if (p.gaya === 'peci') { ctx.fillStyle = '#16161d'; kotak(ctx, -19, -192, 38, 18, 4); ctx.fill(); }
  }

  // tanda marah
  if (marah) {
    ctx.strokeStyle = '#e63946';
    ctx.lineWidth = 4;
    const r = 9 + Math.sin(t * 18) * 2;
    ctx.save();
    ctx.translate(26, -192);
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.beginPath(); ctx.moveTo(3, r); ctx.quadraticCurveTo(3, 3, r, 3); ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
}

// Gelembung pesanan + bar kesabaran di atas kepala pembeli.
export function gambarGelembung(ctx, p, depan, t) {
  const atasKepala = p.y - 196 * p.tinggi;
  const bw = depan ? 96 : 60;
  const bh = depan ? 114 : 76;
  const bx = p.x - bw / 2;
  const by = atasKepala - 14 - bh + (depan ? Math.sin(t * 4) * 2 : 0);
  const genting = p.sabar < 0.25;

  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,.15)';
  kotak(ctx, bx + 3, by + 4, bw, bh, 14); ctx.fill();
  ctx.fillStyle = genting && Math.sin(t * 16) > 0 ? '#ffe1e1' : '#ffffff';
  ctx.strokeStyle = depan ? '#3a2e39' : 'rgba(58,46,57,.55)';
  ctx.lineWidth = depan ? 3 : 2;
  kotak(ctx, bx, by, bw, bh, 14); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(p.x - 9, by + bh - 1.5); ctx.lineTo(p.x, by + bh + 12); ctx.lineTo(p.x + 9, by + bh - 1.5); ctx.fill();
  ctx.beginPath(); ctx.moveTo(p.x - 9, by + bh); ctx.lineTo(p.x, by + bh + 12); ctx.lineTo(p.x + 9, by + bh); ctx.stroke();

  gambarMinuman(ctx, p.pesanan, p.x - 2, by + (depan ? 74 : 51), depan ? 1 : 0.68, t);
  if (depan) tulis(ctx, MINUMAN[p.pesanan].nama, p.x, by + 87, 14, '#3a2e39');

  // bar kesabaran
  const lw = bw - 16;
  const ly = by + bh - 15;
  ctx.fillStyle = '#d8d2d8';
  kotak(ctx, bx + 8, ly, lw, 8, 4); ctx.fill();
  const v = Math.max(0, Math.min(1, p.sabar));
  ctx.fillStyle = v > 0.5 ? '#3fa34d' : v > 0.25 ? '#f2b705' : '#e63946';
  if (v > 0.02) { kotak(ctx, bx + 8, ly, Math.max(8, lw * v), 8, 4); ctx.fill(); }

  // nomor tombol
  ctx.fillStyle = '#3a2e39';
  ctx.beginPath(); ctx.arc(bx + bw - 5, by + 5, depan ? 13 : 10, 0, 7); ctx.fill();
  tulis(ctx, String(p.pesanan + 1), bx + bw - 5, by + 6, depan ? 16 : 12, '#fff');
  ctx.restore();
}
