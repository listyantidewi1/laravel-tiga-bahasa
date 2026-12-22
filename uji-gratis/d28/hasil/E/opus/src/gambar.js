// Semua gambar dibuat dengan kode canvas 2D.
export const W = 1280;
export const H = 720;
export const FONT = '"Trebuchet MS", "Segoe UI", Verdana, sans-serif';

export const MINUMAN = [
  { nama: 'Es Teh', warna: '#a8571c', terang: '#d98a3d', es: true, harga: '5rb' },
  { nama: 'Es Jeruk', warna: '#ff9417', terang: '#ffc24f', es: true, harga: '6rb' },
  { nama: 'Kopi Susu', warna: '#6b4226', terang: '#d8b48c', es: false, harga: '7rb' },
];

export function kotak(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function teks(ctx, str, x, y, ukuran, warna, opsi = {}) {
  ctx.font = `${opsi.tebal ?? 700} ${ukuran}px ${FONT}`;
  ctx.textAlign = opsi.rata ?? 'center';
  ctx.textBaseline = 'middle';
  if (opsi.garis) {
    ctx.lineJoin = 'round';
    ctx.lineWidth = opsi.tebalGaris ?? Math.max(3, ukuran / 7);
    ctx.strokeStyle = opsi.garis;
    ctx.strokeText(str, x, y);
  }
  ctx.fillStyle = warna;
  ctx.fillText(str, x, y);
}

// ---------- Latar (dibuat sekali lalu disimpan) ----------
let latarCache = null;

function acakBenih(benih) {
  let s = benih;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function buatLatar() {
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d');
  const r = acakBenih(42);

  const langit = g.createLinearGradient(0, 0, 0, 470);
  langit.addColorStop(0, '#5fb8e8');
  langit.addColorStop(0.6, '#a9dcf2');
  langit.addColorStop(1, '#ffe6b0');
  g.fillStyle = langit;
  g.fillRect(0, 0, W, 470);

  // matahari
  const sinar = g.createRadialGradient(170, 110, 10, 170, 110, 120);
  sinar.addColorStop(0, 'rgba(255,250,210,1)');
  sinar.addColorStop(0.35, 'rgba(255,236,150,0.8)');
  sinar.addColorStop(1, 'rgba(255,236,150,0)');
  g.fillStyle = sinar;
  g.fillRect(40, -20, 260, 260);

  // gedung jauh
  let x = -20;
  while (x < W) {
    const w = 70 + r() * 90;
    const h = 120 + r() * 170;
    const warna = ['#9fb3c8', '#b3c2d1', '#8fa7bd', '#c4cfda'][Math.floor(r() * 4)];
    g.fillStyle = warna;
    g.fillRect(x, 470 - h - 60, w, h + 60);
    g.fillStyle = 'rgba(255,255,255,0.35)';
    for (let wy = 470 - h - 45; wy < 400; wy += 22) {
      for (let wx = x + 8; wx < x + w - 12; wx += 18) {
        if (r() > 0.25) g.fillRect(wx, wy, 9, 12);
      }
    }
    x += w + 4;
  }

  // deretan ruko dekat
  x = -10;
  const warnaRuko = ['#f4d6a0', '#e9b9a1', '#cfe3c1', '#f7e3b5', '#d9c8e8'];
  while (x < W) {
    const w = 150 + r() * 60;
    const h = 150 + r() * 40;
    const top = 470 - h;
    g.fillStyle = warnaRuko[Math.floor(r() * warnaRuko.length)];
    g.fillRect(x, top, w, h);
    g.fillStyle = 'rgba(0,0,0,0.12)';
    g.fillRect(x, top, w, 8);
    // jendela atas
    g.fillStyle = '#6d8aa3';
    g.fillRect(x + 18, top + 22, w / 2 - 28, 40);
    g.fillRect(x + w / 2 + 10, top + 22, w / 2 - 28, 40);
    g.fillStyle = 'rgba(255,255,255,0.3)';
    g.fillRect(x + 18, top + 22, 8, 40);
    g.fillRect(x + w / 2 + 10, top + 22, 8, 40);
    // rolling door
    g.fillStyle = '#9aa1a8';
    g.fillRect(x + 14, top + 80, w - 28, h - 80);
    g.strokeStyle = 'rgba(0,0,0,0.15)';
    g.lineWidth = 2;
    for (let ly = top + 86; ly < 470; ly += 8) {
      g.beginPath();
      g.moveTo(x + 14, ly);
      g.lineTo(x + w - 14, ly);
      g.stroke();
    }
    // papan nama toko (tanpa merek)
    g.fillStyle = ['#d62828', '#1d6fa5', '#2a9d8f', '#e9a23b'][Math.floor(r() * 4)];
    g.fillRect(x + 20, top + 66, w - 40, 14);
    x += w + 6;
  }

  // pohon
  for (const px of [60, 420, 640]) {
    g.fillStyle = '#6b4a2b';
    g.fillRect(px - 7, 360, 14, 115);
    g.fillStyle = '#3f8f4a';
    for (const [dx, dy, rr] of [[0, -10, 46], [-36, 10, 34], [36, 10, 34], [0, 25, 38]]) {
      g.beginPath();
      g.arc(px + dx, 350 + dy, rr, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = 'rgba(255,255,255,0.12)';
    g.beginPath();
    g.arc(px - 14, 330, 20, 0, Math.PI * 2);
    g.fill();
  }

  // trotoar
  g.fillStyle = '#d8ccb6';
  g.fillRect(0, 470, W, 150);
  g.strokeStyle = 'rgba(120,100,80,0.25)';
  g.lineWidth = 2;
  for (let ty = 470; ty < 620; ty += 30) {
    g.beginPath();
    g.moveTo(0, ty);
    g.lineTo(W, ty);
    g.stroke();
    const off = ((ty - 470) / 30) % 2 ? 30 : 0;
    for (let tx = off; tx < W; tx += 60) {
      g.beginPath();
      g.moveTo(tx, ty);
      g.lineTo(tx, ty + 30);
      g.stroke();
    }
  }
  // kanstin hitam-putih
  for (let kx = 0; kx < W; kx += 40) {
    g.fillStyle = (kx / 40) % 2 ? '#f2f2f2' : '#2b2b2b';
    g.fillRect(kx, 616, 40, 14);
  }
  // jalan
  g.fillStyle = '#3d4046';
  g.fillRect(0, 630, W, 90);
  g.fillStyle = 'rgba(255,255,255,0.05)';
  for (let i = 0; i < 300; i++) g.fillRect(r() * W, 630 + r() * 90, 2, 2);
  g.fillStyle = '#f5f5f5';
  for (let lx = 0; lx < W; lx += 80) g.fillRect(lx, 680, 44, 5);
  return c;
}

const awan = [
  { x: 300, y: 70, s: 1 },
  { x: 700, y: 120, s: 0.8 },
  { x: 1050, y: 60, s: 1.2 },
  { x: 1400, y: 140, s: 0.7 },
];

export function gambarLatar(ctx, t) {
  if (!latarCache) latarCache = buatLatar();
  ctx.drawImage(latarCache, 0, 0);
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  for (const a of awan) {
    const x = ((a.x + t * 12 * a.s) % 1700) - 200;
    ctx.beginPath();
    for (const [dx, dy, rr] of [[0, 0, 26], [28, -12, 30], [58, 0, 24], [28, 8, 24]]) {
      ctx.moveTo(x + dx * a.s + rr * a.s, a.y + dy * a.s);
      ctx.arc(x + dx * a.s, a.y + dy * a.s, rr * a.s, 0, Math.PI * 2);
    }
    ctx.fill();
  }
}

// ---------- Gelas minuman ----------
// (x, yBawah) = titik tengah dasar gelas. isi 0..1
export function gambarGelas(ctx, x, yBawah, jenis, skala = 1, isi = 1, t = 0) {
  const m = MINUMAN[jenis];
  ctx.save();
  ctx.translate(x, yBawah);
  ctx.scale(skala, skala);
  const hT = 60, wA = 22, wB = 16; // tinggi, setengah lebar atas & bawah
  const jalurGelas = () => {
    ctx.beginPath();
    ctx.moveTo(-wB, 0);
    ctx.lineTo(-wA, -hT);
    ctx.lineTo(wA, -hT);
    ctx.lineTo(wB, 0);
    ctx.closePath();
  };
  // sedotan (di belakang)
  if (m.es) {
    ctx.strokeStyle = jenis === 0 ? '#e63946' : '#2a9d8f';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(4, -10);
    ctx.lineTo(10, -hT - 14);
    ctx.lineTo(20, -hT - 22);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(220,240,255,0.35)';
  jalurGelas();
  ctx.fill();
  // isi
  if (isi > 0) {
    ctx.save();
    jalurGelas();
    ctx.clip();
    const tinggiIsi = (hT - 6) * isi;
    if (jenis === 2) {
      ctx.fillStyle = m.warna;
      ctx.fillRect(-30, -tinggiIsi, 60, tinggiIsi);
      ctx.fillStyle = m.terang;
      ctx.fillRect(-30, -tinggiIsi, 60, tinggiIsi * 0.45);
      ctx.fillStyle = '#f3e3cc';
      ctx.fillRect(-30, -tinggiIsi, 60, 4);
    } else {
      const gr = ctx.createLinearGradient(0, -tinggiIsi, 0, 0);
      gr.addColorStop(0, m.terang);
      gr.addColorStop(1, m.warna);
      ctx.fillStyle = gr;
      ctx.fillRect(-30, -tinggiIsi, 60, tinggiIsi);
    }
    // es batu
    if (m.es && isi > 0.6) {
      for (let i = 0; i < 3; i++) {
        const ex = -13 + i * 10;
        const ey = -tinggiIsi + 3 + Math.sin(t * 3 + i * 2) * 1.5 + (i % 2) * 6;
        ctx.save();
        ctx.translate(ex, ey);
        ctx.rotate(0.3 * (i - 1) + Math.sin(t * 2 + i) * 0.08);
        ctx.fillStyle = 'rgba(255,255,255,0.75)';
        kotak(ctx, -5, -5, 11, 11, 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.95)';
        ctx.fillRect(-3, -3, 3, 3);
        ctx.restore();
      }
    }
    ctx.restore();
  }
  // kilau & tepi gelas
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath();
  ctx.moveTo(-wB + 4, -4);
  ctx.lineTo(-wA + 5, -hT + 4);
  ctx.lineTo(-wA + 10, -hT + 4);
  ctx.lineTo(-wB + 8, -4);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 2.5;
  jalurGelas();
  ctx.stroke();
  // irisan jeruk di bibir gelas
  if (jenis === 1 && isi > 0.9) {
    ctx.fillStyle = '#ffb627';
    ctx.beginPath();
    ctx.arc(-wA + 2, -hT, 11, Math.PI * 0.85, Math.PI * 2.15);
    ctx.fill();
    ctx.fillStyle = '#ffe08a';
    ctx.beginPath();
    ctx.arc(-wA + 2, -hT, 8, Math.PI * 0.85, Math.PI * 2.15);
    ctx.fill();
  }
  // uap kopi susu panas
  if (!m.es && isi > 0.6) {
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const fase = (t * 0.8 + i / 3) % 1;
      ctx.strokeStyle = `rgba(255,255,255,${0.7 * (1 - fase)})`;
      ctx.beginPath();
      const bx = -10 + i * 10;
      const by = -hT - 6 - fase * 30;
      for (let k = 0; k <= 10; k++) {
        const yy = by - k * 2.4;
        const xx = bx + Math.sin(k * 0.7 + t * 4 + i) * 4;
        if (k === 0) ctx.moveTo(xx, yy);
        else ctx.lineTo(xx, yy);
      }
      ctx.stroke();
    }
  }
  ctx.restore();
}

// ---------- Orang ----------
export function gambarOrang(ctx, p, t) {
  const L = p.rupa;
  const arah = p.arah ?? 1;
  const fx = arah * 3;
  const ayun = p.bergerak ? Math.sin(p.fase) * 0.45 : 0;
  const naik = p.bergerak ? Math.abs(Math.sin(p.fase)) * -3 : Math.sin(t * 2 + (p.id ?? 0)) * 0.8;
  ctx.save();
  ctx.translate(p.x, p.y);
  // bayangan
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 26 * L.tinggi, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.scale(L.tinggi, L.tinggi);
  ctx.translate(0, naik);
  const lb = 20 * L.lebar;

  // kaki
  for (const [kx, a] of [[-6, ayun], [6, -ayun]]) {
    ctx.save();
    ctx.translate(kx, -72);
    ctx.rotate(a);
    ctx.fillStyle = L.celana;
    ctx.fillRect(-6, 0, 12, 66);
    ctx.fillStyle = '#2a2a2a';
    kotak(ctx, arah >= 0 ? -6 : -10, 62, 16, 8, 3);
    ctx.fill();
    ctx.restore();
  }
  if (L.rok) {
    ctx.fillStyle = L.aksesori;
    ctx.beginPath();
    ctx.moveTo(-lb, -80);
    ctx.lineTo(lb, -80);
    ctx.lineTo(lb + 6, -30);
    ctx.lineTo(-lb - 6, -30);
    ctx.closePath();
    ctx.fill();
  }
  // lengan belakang
  const lengan = (sisi, a) => {
    ctx.save();
    ctx.translate(sisi * (lb + 3), -122);
    ctx.rotate(a);
    ctx.fillStyle = L.baju;
    kotak(ctx, -5, 0, 10, 30, 4);
    ctx.fill();
    ctx.fillStyle = L.kulit;
    ctx.fillRect(-4, 28, 8, 20);
    ctx.beginPath();
    ctx.arc(0, 50, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };
  lengan(arah < 0 ? 1 : -1, p.lenganKiri ?? -ayun * 0.8);
  // badan
  ctx.fillStyle = L.baju;
  kotak(ctx, -lb, -130, lb * 2, 62, 11);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.1)';
  ctx.fillRect(-lb, -76, lb * 2, 6);
  if (L.motif === 1) {
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    for (let sy = -122; sy < -74; sy += 12) ctx.fillRect(-lb + 2, sy, lb * 2 - 4, 5);
  } else if (L.motif === 2) {
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.font = `700 16px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(L.nomor), 0, -102);
  }
  if (p.celemek) {
    ctx.fillStyle = '#2a9d8f';
    kotak(ctx, -lb + 4, -112, lb * 2 - 8, 44, 6);
    ctx.fill();
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.arc(0, -94, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  // leher
  ctx.fillStyle = L.kulit;
  ctx.fillRect(-5, -138, 10, 10);

  // rambut belakang
  if (L.gaya === 1) {
    ctx.fillStyle = L.rambut;
    kotak(ctx, -20, -164, 40, 48, 14);
    ctx.fill();
  }
  if (L.gaya === 2) {
    ctx.fillStyle = L.aksesori;
    ctx.beginPath();
    ctx.arc(0, -150, 22, 0, Math.PI * 2);
    ctx.moveTo(-22, -146);
    ctx.lineTo(22, -146);
    ctx.lineTo(28, -114);
    ctx.lineTo(-28, -114);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = L.kulit;
    ctx.beginPath();
    ctx.ellipse(fx, -148, 13, 15, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = L.kulit;
    ctx.beginPath();
    ctx.arc(0, -150, 17, 0, Math.PI * 2);
    ctx.fill();
    // telinga
    ctx.beginPath();
    ctx.arc(-arah * 15 || -16, -149, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  // rambut depan / topi
  ctx.fillStyle = L.rambut;
  if (L.gaya === 0 || L.gaya === 1 || L.gaya === 3 || L.gaya === 4) {
    ctx.beginPath();
    ctx.arc(0, -152, 18, Math.PI, Math.PI * 2);
    ctx.fill();
    kotak(ctx, -18, -163, 36, 8, 4);
    ctx.fill();
  }
  if (L.gaya === 3) {
    ctx.fillStyle = '#1b1b1b';
    ctx.beginPath();
    ctx.moveTo(-15, -162);
    ctx.lineTo(15, -162);
    ctx.lineTo(13, -176);
    ctx.lineTo(-13, -176);
    ctx.closePath();
    ctx.fill();
  }
  if (L.gaya === 4) {
    ctx.fillStyle = L.aksesori;
    ctx.beginPath();
    ctx.arc(0, -155, 18, Math.PI, Math.PI * 2);
    ctx.fill();
    kotak(ctx, arah >= 0 ? 6 : -30, -158, 24, 5, 2);
    ctx.fill();
  }
  if (L.gaya === 5) {
    ctx.fillStyle = '#d6d6d6';
    ctx.beginPath();
    ctx.arc(-15, -154, 6, 0, Math.PI * 2);
    ctx.arc(15, -154, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#9a9a9a';
    kotak(ctx, fx - 7, -144, 14, 3, 1.5);
    ctx.fill();
  }
  if (p.ikatKepala) {
    ctx.fillStyle = '#e63946';
    ctx.fillRect(-18, -160, 36, 5);
  }

  // wajah
  const mood = p.mood ?? 'biasa';
  const ey = -151;
  ctx.fillStyle = '#222';
  ctx.beginPath();
  ctx.arc(fx - 6, ey, 2.2, 0, Math.PI * 2);
  ctx.arc(fx + 6, ey, 2.2, 0, Math.PI * 2);
  ctx.fill();
  if (L.kacamata) {
    ctx.strokeStyle = '#222';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(fx - 6, ey, 5, 0, Math.PI * 2);
    ctx.moveTo(fx + 11, ey);
    ctx.arc(fx + 6, ey, 5, 0, Math.PI * 2);
    ctx.moveTo(fx - 1, ey);
    ctx.lineTo(fx + 1, ey);
    ctx.stroke();
  }
  ctx.strokeStyle = '#3a1f12';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (mood === 'senang') {
    ctx.arc(fx, -144, 6, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,110,110,0.45)';
    ctx.beginPath();
    ctx.arc(fx - 11, -145, 3.5, 0, Math.PI * 2);
    ctx.arc(fx + 11, -145, 3.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (mood === 'marah') {
    ctx.arc(fx, -136, 6, 1.2 * Math.PI, 1.8 * Math.PI);
    ctx.moveTo(fx - 10, ey - 8);
    ctx.lineTo(fx - 3, ey - 5);
    ctx.moveTo(fx + 10, ey - 8);
    ctx.lineTo(fx + 3, ey - 5);
    ctx.stroke();
    ctx.fillStyle = 'rgba(230,40,40,0.28)';
    ctx.beginPath();
    ctx.arc(0, -150, 18, 0, Math.PI * 2);
    ctx.fill();
    // tanda kesal
    ctx.strokeStyle = '#e63946';
    ctx.lineWidth = 3;
    const ax = 20, ay = -176;
    ctx.beginPath();
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      ctx.moveTo(ax + sx * 3, ay + sy * 8);
      ctx.quadraticCurveTo(ax + sx * 3, ay + sy * 3, ax + sx * 8, ay + sy * 3);
    }
    ctx.stroke();
  } else if (mood === 'cemas') {
    ctx.moveTo(fx - 5, -143);
    ctx.lineTo(fx - 2, -145);
    ctx.lineTo(fx + 2, -143);
    ctx.lineTo(fx + 5, -145);
    ctx.stroke();
    ctx.fillStyle = '#7cc6ff';
    ctx.beginPath();
    ctx.moveTo(18, -166);
    ctx.quadraticCurveTo(23, -158, 18, -155);
    ctx.quadraticCurveTo(13, -158, 18, -166);
    ctx.fill();
  } else {
    ctx.moveTo(fx - 4, -143);
    ctx.quadraticCurveTo(fx, -141, fx + 4, -143);
    ctx.stroke();
  }

  // lengan depan
  const pegang = p.bawa != null;
  const sisi = arah < 0 ? -1 : 1;
  lengan(sisi, pegang ? -1.1 * sisi : (p.lenganKanan ?? ayun * 0.8));
  if (pegang) gambarGelas(ctx, sisi * (lb + 3 + 45), -88, p.bawa, 0.45, 1, t);
  ctx.restore();
}

// ---------- Gelembung pesanan ----------
export function gambarGelembung(ctx, x, yBawah, jenis, frac, t) {
  const goyang = frac < 0.3 ? Math.sin(t * 40) * 2 : 0;
  ctx.save();
  ctx.translate(x + goyang, yBawah);
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  kotak(ctx, -33, -79, 70, 70, 16);
  ctx.fill();
  ctx.fillStyle = '#fff';
  kotak(ctx, -36, -82, 72, 70, 16);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-8, -13);
  ctx.lineTo(8, -13);
  ctx.lineTo(0, 0);
  ctx.closePath();
  ctx.fill();
  gambarGelas(ctx, 0, -20, jenis, 0.72, 1, t);
  // nomor tombol
  ctx.fillStyle = '#264653';
  ctx.beginPath();
  ctx.arc(26, -74, 12, 0, Math.PI * 2);
  ctx.fill();
  teks(ctx, String(jenis + 1), 26, -73, 15, '#fff');
  // bar kesabaran
  const bw = 72;
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  kotak(ctx, -bw / 2 - 2, -98, bw + 4, 12, 6);
  ctx.fill();
  const hue = Math.max(0, Math.min(120, frac * 130));
  ctx.fillStyle = `hsl(${hue},85%,50%)`;
  if (frac > 0) {
    kotak(ctx, -bw / 2, -96, bw * Math.max(0.06, frac), 8, 4);
    ctx.fill();
  }
  ctx.restore();
}

// ---------- Warung ----------
export function gambarWarungBelakang(ctx, t) {
  // tiang
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(816, 205, 10, 245);
  ctx.fillRect(1226, 205, 10, 245);
  // tenda bergaris
  const kiri = 786, kanan = 1266, atas = 168, bawah = 214;
  const n = 12;
  const lw = (kanan - kiri) / n;
  for (let i = 0; i < n; i++) {
    ctx.fillStyle = i % 2 ? '#fff7e8' : '#e63946';
    ctx.beginPath();
    ctx.moveTo(kiri + i * lw + 8, atas - 14);
    ctx.lineTo(kiri + (i + 1) * lw + 8, atas - 14);
    ctx.lineTo(kiri + (i + 1) * lw, bawah);
    ctx.arc(kiri + i * lw + lw / 2, bawah, lw / 2, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  ctx.fillRect(kiri + 4, atas - 14, kanan - kiri + 4, 6);
  // papan nama di atas tenda
  ctx.fillStyle = '#264653';
  kotak(ctx, 880, 92, 300, 54, 10);
  ctx.fill();
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 4;
  kotak(ctx, 886, 98, 288, 42, 7);
  ctx.stroke();
  teks(ctx, 'WARUNG NGEBUT', 1030, 120, 26, '#ffd166');
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(920, 146, 8, 12);
  ctx.fillRect(1132, 146, 8, 12);

  // papan menu (papan tulis)
  const mx = 1080, my = 228;
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(mx + 20, 214, 4, 16);
  ctx.fillRect(mx + 128, 214, 4, 16);
  kotak(ctx, mx, my, 152, 124, 6);
  ctx.fill();
  ctx.fillStyle = '#2f4a3a';
  ctx.fillRect(mx + 7, my + 7, 138, 110);
  teks(ctx, 'MENU', mx + 76, my + 22, 19, '#fdf6e3');
  ctx.fillStyle = 'rgba(253,246,227,0.5)';
  ctx.fillRect(mx + 40, my + 34, 72, 2);
  MINUMAN.forEach((m, i) => {
    const yy = my + 52 + i * 22;
    teks(ctx, `${i + 1}`, mx + 18, yy, 15, '#ffd166');
    teks(ctx, m.nama, mx + 28, yy, 14, '#fdf6e3', { rata: 'left' });
    teks(ctx, m.harga, mx + 138, yy, 13, '#9be7c4', { rata: 'right' });
  });
}

export function gambarWarungDepan(ctx, t, game) {
  // meja / gerobak
  ctx.fillStyle = '#5a3a1e';
  ctx.fillRect(796, 440, 448, 16);
  ctx.fillStyle = '#8a5a2e';
  ctx.fillRect(796, 436, 448, 6);
  // panel depan
  ctx.fillStyle = '#2a9d8f';
  ctx.fillRect(812, 456, 416, 104);
  ctx.fillStyle = '#21867a';
  ctx.fillRect(812, 548, 416, 12);
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 4;
  ctx.strokeRect(822, 464, 396, 78);
  teks(ctx, 'ES TEH NGEBUT', 1020, 492, 38, '#fff7e8', { garis: '#1b4f49', tebalGaris: 6 });
  teks(ctx, 'Seger · Murah · Cepet!', 1020, 526, 17, '#ffd166');
  // roda
  for (const rx of [870, 1170]) {
    ctx.fillStyle = '#2b2b2b';
    ctx.beginPath();
    ctx.arc(rx, 570, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#9aa1a8';
    ctx.beginPath();
    ctx.arc(rx, 570, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#555';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      ctx.moveTo(rx, 570);
      ctx.lineTo(rx + Math.cos(a) * 20, 570 + Math.sin(a) * 20);
    }
    ctx.stroke();
    ctx.fillStyle = '#444';
    ctx.beginPath();
    ctx.arc(rx, 570, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  // toples minuman di meja
  MINUMAN.forEach((m, i) => {
    const jx = 1080 + i * 62;
    const goyang = (game?.kocok?.[i] ?? 0) > 0 ? Math.sin(t * 50) * 3 : 0;
    ctx.save();
    ctx.translate(jx + goyang, 436);
    ctx.fillStyle = 'rgba(220,240,255,0.45)';
    kotak(ctx, -24, -70, 48, 70, 8);
    ctx.fill();
    ctx.fillStyle = m.es ? m.warna : m.terang;
    kotak(ctx, -21, -52, 42, 49, 6);
    ctx.fill();
    if (m.es) {
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      for (let k = 0; k < 3; k++) ctx.fillRect(-14 + k * 11, -48 + (k % 2) * 6, 8, 8);
    }
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(-19, -66, 5, 60);
    ctx.fillStyle = '#c0392b';
    kotak(ctx, -26, -78, 52, 10, 4);
    ctx.fill();
    // label nomor tombol
    const aktif = game && game.minuman === i;
    ctx.fillStyle = aktif ? '#ffd166' : '#fff7e8';
    ctx.beginPath();
    ctx.arc(0, -26, 12, 0, Math.PI * 2);
    ctx.fill();
    teks(ctx, String(i + 1), 0, -25, 16, '#264653');
    ctx.restore();
  });
  // tumpukan gelas kosong
  for (let k = 0; k < 4; k++) {
    ctx.fillStyle = 'rgba(230,245,255,0.6)';
    ctx.beginPath();
    ctx.moveTo(1000, 436 - k * 6);
    ctx.lineTo(1030, 436 - k * 6);
    ctx.lineTo(1034, 400 - k * 6);
    ctx.lineTo(996, 400 - k * 6);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  // minuman yang sedang dibuat
  if (game && game.minuman != null) {
    const isi = Math.min(1, game.isi);
    const jx = 880;
    // tatakan
    ctx.fillStyle = '#e9e1d3';
    ctx.beginPath();
    ctx.ellipse(jx, 437, 30, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    if (isi < 1) {
      ctx.fillStyle = MINUMAN[game.minuman].warna;
      ctx.fillRect(jx - 3, 300, 6, 136 - 60 * isi);
    }
    gambarGelas(ctx, jx, 436, game.minuman, 1, isi, t);
  } else if (game) {
    ctx.fillStyle = 'rgba(233,225,211,0.7)';
    ctx.beginPath();
    ctx.ellipse(880, 437, 30, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

// ---------- Kendaraan ----------
export function gambarKendaraan(ctx, k, t) {
  ctx.save();
  ctx.translate(k.x, k.y);
  ctx.scale(k.arah, 1);
  const roda = (rx, r) => {
    ctx.fillStyle = '#1b1b1b';
    ctx.beginPath();
    ctx.arc(rx, -r, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#888';
    ctx.beginPath();
    ctx.arc(rx, -r, r * 0.45, 0, Math.PI * 2);
    ctx.fill();
  };
  if (k.jenis === 'motor') {
    roda(-30, 13);
    roda(32, 13);
    ctx.fillStyle = k.warna;
    kotak(ctx, -38, -38, 60, 18, 8);
    ctx.fill();
    ctx.fillStyle = '#222';
    kotak(ctx, -30, -46, 34, 9, 4);
    ctx.fill();
    ctx.strokeStyle = '#555';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(22, -30);
    ctx.lineTo(34, -12);
    ctx.moveTo(22, -30);
    ctx.lineTo(18, -54);
    ctx.stroke();
    // pengendara
    ctx.fillStyle = k.warnaBaju;
    kotak(ctx, -22, -86, 24, 40, 8);
    ctx.fill();
    ctx.fillStyle = '#2b2b2b';
    ctx.fillRect(-16, -50, 22, 10);
    ctx.save();
    ctx.translate(0, -66);
    ctx.rotate(-0.6);
    ctx.fillStyle = k.warnaBaju;
    ctx.fillRect(0, -6, 26, 9);
    ctx.restore();
    ctx.fillStyle = k.warnaHelm;
    ctx.beginPath();
    ctx.arc(-8, -96, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(30,30,40,0.75)';
    ctx.fillRect(-2, -100, 9, 8);
  } else {
    ctx.fillStyle = k.warna;
    kotak(ctx, -72, -44, 144, 30, 10);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-46, -44);
    ctx.lineTo(-30, -70);
    ctx.lineTo(28, -70);
    ctx.lineTo(50, -44);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#bfe3f5';
    ctx.beginPath();
    ctx.moveTo(-38, -46);
    ctx.lineTo(-26, -66);
    ctx.lineTo(-4, -66);
    ctx.lineTo(-4, -46);
    ctx.closePath();
    ctx.moveTo(2, -46);
    ctx.lineTo(2, -66);
    ctx.lineTo(25, -66);
    ctx.lineTo(42, -46);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffe28a';
    ctx.fillRect(64, -38, 8, 7);
    ctx.fillStyle = '#d33';
    ctx.fillRect(-72, -38, 6, 7);
    roda(-44, 14);
    roda(44, 14);
  }
  ctx.restore();
}

// ---------- HUD ----------
export function gambarHati(ctx, x, y, s, penuh) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(0, 6);
  ctx.bezierCurveTo(-14, -4, -8, -16, 0, -8);
  ctx.bezierCurveTo(8, -16, 14, -4, 0, 6);
  ctx.closePath();
  ctx.fillStyle = penuh ? '#ff4d6d' : 'rgba(255,255,255,0.25)';
  ctx.fill();
  ctx.strokeStyle = penuh ? '#fff' : 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
}

export function gambarKoin(ctx, x, y, putar) {
  const sx = Math.abs(Math.cos(putar));
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(Math.max(0.15, sx), 1);
  ctx.fillStyle = '#c98a00';
  ctx.beginPath();
  ctx.arc(0, 0, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd23f';
  ctx.beginPath();
  ctx.arc(0, 0, 8.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c98a00';
  ctx.fillRect(-1.5, -5, 3, 10);
  ctx.restore();
}
