import { MENU, MENU_BY_ID, POSISI_ANTREAN_X, POSISI_ANTREAN_Y, POSISI_MUNCUL_X } from './konstanta.js';

const WARNA_KULIT = ['#f4c9a1', '#e7b183', '#d89b6c', '#c28154', '#a86b42', '#ecc098'];
const WARNA_RAMBUT = ['#221a15', '#3b281c', '#18181f', '#4e3322', '#2c221d', '#5c3c28'];
const WARNA_BAJU = [
  '#d94848', '#2b6cb0', '#2f855a', '#d69e2e', '#805ad5',
  '#dd6b20', '#0987a0', '#b83280', '#4c51bf', '#319795',
];
const WARNA_CELANA = ['#2d3748', '#1a365d', '#4a5568', '#5f370e', '#3c366b', '#285e61'];
const WARNA_PENUTUP = ['#c53030', '#2b6cb0', '#2f855a', '#b7791f', '#97266d', '#0b7285', '#f6ad55'];
const GAYA_KEPALA = ['pendek', 'poni', 'keriting', 'kuncir', 'hijab', 'topi', 'peci', 'belah'];
const MOTIF_BAJU = ['polos', 'garis', 'kerah', 'saku', 'rompi'];

let idPembeliBerikutnya = 1;
let indeksTerakhir = -1;

function acak(daftar) {
  return daftar[Math.floor(Math.random() * daftar.length)];
}

export function buatPembeli(level, kesabaranMaks, posisiIndeks) {
  // Hindari 3 tampilan kembar berturut-turut dan buat pesanan acak
  const idMenu = MENU[Math.floor(Math.random() * MENU.length)].id;
  let gayaIdx = Math.floor(Math.random() * GAYA_KEPALA.length);
  if (gayaIdx === indeksTerakhir) gayaIdx = (gayaIdx + 1) % GAYA_KEPALA.length;
  indeksTerakhir = gayaIdx;
  const gayaKepala = GAYA_KEPALA[gayaIdx];

  const skalaTinggi = 0.92 + Math.random() * 0.16;
  const lebarBadan = 0.94 + Math.random() * 0.14;
  const warnaBaju = acak(WARNA_BAJU);
  const warnaAksen = acak(WARNA_PENUTUP);

  return {
    id: idPembeliBerikutnya++,
    pesanan: idMenu,
    x: POSISI_MUNCUL_X + Math.random() * 40,
    y: POSISI_ANTREAN_Y,
    targetX: POSISI_ANTREAN_X[posisiIndeks] ?? POSISI_ANTREAN_X[POSISI_ANTREAN_X.length - 1],
    kesabaranMaks,
    kesabaran: kesabaranMaks,
    status: 'antre', // 'antre' | 'puas' | 'marah'
    kecepatanJalan: 250 + Math.min(level * 12, 90) + Math.random() * 40,
    faseJalan: Math.random() * Math.PI * 2,
    tampilGelembung: 0,
    waktuKeluar: 0,
    sedangMelangkah: true,
    minumanDipegang: null,
    reaksiTimer: 0,
    tampilan: {
      kulit: acak(WARNA_KULIT),
      rambut: acak(WARNA_RAMBUT),
      baju: warnaBaju,
      bajuKedua: warnaAksen,
      celana: acak(WARNA_CELANA),
      penutup: gayaKepala === 'peci' ? '#1a202c' : warnaAksen,
      gayaKepala,
      motifBaju: acak(MOTIF_BAJU),
      kacamata: Math.random() < 0.28,
      tas: Math.random() < 0.35,
      warnaTas: acak(['#744210', '#2d3748', '#9b2c2c', '#2c5282']),
      skalaTinggi,
      lebarBadan,
      warnaSepatu: acak(['#1a202c', '#5f370e', '#718096', '#9b2c2c']),
      kumis: gayaKepala !== 'hijab' && gayaKepala !== 'kuncir' && Math.random() < 0.22,
    },
  };
}

export function rasioKesabaran(pembeli) {
  return Math.max(0, Math.min(1, pembeli.kesabaran / pembeli.kesabaranMaks));
}

