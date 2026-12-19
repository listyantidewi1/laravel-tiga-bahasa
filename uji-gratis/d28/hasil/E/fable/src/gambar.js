// Semua gambar dibuat dengan canvas 2D: latar jalan, warung, minuman, HUD, dan layar judul/tamat.
export const W = 1280;
export const H = 720;
export const MINUMAN = [
  { nama: 'Es Teh', warna: '#b5611f', sedotan: '#e63946' },
  { nama: 'Es Jeruk', warna: '#ff9a1f', sedotan: '#2a9d8f' },
  { nama: 'Kopi Susu', warna: '#7a4a2a', sedotan: '' },
];
const FON = '"Trebuchet MS", "Segoe UI", Verdana, sans-serif';
const GELAP = '#3a2e39';

export function kotak(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function tulis(ctx, isi, x, y, ukuran, warna, o = {}) {
  ctx.font = `${o.gaya || 'bold'} ${ukuran}px ${FON}`;
  ctx.textAlign = o.rata || 'center';
  ctx.textBaseline = 'middle';
  if (o.garis) {
    ctx.lineJoin = 'round';
    ctx.lineWidth = o.tebalGaris || 5;
    ctx.strokeStyle = o.garis;
    ctx.strokeText(isi, x, y);
  }
  ctx.fillStyle = warna;
  ctx.fillText(isi, x, y);
}

// Gelas minuman; titik (x, y) adalah tengah dasar gelas. Es mengapung di es teh/es jeruk, uap di kopi susu.
export function gambarMinuman(ctx, j, x, y, s = 1, t = 0) {
  const m = MINUMAN[j];
  const a = 17, b = 12, h = 46;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.lineCap = 'round';
  const gelas = () => { ctx.beginPath(); ctx.moveTo(-a, -h); ctx.lineTo(a, -h); ctx.lineTo(b, 0); ctx.lineTo(-b, 0); ctx.closePath(); };
  if (j === 2) {
    ctx.strokeStyle = 'rgba(90,74,66,.85)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(a - 2, -h * 0.52, 10, -Math.PI * 0.45, Math.PI * 0.5); ctx.stroke();
  }
  if (m.sedotan) {
    ctx.strokeStyle = m.sedotan; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(2, -8); ctx.lineTo(11, -h - 13); ctx.stroke();
  }
  ctx.save();
  gelas(); ctx.clip();
  ctx.fillStyle = 'rgba(225,240,248,.8)';
  ctx.fillRect(-20, -h, 40, h);
  const atas = -h * 0.84;
  if (j === 2) {
    const g = ctx.createLinearGradient(0, atas, 0, 0);
    g.addColorStop(0, '#5f371d'); g.addColorStop(0.5, '#a9734a'); g.addColorStop(1, '#f1dfc4');
    ctx.fillStyle = g;
  } else ctx.fillStyle = m.warna;
  ctx.fillRect(-20, atas, 40, -atas);
  if (j === 2) { ctx.fillStyle = '#f7ead7'; ctx.fillRect(-20, atas - 3, 40, 6); }
  else {
    ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = 1;
    [[-6, -31, 0.3], [6, -23, -0.4], [-3, -13, 0.8]].forEach(([ex, ey, r], i) => {
      ctx.save();
      ctx.translate(ex, ey + Math.sin(t * 2.5 + i * 2) * 1.5);
      ctx.rotate(r + Math.sin(t * 1.3 + i) * 0.2);
      ctx.fillRect(-5, -5, 10, 10); ctx.strokeRect(-5, -5, 10, 10);
      ctx.restore();
    });
  }
  ctx.fillStyle = 'rgba(255,255,255,.3)';
  ctx.fillRect(-a + 4, -h, 4, h);
  ctx.restore();
  gelas(); ctx.strokeStyle = 'rgba(70,56,60,.8)'; ctx.lineWidth = 2; ctx.lineJoin = 'round'; ctx.stroke();
  if (j === 1) {
    ctx.fillStyle = '#ffd166'; ctx.strokeStyle = '#f77f00'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(-a + 1, -h - 1, 8, 0, 7); ctx.fill(); ctx.stroke();
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(-a - 5, -h - 1); ctx.lineTo(-a + 7, -h - 1); ctx.moveTo(-a + 1, -h - 7); ctx.lineTo(-a + 1, -h + 5); ctx.stroke();
  }
  if (j === 0) {
    ctx.fillStyle = '#3fa34d';
    ctx.beginPath(); ctx.ellipse(-8, -h - 3, 8, 4, -0.5, 0, 7); ctx.fill();
  }
  if (j === 2) {
    ctx.strokeStyle = 'rgba(150,140,155,.9)'; ctx.lineWidth = 2.5;
    for (let i = 0; i < 3; i++) {
      const f = (t * 0.7 + i / 3) % 1;
      const ux = -9 + i * 9, uy = -h - 5 - f * 20;
      ctx.globalAlpha = (1 - f) * 0.9;
      ctx.beginPath(); ctx.moveTo(ux, uy); ctx.quadraticCurveTo(ux + 6 * Math.sin(t * 3 + i), uy - 6, ux, uy - 12); ctx.stroke();
    }
  }
  ctx.restore();
}

// ---------- latar jalan ----------
function prng(benih) {
  let s = benih;
  return () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
}
function deretGedung(benih, hMin, hMaks, warna) {
  const r = prng(benih);
  const hasil = [];
  for (let x = -30; x < W + 40;) {
    const w = 70 + r() * 90;
    hasil.push({ x, w, h: hMin + r() * (hMaks - hMin), warna: warna[Math.floor(r() * warna.length)], atap: r() < 0.45 });
    x += w + r() * 10;
  }
  return hasil;
}
const GEDUNG_JAUH = deretGedung(11, 120, 210, ['#b9d3e3', '#c7dcea', '#aecadb']);
const GEDUNG = deretGedung(5, 60, 140, ['#f2d0a9', '#e8b4a0', '#c9d6c1', '#b8cfe0', '#e9d8a6', '#d7bde2', '#f4c7ab']);
const AWAN = [[100, 90, 1, 9], [420, 150, 0.7, 6], [760, 80, 1.2, 12], [1050, 170, 0.8, 7], [1300, 110, 0.9, 10]];

function gambarKendaraan(ctx, k) {
  ctx.save();
  ctx.translate(k.x, k.y);
  ctx.scale((k.v > 0 ? 1 : -1) * k.skala, k.skala);
  const roda = (x) => {
    ctx.fillStyle = '#1e1e24'; ctx.beginPath(); ctx.arc(x, -11, 11, 0, 7); ctx.fill();
    ctx.fillStyle = '#9aa0a6'; ctx.beginPath(); ctx.arc(x, -11, 4.5, 0, 7); ctx.fill();
  };
  if (k.jenis === 'motor') {
    roda(-24); roda(24);
    ctx.fillStyle = k.warna; kotak(ctx, -26, -34, 46, 16, 7); ctx.fill();
    ctx.fillRect(16, -44, 5, 24);
    ctx.fillStyle = '#2b3a55'; kotak(ctx, -12, -64, 20, 34, 8); ctx.fill();
    ctx.fillStyle = '#d9a273'; ctx.beginPath(); ctx.arc(0, -74, 10, 0, 7); ctx.fill();
    ctx.fillStyle = k.warna; ctx.beginPath(); ctx.arc(0, -76, 11, Math.PI, 0); ctx.fill();
  } else {
    const angkot = k.jenis === 'angkot';
    ctx.fillStyle = k.warna;
    kotak(ctx, -62, angkot ? -66 : -40, 124, angkot ? 54 : 28, 9); ctx.fill();
    if (!angkot) { kotak(ctx, -36, -62, 68, 28, 10); ctx.fill(); }
    ctx.fillStyle = '#cfe8f5';
    if (angkot) { for (let i = 0; i < 3; i++) { kotak(ctx, -52 + i * 36, -58, 28, 20, 4); ctx.fill(); } }
    else { kotak(ctx, -28, -56, 24, 16, 4); ctx.fill(); kotak(ctx, 2, -56, 24, 16, 4); ctx.fill(); }
    ctx.fillStyle = '#ffe066'; ctx.fillRect(56, -34, 6, 8);
    roda(-36); roda(36);
  }
  ctx.restore();
}

export function gambarLatar(ctx, t, kendaraan) {
  const g = ctx.createLinearGradient(0, 0, 0, 400);
  g.addColorStop(0, '#7cc6ee'); g.addColorStop(0.7, '#cdeaf3'); g.addColorStop(1, '#ffe9c4');
  ctx.fillStyle = g;
  ctx.fillRect(-40, -40, W + 80, 450);
  ctx.fillStyle = 'rgba(255,236,170,.35)'; ctx.beginPath(); ctx.arc(1060, 120, 78, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff3b0'; ctx.beginPath(); ctx.arc(1060, 120, 50, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.9)';
  for (const [x0, y, s, v] of AWAN) {
    const x = ((x0 + t * v) % (W + 300)) - 150;
    ctx.beginPath();
    ctx.arc(x, y, 26 * s, 0, 7); ctx.arc(x + 30 * s, y - 12 * s, 32 * s, 0, 7); ctx.arc(x + 66 * s, y, 26 * s, 0, 7);
    ctx.rect(x, y, 66 * s, 26 * s);
    ctx.fill();
  }
  for (const b of GEDUNG_JAUH) { ctx.fillStyle = b.warna; ctx.fillRect(b.x, 400 - b.h, b.w, b.h); }
  for (const b of GEDUNG) {
    const y = 400 - b.h;
    ctx.fillStyle = b.warna; ctx.fillRect(b.x, y, b.w, b.h);
    ctx.fillStyle = 'rgba(0,0,0,.08)'; ctx.fillRect(b.x + b.w - 8, y, 8, b.h);
    if (b.atap) {
      ctx.fillStyle = '#b5532f';
      ctx.beginPath(); ctx.moveTo(b.x - 8, y); ctx.lineTo(b.x + b.w / 2, y - 34); ctx.lineTo(b.x + b.w + 8, y); ctx.fill();
    } else { ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(b.x - 3, y, b.w + 6, 6); }
    ctx.fillStyle = 'rgba(60,80,110,.55)';
    for (let wy = y + 16; wy < 370; wy += 34) for (let wx = b.x + 12; wx < b.x + b.w - 26; wx += 30) ctx.fillRect(wx, wy, 16, 18);
  }
  for (const x of [30, 500, 700, 930, 1215]) {
    ctx.fillStyle = '#6b4226'; ctx.fillRect(x - 5, 340, 10, 62);
    ctx.fillStyle = '#3f8f4a'; ctx.beginPath(); ctx.arc(x, 318, 34, 0, 7); ctx.arc(x - 24, 338, 24, 0, 7); ctx.arc(x + 24, 338, 24, 0, 7); ctx.fill();
    ctx.fillStyle = '#58ad5f'; ctx.beginPath(); ctx.arc(x - 8, 308, 18, 0, 7); ctx.fill();
  }
  // jalan aspal
  ctx.fillStyle = '#5d6169'; ctx.fillRect(-40, 400, W + 80, 94);
  ctx.fillStyle = '#787d86'; ctx.fillRect(-40, 400, W + 80, 5);
  ctx.fillStyle = 'rgba(255,255,255,.8)';
  for (let x = -20; x < W + 40; x += 96) ctx.fillRect(x, 452, 50, 5);
  for (const k of kendaraan) gambarKendaraan(ctx, k);
  // kerb hitam-putih dan trotoar
  for (let x = -40, i = 0; x < W + 40; x += 44, i++) { ctx.fillStyle = i % 2 ? '#2b2b2b' : '#f2f2f2'; ctx.fillRect(x, 492, 44, 12); }
  ctx.fillStyle = '#dccfb4'; ctx.fillRect(-40, 504, W + 80, H - 464);
  ctx.strokeStyle = 'rgba(0,0,0,.09)'; ctx.lineWidth = 2;
  ctx.beginPath();
  for (const y of [545, 600, 665]) { ctx.moveTo(-40, y); ctx.lineTo(W + 40, y); }
  for (let x = -200; x < W + 200; x += 90) { ctx.moveTo(x, 504); ctx.lineTo(x + (x - 640) * 0.3, H + 40); }
  ctx.stroke();
}

// ---------- warung ----------
function gambarPenjual(ctx, t, G) {
  const x = 338, y = 482 + Math.sin(t * 3) * 1.5;
  const kaget = G.tSalah < 0.7, senang = G.tSukses < 0.6;
  ctx.fillStyle = '#fdfdfd'; kotak(ctx, x - 33, y - 94, 66, 104, 18); ctx.fill();
  ctx.fillStyle = '#e76f51'; kotak(ctx, x - 22, y - 66, 44, 76, 6); ctx.fill();
  ctx.fillRect(x - 20, y - 94, 6, 30); ctx.fillRect(x + 14, y - 94, 6, 30);
  ctx.fillStyle = '#d9a273';
  ctx.fillRect(x - 7, y - 106, 14, 14);
  ctx.beginPath(); ctx.arc(x, y - 124, 27, 0, 7); ctx.fill();
  // lengan kanan terulur ke gelas bila ada minuman siap
  ctx.strokeStyle = '#d9a273'; ctx.lineWidth = 12; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + 30, y - 78);
  if (G.minuman >= 0) ctx.lineTo(x + 44, y - 30); else ctx.lineTo(x + 36, y - 40);
  ctx.moveTo(x - 30, y - 78); ctx.lineTo(x - 36, y - 40);
  ctx.stroke();
  // wajah menghadap kanan
  ctx.fillStyle = GELAP; ctx.strokeStyle = GELAP; ctx.lineWidth = 2.5;
  for (const ex of [-3, 13]) {
    ctx.beginPath();
    if (senang) { ctx.arc(x + ex, y - 126, 4, Math.PI, 0); ctx.stroke(); }
    else { ctx.arc(x + ex, y - 127, kaget ? 4.5 : 3, 0, 7); ctx.fill(); }
  }
  ctx.beginPath();
  if (kaget) { ctx.ellipse(x + 5, y - 110, 5, 7, 0, 0, 7); ctx.fill(); }
  else { ctx.arc(x + 5, y - 117, senang ? 9 : 6, Math.PI * 0.12, Math.PI * 0.88); ctx.stroke(); }
  // caping
  ctx.fillStyle = '#e9c46a';
  ctx.beginPath(); ctx.moveTo(x - 46, y - 140); ctx.lineTo(x, y - 180); ctx.lineTo(x + 46, y - 140); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#b68a2e'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x - 22, y - 140); ctx.lineTo(x, y - 180); ctx.lineTo(x + 22, y - 140); ctx.moveTo(x - 46, y - 140); ctx.lineTo(x + 46, y - 140); ctx.stroke();
}

export function gambarWarung(ctx, t, G) {
  // roda dan badan gerobak
  for (const x of [150, 380]) {
    ctx.fillStyle = '#26262c'; ctx.beginPath(); ctx.arc(x, 622, 30, 0, 7); ctx.fill();
    ctx.fillStyle = '#b9b4a8'; ctx.beginPath(); ctx.arc(x, 622, 20, 0, 7); ctx.fill();
    ctx.fillStyle = '#6b4226'; ctx.beginPath(); ctx.arc(x, 622, 6, 0, 7); ctx.fill();
  }
  ctx.strokeStyle = '#6b4226'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(92, 520); ctx.lineTo(46, 498); ctx.stroke();
  // tiang
  ctx.fillStyle = '#7a4a2a'; ctx.fillRect(98, 286, 9, 200); ctx.fillRect(424, 286, 9, 200);
  // papan menu
  ctx.fillStyle = '#7a4a2a'; kotak(ctx, 110, 296, 158, 132, 6); ctx.fill();
  ctx.fillStyle = '#24463b'; ctx.fillRect(116, 302, 146, 120);
  tulis(ctx, 'MENU', 189, 316, 15, '#ffe9a8');
  MINUMAN.forEach((m, i) => {
    const y = 344 + i * 30;
    if (G.minuman === i) { ctx.fillStyle = 'rgba(255,224,102,.25)'; ctx.fillRect(118, y - 14, 142, 28); }
    ctx.fillStyle = '#f5f1e6'; kotak(ctx, 122, y - 11, 22, 22, 5); ctx.fill();
    tulis(ctx, String(i + 1), 133, y + 1, 15, '#24463b');
    gambarMinuman(ctx, i, 162, y + 12, 0.45, t);
    tulis(ctx, m.nama, 180, y + 1, 15, '#f5f1e6', { rata: 'left' });
  });
  gambarPenjual(ctx, t, G);
  // badan gerobak + meja
  ctx.fillStyle = '#1f7f74'; kotak(ctx, 88, 490, 354, 122, 8); ctx.fill();
  ctx.fillStyle = '#2a9d8f'; kotak(ctx, 98, 506, 334, 92, 6); ctx.fill();
  ctx.fillStyle = '#fff3d6'; ctx.fillRect(98, 572, 334, 6);
  tulis(ctx, 'ES TEH NGEBUT', 265, 536, 28, '#fff3d6', { garis: '#17675e', tebalGaris: 5 });
  tulis(ctx, 'segar  •  cepat  •  murah', 265, 560, 13, '#d5f3ee');
  ctx.fillStyle = '#9b6a3f'; kotak(ctx, 78, 478, 374, 16, 5); ctx.fill();
  ctx.fillStyle = '#b98555'; ctx.fillRect(82, 480, 366, 4);
  // toples minuman
  MINUMAN.forEach((m, i) => {
    const x = 135 + i * 50;
    const y = G.minuman === i && G.tBuat < 0.25 ? -Math.sin((G.tBuat / 0.25) * Math.PI) * 9 : 0;
    ctx.fillStyle = 'rgba(235,245,250,.85)'; kotak(ctx, x - 18, 434 + y, 36, 44, 7); ctx.fill();
    ctx.fillStyle = i === 2 ? '#a9734a' : m.warna; kotak(ctx, x - 15, 445 + y, 30, 30, 5); ctx.fill();
    ctx.fillStyle = '#c0392b'; kotak(ctx, x - 20, 428 + y, 40, 9, 4); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, 461 + y, 9, 0, 7); ctx.fill();
    tulis(ctx, String(i + 1), x, 462 + y, 13, GELAP);
  });
  // minuman yang siap diserahkan
  ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.beginPath(); ctx.ellipse(395, 480, 24, 5, 0, 0, 7); ctx.fill();
  if (G.minuman >= 0) {
    const k = Math.min(1, G.tBuat / 0.18);
    ctx.fillStyle = `rgba(255,236,150,${0.35 + Math.sin(t * 8) * 0.12})`;
    ctx.beginPath(); ctx.arc(395, 452, 38, 0, 7); ctx.fill();
    gambarMinuman(ctx, G.minuman, 395, 479, 1.15 * (0.6 + 0.4 * k + Math.sin(k * Math.PI) * 0.25), t);
  }
  // tenda bergaris
  ctx.fillStyle = '#9b2226'; ctx.fillRect(56, 226, 418, 12);
  for (let i = 0; i < 14; i++) {
    const x = 62 + i * 29;
    ctx.fillStyle = i % 2 ? '#fff3d6' : '#e63946';
    ctx.beginPath(); ctx.moveTo(x, 236); ctx.lineTo(x + 29, 236); ctx.lineTo(x + 29, 280); ctx.arc(x + 14.5, 280, 14.5, 0, Math.PI); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#fff3d6'; ctx.strokeStyle = '#9b2226'; ctx.lineWidth = 4;
  kotak(ctx, 160, 180, 210, 46, 10); ctx.fill(); ctx.stroke();
  tulis(ctx, 'WARUNG ES TEH', 265, 204, 22, '#c1272d');
}

// ---------- HUD ----------
function hati(ctx, x, y, s) {
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.9);
  ctx.bezierCurveTo(x - s * 1.5, y - s * 0.1, x - s * 0.6, y - s * 1.2, x, y - s * 0.35);
  ctx.bezierCurveTo(x + s * 0.6, y - s * 1.2, x + s * 1.5, y - s * 0.1, x, y + s * 0.9);
  ctx.closePath();
}

