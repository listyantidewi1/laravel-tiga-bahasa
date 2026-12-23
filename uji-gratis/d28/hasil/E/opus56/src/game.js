// Aturan permainan. Tidak menyentuh canvas maupun audio; kejadian dikirim lewat `kejadian`.
export const MINUMAN = [
  { nama: 'Es Teh', harga: '3.000' },
  { nama: 'Es Jeruk', harga: '5.000' },
  { nama: 'Kopi Susu', harga: '6.000' },
];
export const TANAH = 610;
export const NYAWA_AWAL = 3;
export const PEMBELI_PER_LEVEL = 5;
const SLOT_AWAL = 575;
const JARAK_SLOT = 122;
const MAKS_ANTRE = 6;
const LAMA_BUAT = 0.24;
const KUNCI = 'es-teh-ngebut.skor-tertinggi';

export const jedaDatang = (lv) => Math.max(0.7, 3.2 * 0.86 ** (lv - 1));
export const lamaSabar = (lv) => Math.max(3, 15 * 0.9 ** (lv - 1));

const KULIT = ['#f1c9a0', '#dca878', '#c68b59', '#a66d42', '#8a5633'];
const BAJU = ['#d8433b', '#2f7fc1', '#f2b632', '#3d9a62', '#8956a8', '#e87fa4', '#f4f0e6', '#2c4a63', '#ef7d32', '#25a5a0'];
const KEPALA = ['pendek', 'kerudung', 'peci', 'helm', 'topi', 'kuncir', 'keriting', 'caping', 'panjang', 'botak'];
const acak = (a) => a[Math.floor(Math.random() * a.length)];

function bacaTerbaik() {
  try { return Number(localStorage.getItem(KUNCI)) || 0; } catch { return 0; }
}
function simpanTerbaik(n) {
  try { localStorage.setItem(KUNCI, String(n)); } catch { /* penyimpanan diblokir: abaikan */ }
}

const pendengar = [];
export const kejadian = (fn) => pendengar.push(fn);
const kirim = (jenis, data = {}) => pendengar.forEach((fn) => fn(jenis, data));

export const s = {
  mode: 'judul', t: 0, tMode: 0, skor: 0, nyawa: NYAWA_AWAL, level: 1, terlayani: 0,
  antre: [], pergi: [], gelas: null, serahTertunda: false, tDatang: 0,
  terbaik: bacaTerbaik(), rekorBaru: false,
};

function pembeliBaru(x) {
  // Hindari warna baju dan gaya kepala yang sedang ada di antrean, jadi semua terlihat beda.
  const beda = (daftar, kunci) => acak(daftar.filter((v) => !s.antre.some((p) => p[kunci] === v)));
  const sabar = lamaSabar(s.level);
  return {
    x, y: TANAH, jalan: 0, tiba: false, diam: false,
    kulit: acak(KULIT), baju: beda(BAJU, 'baju'), kepala: beda(KEPALA, 'kepala'),
    aksen: acak(BAJU), celana: acak(['#34435c', '#5b4636', '#3b3b44', '#6d7f5a', '#7a4a5e']),
    motif: acak(['polos', 'garis', 'kancing', 'batik']), kacamata: Math.random() < 0.25,
    tas: Math.random() < 0.35, tinggi: 0.88 + Math.random() * 0.2, lebar: 0.9 + Math.random() * 0.28,
    fase: Math.random() * 6, pesan: Math.floor(Math.random() * 3), sabar, sabarMaks: sabar, nasib: null,
  };
}

function gantiMode(m) { s.mode = m; s.tMode = 0; }

export function keJudul() {
  s.antre = [];
  for (let i = 0; i < 4; i++) s.antre.push(pembeliBaru(SLOT_AWAL + 60 + i * 150));
  gantiMode('judul');
}

function mulai() {
  Object.assign(s, {
    skor: 0, nyawa: NYAWA_AWAL, level: 1, terlayani: 0, antre: [], pergi: [],
    gelas: null, serahTertunda: false, tDatang: jedaDatang(1), rekorBaru: false,
  });
  s.antre.push(pembeliBaru(1180)); // pembeli pertama sudah dekat, supaya langsung seru
  gantiMode('main');
  kirim('mulai');
}

function usir(p, nasib) {
  s.antre.splice(s.antre.indexOf(p), 1);
  p.nasib = nasib;
  p.sejakPergi = 0;
  s.pergi.push(p);
}