export function gambarIkonMinuman(ctx, idMinuman, x, y, skala = 1, waktu = 0, denganUap = true) {
  const m = MENU_BY_ID[idMinuman];
  if (!m) return;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(skala, skala);

  // Bayangan tipis di bawah gelas
  ctx.fillStyle = 'rgba(0,0,0,0.16)';
  ctx.beginPath();
  ctx.ellipse(0, 26, 16, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Sedotan
  ctx.save();
  ctx.translate(6, -18);
  ctx.rotate(0.24);
  ctx.fillStyle = idMinuman === 'es_jeruk' ? '#2f855a' : idMinuman === 'kopi_susu' ? '#2d3748' : '#e53e3e';
  ctx.fillRect(-3, -20, 6, 36);
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.fillRect(-1.5, -20, 1.8, 36);
  ctx.restore();

  // Isi cairan di dalam gelas (clip)
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-14, -14);
  ctx.lineTo(14, -14);
  ctx.lineTo(11, 22);
  ctx.quadraticCurveTo(0, 26, -11, 22);
  ctx.closePath();
  ctx.clip();

  const grad = ctx.createLinearGradient(0, -14, 0, 24);
  if (idMinuman === 'kopi_susu') {
    grad.addColorStop(0, '#f3e3ce');
    grad.addColorStop(0.36, '#d9b58d');
    grad.addColorStop(0.6, '#7b4d2a');
    grad.addColorStop(1, '#3d2210');
  } else {
    grad.addColorStop(0, m.warnaAtas);
    grad.addColorStop(0.55, m.warnaIsi);
    grad.addColorStop(1, m.warnaBawah);
  }
  ctx.fillStyle = grad;
  ctx.fillRect(-16, -16, 32, 42);

  // Es batu mengapung
  const goyang = Math.sin(waktu * 2.5 + x * 0.05) * 1.1;
  ctx.fillStyle = 'rgba(255,255,255,0.68)';
  ctx.strokeStyle = 'rgba(200,240,255,0.85)';
  ctx.lineWidth = 1;
  const es = [
    [-6, -4 + goyang, -0.25],
    [4, 0 - goyang, 0.2],
    [-2, 7 + goyang * 0.6, 0.1],
  ];
  for (const [ex, ey, rot] of es) {
    ctx.save();
    ctx.translate(ex, ey);
    ctx.rotate(rot);
    ctx.fillRect(-4.5, -4, 9, 8);
    ctx.strokeRect(-4.5, -4, 9, 8);
    ctx.restore();
  }

  // Irisan jeruk/lemon di Es Jeruk dan Es Teh
  if (idMinuman === 'es_jeruk') {
    ctx.fillStyle = '#fff5c0';
    ctx.beginPath();
    ctx.arc(-6, -10, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff9800';
    ctx.beginPath();
    ctx.arc(-6, -10, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fff5c0';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-11, -10);
    ctx.lineTo(-1, -10);
    ctx.moveTo(-6, -15);
    ctx.lineTo(-6, -5);
    ctx.stroke();
  } else if (idMinuman === 'es_teh') {
    ctx.fillStyle = '#f6e05e';
    ctx.beginPath();
    ctx.arc(6, -11, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d69e2e';
    ctx.beginPath();
    ctx.arc(6, -11, 3.8, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Buih tipis di kopi susu
    ctx.fillStyle = 'rgba(255,248,238,0.85)';
    ctx.beginPath();
    ctx.ellipse(0, -11, 13, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();

  // Garis tepi gelas kaca/plastik
  ctx.strokeStyle = 'rgba(255,255,255,0.92)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-15.5, -16);
  ctx.lineTo(15.5, -16);
  ctx.lineTo(12, 22);
  ctx.quadraticCurveTo(0, 26.5, -12, 22);
  ctx.closePath();
  ctx.stroke();

  ctx.strokeStyle = 'rgba(40,25,15,0.35)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Bibir gelas / tutup bening melengkung
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.beginPath();
  ctx.ellipse(0, -16, 15.5, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Kilau vertikal
  ctx.fillStyle = 'rgba(255,255,255,0.38)';
  ctx.beginPath();
  ctx.moveTo(-11, -12);
  ctx.lineTo(-7, -12);
  ctx.lineTo(-5.5, 19);
  ctx.lineTo(-8.5, 19);
  ctx.closePath();
  ctx.fill();

  // Uap dingin kecil di atas gelas
  if (denganUap) {
    ctx.strokeStyle = 'rgba(235, 250, 255, 0.72)';
    ctx.lineWidth = 1.7;
    ctx.lineCap = 'round';
    for (let i = -1; i <= 1; i++) {
      const fase = waktu * 2.8 + i * 1.9;
      const offsetY = (fase % 3) * 4.5;
      const alpha = Math.max(0, 0.75 - (offsetY / 13.5) * 0.75);
      ctx.strokeStyle = `rgba(235, 250, 255, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      const ux = i * 7;
      const uy = -21 - offsetY;
      ctx.moveTo(ux, uy);
      ctx.quadraticCurveTo(ux + Math.sin(fase * 2) * 3, uy - 5, ux, uy - 9);
      ctx.stroke();
    }
  }

  ctx.restore();
}

export function gambarPembeli(ctx, p, waktu, adalahTerdepan, tampilkanGelembung = true) {
  const t = p.tampilan;
  const rasio = rasioKesabaran(p);
  const sedangJalan = p.sedangMelangkah || p.status !== 'antre';
  const ayun = sedangJalan ? Math.sin(p.faseJalan) : Math.sin(waktu * 2.2 + p.id) * 0.08;
  const loncat = sedangJalan ? Math.abs(Math.sin(p.faseJalan)) * 6 : Math.sin(waktu * 3 + p.id) * 1.2;
  const getarMarah = p.status === 'marah' || (p.status === 'antre' && rasio < 0.25)
    ? Math.sin(waktu * 34 + p.id) * (p.status === 'marah' ? 2.5 : 1.4)
    : 0;

  // Arah hadap: kiri (menuju warung), kecuali jika sudah puas/kabur ke kanan
  const hadap = p.status === 'puas' && p.waktuKeluar > 0.25 ? 1 : -1;

  ctx.save();
  ctx.translate(p.x + getarMarah, p.y);

  // Bayangan di trotoar
  ctx.fillStyle = 'rgba(20,18,22,0.26)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 28 * t.lebarBadan, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Sorotan lingkaran tipis di bawah pembeli paling depan
  if (adalahTerdepan && p.status === 'antre') {
    const denyut = 1 + Math.sin(waktu * 6) * 0.08;
    ctx.strokeStyle = 'rgba(255, 232, 130, 0.85)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 0, 34 * denyut, 10 * denyut, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.translate(0, -loncat);
  ctx.scale(t.lebarBadan * hadap, t.skalaTinggi);

  // Kaki & sepatu
  const kakiAyun = sedangJalan ? Math.sin(p.faseJalan) * 11 : 0;
  ctx.strokeStyle = '#1f1c18';
  ctx.lineWidth = 1.6;

  // Kaki belakang
  ctx.fillStyle = t.celana;
  ctx.beginPath();
  ctx.roundRect(-12 - kakiAyun * 0.4, -36, 12, 32, 5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = t.warnaSepatu;
  ctx.beginPath();
  ctx.ellipse(-5 - kakiAyun * 0.4, -4, 9, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Kaki depan
  ctx.fillStyle = t.celana;
  ctx.beginPath();
  ctx.roundRect(1 + kakiAyun * 0.4, -36, 12, 32, 5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = t.warnaSepatu;
  ctx.beginPath();
  ctx.ellipse(8 + kakiAyun * 0.4, -4, 9, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Badan (baju)
  ctx.fillStyle = t.baju;
  ctx.beginPath();
  ctx.roundRect(-21, -86, 42, 56, [14, 14, 8, 8]);
  ctx.fill();
  ctx.stroke();

  // Motif baju agar setiap pembeli terlihat berbeda
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(-21, -86, 42, 56, [14, 14, 8, 8]);
  ctx.clip();
  if (t.motifBaju === 'garis') {
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    for (let gy = -74; gy < -32; gy += 12) {
      ctx.fillRect(-24, gy, 48, 5);
    }
  } else if (t.motifBaju === 'rompi') {
    ctx.fillStyle = t.bajuKedua;
    ctx.fillRect(-22, -88, 13, 60);
    ctx.fillRect(9, -88, 13, 60);
  } else if (t.motifBaju === 'kerah') {
    ctx.fillStyle = '#fffaf0';
    ctx.beginPath();
    ctx.moveTo(-11, -86);
    ctx.lineTo(0, -72);
    ctx.lineTo(11, -86);
    ctx.closePath();
    ctx.fill();
  } else if (t.motifBaju === 'saku') {
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    ctx.fillRect(4, -71, 10, 10);
  }
  ctx.restore();

  // Tas selempang opsional
  if (t.tas) {
    ctx.strokeStyle = t.warnaTas;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-16, -84);
    ctx.lineTo(16, -42);
    ctx.stroke();
    ctx.fillStyle = t.warnaTas;
    ctx.strokeStyle = '#1f1c18';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(10, -48, 14, 16, 4);
    ctx.fill();
    ctx.stroke();
  }

  // Lengan depan (mengangkat minuman bila sudah puas!)
  ctx.save();
  ctx.translate(14, -77);
  if (p.status === 'puas') {
    ctx.rotate(-0.85);
  } else if (p.status === 'marah') {
    ctx.rotate(-2.1 + Math.sin(waktu * 22 + p.id) * 0.25);
  } else {
    ctx.rotate(ayun * 0.55);
  }
  ctx.fillStyle = t.baju;
  ctx.strokeStyle = '#1f1c18';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(-6, -3, 12, 30, 6);
  ctx.fill();
  ctx.stroke();
  // Tangan
  ctx.fillStyle = t.kulit;
  ctx.beginPath();
  ctx.arc(0, 29, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Minuman di tangan jika sudah berhasil menerima
  if (p.status === 'puas' && p.minumanDipegang) {
    ctx.save();
    ctx.translate(32, -88);
    ctx.scale(hadap, 1);
    gambarIkonMinuman(ctx, p.minumanDipegang, 0, 0, 0.58, waktu, true);
    ctx.restore();
  }

  // Leher
  ctx.fillStyle = t.kulit;
  ctx.fillRect(-6, -94, 12, 11);

  // Kepala & penutup kepala
  ctx.save();
  ctx.translate(0, -113);

  // Hijab bagian belakang
  if (t.gayaKepala === 'hijab') {
    ctx.fillStyle = t.penutup;
    ctx.strokeStyle = '#1f1c18';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-25, 22);
    ctx.quadraticCurveTo(-28, -28, 0, -28);
    ctx.quadraticCurveTo(28, -28, 25, 22);
    ctx.quadraticCurveTo(0, 34, -25, 22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Kuncir belakang
  if (t.gayaKepala === 'kuncir') {
    ctx.fillStyle = t.rambut;
    ctx.strokeStyle = '#1f1c18';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(-24, -6, 9, 13, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Wajah
  ctx.fillStyle = t.kulit;
  ctx.strokeStyle = '#1f1c18';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(0, 0, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Semburat merah saat marah/hampir habis kesabaran
  if (p.status === 'marah' || (p.status === 'antre' && rasio < 0.3)) {
    ctx.fillStyle = p.status === 'marah' ? 'rgba(229,62,62,0.45)' : 'rgba(229,62,62,0.24)';
    ctx.beginPath();
    ctx.arc(0, 0, 21, 0, Math.PI * 2);
    ctx.fill();
  }

  // Telinga (kalau bukan hijab)
  if (t.gayaKepala !== 'hijab') {
    ctx.fillStyle = t.kulit;
    ctx.beginPath();
    ctx.arc(-21, 2, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Gaya rambut / topi / peci
  ctx.fillStyle = t.rambut;
  ctx.strokeStyle = '#1f1c18';
  ctx.lineWidth = 1.6;
  if (t.gayaKepala === 'pendek' || t.gayaKepala === 'belah') {
    ctx.beginPath();
    ctx.arc(0, -5, 22, Math.PI * 0.95, Math.PI * 2.05);
    ctx.quadraticCurveTo(10, -14, -4, -12);
    ctx.quadraticCurveTo(-14, -10, -21, -2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (t.gayaKepala === 'poni') {
    ctx.beginPath();
    ctx.arc(0, -5, 22.5, Math.PI * 0.88, Math.PI * 2.12);
    ctx.lineTo(18, -8);
    ctx.lineTo(8, -14);
    ctx.lineTo(2, -7);
    ctx.lineTo(-9, -13);
    ctx.lineTo(-22, -4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (t.gayaKepala === 'keriting') {
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.arc(i * 9, -17 + Math.abs(i) * 3.5, 9.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else if (t.gayaKepala === 'kuncir') {
    ctx.beginPath();
    ctx.arc(0, -4, 22.5, Math.PI * 0.9, Math.PI * 2.1);
    ctx.quadraticCurveTo(0, -13, -22, -2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (t.gayaKepala === 'topi') {
    ctx.fillStyle = t.penutup;
    ctx.beginPath();
    ctx.arc(0, -7, 22, Math.PI, Math.PI * 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Lidah topi menghadap ke depan (kanan dalam koordinat lokal karena hadap sudah di-flip)
    ctx.beginPath();
    ctx.ellipse(16, -8, 16, 4.5, 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (t.gayaKepala === 'peci') {
    ctx.fillStyle = '#1b2028';
    ctx.beginPath();
    ctx.roundRect(-19, -29, 38, 19, [8, 8, 2, 2]);
    ctx.fill();
    ctx.stroke();
  }

  // Mata & alis sesuai ekspresi
  const mood = p.status === 'puas'
    ? 'puas'
    : p.status === 'marah' || rasio < 0.28
      ? 'marah'
      : rasio < 0.58
        ? 'cemas'
        : 'biasa';

  // Pipi merona
  ctx.fillStyle = 'rgba(235, 110, 110, 0.35)';
  ctx.beginPath();
  ctx.ellipse(12, 4, 4.5, 2.5, 0, 0, Math.PI * 2);
  ctx.ellipse(-2, 4, 4, 2.2, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#1a1a1a';
  ctx.strokeStyle = '#1a1a1a';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';

  if (mood === 'puas') {
    // Mata melengkung senang
    ctx.beginPath();
    ctx.arc(1, -2, 3.6, Math.PI, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(13, -2, 3.6, Math.PI, Math.PI * 2);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(1, -2, 2.8, 0, Math.PI * 2);
    ctx.arc(13, -2, 2.8, 0, Math.PI * 2);
    ctx.fill();
    // Alis
    if (mood === 'marah') {
      ctx.beginPath();
      ctx.moveTo(-4, -10);
      ctx.lineTo(5, -6);
      ctx.moveTo(18, -10);
      ctx.lineTo(9, -6);
      ctx.stroke();
    } else if (mood === 'cemas') {
      ctx.beginPath();
      ctx.moveTo(-4, -7);
      ctx.lineTo(5, -10);
      ctx.moveTo(18, -7);
      ctx.lineTo(9, -10);
      ctx.stroke();
    }
  }

  // Kacamata opsional
  if (t.kacamata) {
    ctx.strokeStyle = '#2d3748';
    ctx.lineWidth = 1.8;
    ctx.strokeRect(-4.5, -7, 10, 9);
    ctx.strokeRect(8.5, -7, 10, 9);
    ctx.beginPath();
    ctx.moveTo(5.5, -3);
    ctx.lineTo(8.5, -3);
    ctx.stroke();
  }

  // Kumis tipis opsional
  if (t.kumis) {
    ctx.strokeStyle = t.rambut;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(2, 6);
    ctx.quadraticCurveTo(7, 3.5, 13, 6);
    ctx.stroke();
  }

  // Mulut
  ctx.strokeStyle = '#2d1c16';
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  if (mood === 'puas') {
    ctx.arc(7, 7, 6.5, 0.1 * Math.PI, 0.9 * Math.PI);
  } else if (mood === 'marah') {
    ctx.arc(7, 15, 5.5, 1.15 * Math.PI, 1.85 * Math.PI);
  } else if (mood === 'cemas') {
    ctx.moveTo(2, 11);
    ctx.quadraticCurveTo(7, 9, 12, 11);
  } else {
    ctx.arc(7, 8, 4.5, 0.15 * Math.PI, 0.85 * Math.PI);
  }
  ctx.stroke();

  // Simbol urat marah di dahi saat marah
  if (p.status === 'marah') {
    ctx.strokeStyle = '#e53e3e';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-14, -15);
    ctx.lineTo(-9, -10);
    ctx.lineTo(-14, -6);
    ctx.moveTo(-6, -15);
    ctx.lineTo(-9, -10);
    ctx.lineTo(-6, -6);
    ctx.stroke();
  }

  ctx.restore(); // tutup kepala
  ctx.restore(); // tutup tubuh pembeli

  // Gelembung pesanan + bar kesabaran di atas kepala (tidak ikut flip horizontal)
  if (p.status === 'antre' && tampilkanGelembung) {
    const muncul = Math.min(1, p.tampilGelembung);
    const skala = 0.55 + 0.45 * muncul;
    const atasY = p.y - 168 * t.skalaTinggi - (adalahTerdepan ? 14 : 6);
    const melayang = Math.sin(waktu * 3.8 + p.id) * 3;
    gambarGelembungPesanan(ctx, p, p.x, atasY + melayang, skala, waktu, adalahTerdepan);
  }
}

function gambarGelembungPesanan(ctx, p, x, y, skala, waktu, adalahTerdepan) {
  const m = MENU_BY_ID[p.pesanan];
  if (!m) return;
  const rasio = rasioKesabaran(p);
  const w = adalahTerdepan ? 104 : 84;
  const h = adalahTerdepan ? 84 : 70;
  const kritis = rasio < 0.3;

  ctx.save();
  ctx.translate(x, y - h * 0.5);
  ctx.scale(skala, skala);

  if (kritis) {
    const denyut = 1 + Math.sin(waktu * 14) * 0.045;
    ctx.scale(denyut, denyut);
  }

  // Bayangan gelembung
  ctx.fillStyle = 'rgba(0,0,0,0.16)';
  ctx.beginPath();
  ctx.roundRect(-w / 2 + 2, -h / 2 + 4, w, h, 18);
  ctx.fill();

  // Badan gelembung
  ctx.fillStyle = kritis ? '#fff1f1' : '#fffdf7';
  ctx.strokeStyle = kritis
    ? '#e53e3e'
    : adalahTerdepan
      ? '#d69e2e'
      : '#4a5568';
  ctx.lineWidth = adalahTerdepan ? 4 : 2.8;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, 18);
  ctx.fill();
  ctx.stroke();

  // Ekor gelembung (dibelakang badan agar garis tepi menyatu rapi)
  ctx.fillStyle = kritis ? '#fff1f1' : '#fffdf7';
  ctx.beginPath();
  ctx.moveTo(-8, h / 2 - 2);
  ctx.lineTo(0, h / 2 + 12);
  ctx.lineTo(10, h / 2 - 2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = kritis
    ? '#e53e3e'
    : adalahTerdepan
      ? '#d69e2e'
      : '#4a5568';
  ctx.lineWidth = adalahTerdepan ? 4 : 2.8;
  ctx.beginPath();
  ctx.moveTo(-8, h / 2 - 1);
  ctx.lineTo(0, h / 2 + 12);
  ctx.lineTo(10, h / 2 - 1);
  ctx.stroke();

  // Tambal tipis pangkal ekor agar menyatu mulus dengan dalam gelembung
  ctx.fillStyle = kritis ? '#fff1f1' : '#fffdf7';
  ctx.beginPath();
  ctx.moveTo(-7, h / 2 - 4);
  ctx.lineTo(9, h / 2 - 4);
  ctx.lineTo(7, h / 2 + 1);
  ctx.lineTo(-5, h / 2 + 1);
  ctx.closePath();
  ctx.fill();

  // Ikon minuman di dalam gelembung
  gambarIkonMinuman(ctx, p.pesanan, 6, -4, adalahTerdepan ? 0.92 : 0.74, waktu, false);

  // Lencana angka tombol [1]/[2]/[3] di pojok kiri atas gelembung
  ctx.fillStyle = m.warnaTombol;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(-w / 2 + 18, -h / 2 + 20, adalahTerdepan ? 14 : 11.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = `800 ${adalahTerdepan ? 16 : 13}px system-ui, -apple-system, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(m.tombol, -w / 2 + 18, -h / 2 + 21);

  // Bar kesabaran di bagian bawah gelembung
  const barW = w - 20;
  const barH = adalahTerdepan ? 10 : 8;
  const barX = -barW / 2;
  const barY = h / 2 - barH - 7;

  ctx.fillStyle = '#e2e8f0';
  ctx.beginPath();
  ctx.roundRect(barX, barY, barW, barH, 5);
  ctx.fill();

  let warnaBar = '#38a169';
  if (rasio < 0.3) warnaBar = '#e53e3e';
  else if (rasio < 0.6) warnaBar = '#ecc94b';

  if (rasio > 0) {
    ctx.fillStyle = warnaBar;
    ctx.beginPath();
    ctx.roundRect(barX, barY, Math.max(4, barW * rasio), barH, 5);
    ctx.fill();
  }

  ctx.strokeStyle = 'rgba(0,0,0,0.22)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(barX, barY, barW, barH, 5);
  ctx.stroke();

  ctx.restore();
}