function tombolKecil(ctx, label, x, y, nyala) {
  ctx.font = `bold 16px ${FON}`;
  const w = Math.max(30, ctx.measureText(label).width + 16);
  ctx.fillStyle = nyala ? '#ffe066' : '#f5f1e6';
  kotak(ctx, x, y - 14, w, 28, 6); ctx.fill();
  tulis(ctx, label, x + w / 2, y + 1, 16, GELAP);
  return w;
}

export function gambarHUD(ctx, G, t) {
  ctx.fillStyle = 'rgba(34,26,40,.78)';
  ctx.fillRect(0, 0, W, 58);
  tulis(ctx, 'SKOR', 24, 17, 13, '#ffd98a', { rata: 'left' });
  tulis(ctx, String(G.skor), 24, 39, 28, '#fff', { rata: 'left' });
  tulis(ctx, `LEVEL ${G.level}`, W / 2, 20, 22, '#fff');
  for (let i = 0; i < G.PER_LEVEL; i++) {
    ctx.fillStyle = i < G.terlayani % G.PER_LEVEL ? '#ffb347' : 'rgba(255,255,255,.25)';
    ctx.beginPath(); ctx.arc(W / 2 - 40 + i * 20, 44, 6, 0, 7); ctx.fill();
  }
  for (let i = 0; i < 3; i++) {
    const hidup = i < G.nyawa;
    const s = hidup ? 13 + (G.nyawa === 1 ? Math.sin(t * 9) * 1.5 : 0) : 12;
    hati(ctx, 960 + i * 40, 30, s);
    ctx.fillStyle = hidup ? '#ff4d6d' : 'rgba(255,255,255,.18)'; ctx.fill();
  }
  tulis(ctx, `REKOR ${Math.max(G.rekor, G.skor)}`, W - 24, 30, 18, '#ffd98a', { rata: 'right' });
  if (G.bisu) tulis(ctx, 'suara mati (M)', 150, 30, 14, '#bbb', { rata: 'left' });

  // petunjuk tombol di bawah
  ctx.fillStyle = 'rgba(34,26,40,.72)';
  ctx.fillRect(0, H - 40, W, 40);
  const y = H - 20;
  MINUMAN.forEach((m, i) => {
    const x = 170 + i * 240;
    const w = tombolKecil(ctx, String(i + 1), x, y, G.minuman === i);
    gambarMinuman(ctx, i, x + w + 22, y + 14, 0.55, t);
    tulis(ctx, m.nama, x + w + 42, y + 1, 17, '#fff', { rata: 'left' });
  });
  const w = tombolKecil(ctx, 'SPASI', 900, y, false);
  tulis(ctx, 'Serahkan ke pembeli depan', 900 + w + 10, y + 1, 17, '#fff', { rata: 'left' });

  if (G.tPesan < 1.6) {
    ctx.globalAlpha = Math.min(1, (1.6 - G.tPesan) * 3);
    tulis(ctx, G.pesan, W / 2, 92, 22, '#fff', { garis: GELAP, tebalGaris: 6 });
    ctx.globalAlpha = 1;
  }
}