function kurangiNyawa(p, sebab) {
  usir(p, 'marah');
  s.nyawa--;
  kirim('salah', { p, sebab });
  if (s.nyawa > 0) return;
  s.rekorBaru = s.skor > s.terbaik;
  s.terbaik = Math.max(s.skor, s.terbaik);
  simpanTerbaik(s.terbaik);
  gantiMode('selesai');
  kirim('selesai');
}

function buat(jenis) {
  s.gelas = { jenis, isi: 0 };
  s.serahTertunda = false;
  kirim('buat', { jenis });
}

function serahkan() {
  if (!s.gelas) return kirim('info', { teks: 'Buat minuman dulu: 1, 2, atau 3' });
  if (s.gelas.isi < 1) { s.serahTertunda = true; return; } // diserahkan begitu gelas penuh
  const p = s.antre[0];
  if (!p || !p.tiba) return kirim('info', { teks: 'Tunggu pembeli sampai di meja' });
  const { jenis } = s.gelas;
  s.gelas = null;
  p.dapat = jenis;
  kirim('serah', { p, jenis });
  if (jenis !== p.pesan) return kurangiNyawa(p, 'Salah minuman!');

  const sisa = p.sabar / p.sabarMaks;
  const bonus = sisa > 0.5 ? Math.round((sisa - 0.5) * 20) : 0;
  s.skor += 10 + bonus;
  s.terlayani++;
  usir(p, 'senang');
  kirim('berhasil', { p, nilai: 10 + bonus, bonus });
  if (s.terlayani % PEMBELI_PER_LEVEL === 0) {
    s.level++;
    kirim('level', { level: s.level });
  }
}

export function tekan(kode) {
  if (kode === 'Enter' || kode === 'NumpadEnter') {
    if (s.mode === 'judul' || (s.mode === 'selesai' && s.tMode > 0.6)) mulai();
    else if (s.mode === 'jeda') gantiMode('main');
    return;
  }
  if (kode === 'KeyP' || kode === 'Escape') {
    if (s.mode === 'main') gantiMode('jeda');
    else if (s.mode === 'jeda') gantiMode('main');
    return;
  }
  if (s.mode !== 'main') return;
  const angka = /^(?:Digit|Numpad)([123])$/.exec(kode);
  if (angka) buat(Number(angka[1]) - 1);
  else if (kode === 'Space') serahkan();
}

function melangkah(p, tujuan, laju, dt) {
  const d = tujuan - p.x;
  const maju = Math.min(Math.abs(d), laju * dt);
  p.x += Math.sign(d) * maju;
  p.diam = maju < 0.01;
  if (!p.diam) p.jalan += maju / 16;
}

export function perbarui(dt) {
  s.tMode += dt;
  if (s.mode === 'jeda') return;
  s.t += dt;

  for (const p of s.pergi) {
    p.sejakPergi += dt;
    p.y = Math.min(p.y + 170 * dt, TANAH + 72);
    melangkah(p, -300, p.nasib === 'marah' ? 330 : 230, dt);
  }
  s.pergi = s.pergi.filter((p) => p.x > -80);
  if (s.mode !== 'main') { s.antre.forEach((p) => { p.diam = true; }); return; }

  if (s.gelas && s.gelas.isi < 1) {
    s.gelas.isi = Math.min(1, s.gelas.isi + dt / LAMA_BUAT);
    if (s.gelas.isi === 1 && s.serahTertunda) { s.serahTertunda = false; serahkan(); }
    if (s.mode !== 'main') return;
  }

  s.tDatang -= dt;
  if (!s.antre.length) s.tDatang = Math.min(s.tDatang, 0.4); // jangan biarkan warung kosong lama
  if (s.tDatang <= 0 && s.antre.length < MAKS_ANTRE) {
    s.antre.push(pembeliBaru(1340));
    s.tDatang = jedaDatang(s.level) * (0.85 + Math.random() * 0.3);
  }

  s.antre.forEach((p, i) => {
    const tujuan = SLOT_AWAL + i * JARAK_SLOT;
    melangkah(p, tujuan, 330, dt);
    if (Math.abs(p.x - tujuan) < 1) p.tiba = true;
    // Yang di belakang ikut hilang sabar, tapi lebih pelan karena belum gilirannya.
    if (p.tiba) p.sabar -= dt * (i === 0 ? 1 : 0.55);
  });
  for (const p of [...s.antre]) {
    if (p.sabar <= 0) kurangiNyawa(p, 'Kelamaan!');
    if (s.mode !== 'main') return;
  }
}