export function gambarSpanduk(ctx, G) {
  if (G.tLevel > 2.2) return;
  const k = Math.min(1, G.tLevel / 0.25);
  ctx.save();
  ctx.globalAlpha = Math.min(1, (2.2 - G.tLevel) * 2.5);
  ctx.translate(W / 2, 170);
  ctx.scale(0.5 + k * 0.5, 0.5 + k * 0.5);
  tulis(ctx, `LEVEL ${G.level}!`, 0, 0, 84, '#ffe066', { garis: GELAP, tebalGaris: 14 });
  tulis(ctx, 'Pembeli makin ramai dan makin tidak sabar!', 0, 62, 24, '#fff', { garis: GELAP, tebalGaris: 6 });
  ctx.restore();
}

// ---------- layar judul & tamat ----------
export function gambarJudul(ctx, G, t) {
  ctx.fillStyle = 'rgba(28,18,40,.62)';
  ctx.fillRect(0, 0, W, H);
  ctx.save();
  ctx.translate(W / 2, 150);
  ctx.rotate(-0.035);
  tulis(ctx, 'Es Teh', -10, -30 + Math.sin(t * 2) * 4, 124, '#ffb347', { garis: '#5a2a0a', tebalGaris: 16 });
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i < 3; i++) { const x = -330 - ((t * 120 + i * 30) % 60); ctx.moveTo(x, 60 + i * 22); ctx.lineTo(x + 70 - i * 14, 60 + i * 22); }
  ctx.stroke();
  tulis(ctx, 'NGEBUT!', 20, 84, 104, '#ff5a4d', { gaya: 'italic 900', garis: '#fff', tebalGaris: 14 });
  ctx.restore();

  ctx.fillStyle = 'rgba(255,246,224,.95)';
  kotak(ctx, 290, 300, 700, 250, 22); ctx.fill();
  MINUMAN.forEach((m, i) => {
    const x = 430 + i * 210;
    gambarMinuman(ctx, i, x, 420 + Math.sin(t * 3 + i * 1.3) * 5, 1.8, t);
    const w = 30;
    ctx.fillStyle = GELAP; kotak(ctx, x - 62, 441, w, 28, 6); ctx.fill();
    tulis(ctx, String(i + 1), x - 47, 456, 17, '#fff');
    tulis(ctx, m.nama, x - 24, 456, 20, GELAP, { rata: 'left' });
  });
  tulis(ctx, 'Tekan 1, 2, atau 3 untuk membuat minuman, lalu SPASI untuk menyerahkannya', W / 2, 496, 17, GELAP);
  tulis(ctx, 'ke pembeli paling depan. Pembeli yang marah mengurangi nyawa — kamu punya 3!', W / 2, 520, 17, GELAP);

  ctx.globalAlpha = 0.72 + Math.sin(t * 5) * 0.28;
  tulis(ctx, 'Tekan ENTER untuk mulai', W / 2, 606, 40, '#fff', { garis: '#e63946', tebalGaris: 10 });
  ctx.globalAlpha = 1;
  tulis(ctx, `Skor tertinggi: ${G.rekor}     •     M: suara hidup/mati`, W / 2, 668, 18, '#ffe9a8');
}

export function gambarTamat(ctx, G, t) {
  const k = Math.min(1, G.tMode / 0.4);
  ctx.fillStyle = `rgba(28,18,40,${0.66 * k})`;
  ctx.fillRect(0, 0, W, H);
  ctx.save();
  ctx.translate(W / 2, H / 2 + (1 - k) * 60);
  ctx.globalAlpha = k;
  ctx.fillStyle = '#fff6e0'; ctx.strokeStyle = GELAP; ctx.lineWidth = 6;
  kotak(ctx, -290, -220, 580, 440, 26); ctx.fill(); ctx.stroke();
  tulis(ctx, 'WARUNG TUTUP!', 0, -160, 52, '#e63946');
  tulis(ctx, 'Nyawa habis — pembeli pulang kecewa', 0, -116, 18, '#7a6a72');
  tulis(ctx, 'SKOR', 0, -70, 20, '#7a6a72');
  tulis(ctx, String(G.skor), 0, -18, 78, GELAP);
  tulis(ctx, `Skor tertinggi: ${G.rekor}`, 0, 48, 28, '#1f7f74');
  if (G.rekorBaru) tulis(ctx, '★ REKOR BARU! ★', 0, 86, 22 + Math.sin(t * 6) * 2, '#f2a100');
  tulis(ctx, `${G.terlayani} pembeli terlayani   •   Level ${G.level}`, 0, 122, 18, '#7a6a72');
  ctx.globalAlpha = k * (0.72 + Math.sin(t * 5) * 0.28);
  tulis(ctx, 'Tekan ENTER untuk main lagi', 0, 176, 30, '#e63946');
  ctx.restore();
}
