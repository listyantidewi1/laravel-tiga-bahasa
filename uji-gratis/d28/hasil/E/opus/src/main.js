// Es Teh Ngebut — game warung minuman. Semua digambar dengan canvas 2D.
import {
  W, H, MINUMAN, kotak, teks, gambarLatar, gambarGelas, gambarOrang, gambarGelembung,
  gambarWarungBelakang, gambarWarungDepan, gambarKendaraan, gambarHati, gambarKoin,
} from './gambar.js';
import { aktifkanSuara, suara } from './suara.js';

const kanvas = document.createElement('canvas');
kanvas.width = W;
kanvas.height = H;
kanvas.style.cssText = 'width:100%;height:100%;object-fit:contain;display:block';
document.body.appendChild(kanvas);
const ctx = kanvas.getContext('2d');

const KUNCI_SKOR = 'esTehNgebut.skorTertinggi';
const DEPAN_X = 712;
const JARAK = 100;
const LANTAI_Y = 548;
const LAJUR_PERGI_Y = 600;
const MAKS_ANTRE = 7;
const NYAWA_AWAL = 3;
const PER_LEVEL = 5;

const KULIT = ['#f1c27d', '#e0ac69', '#c68642', '#8d5524', '#ffdbac', '#d29b6c'];
const BAJU = ['#e63946', '#457b9d', '#2a9d8f', '#f4a261', '#6a4c93', '#ff6f91', '#3d5a80', '#81b29a', '#e9c46a', '#ef476f', '#118ab2', '#8d99ae'];
const CELANA = ['#264653', '#3d405b', '#5c4033', '#1d3557', '#6b705c', '#22223b'];
const RAMBUT = ['#2b1d0e', '#4a2f1b', '#141414', '#7a4a24', '#3b2a20'];
const AKSESORI = ['#e76f51', '#8ecae6', '#ffb4a2', '#b5838d', '#90be6d', '#577590', '#f6bd60', '#cdb4db'];

const pilih = (arr) => arr[Math.floor(Math.random() * arr.length)];

let skorTertinggi = 0;
try { skorTertinggi = Number(localStorage.getItem(KUNCI_SKOR)) || 0; } catch { /* tanpa localStorage */ }

let keadaan = 'judul'; // 'judul' | 'main' | 'selesai'
let waktu = 0;
let waktuSelesai = 0;
let idBerikut = 1;
let gayaTerakhir = -1;
let game = gameBaru();
const efek = { partikel: [], koin: [], tulisan: [], getar: 0, kilat: 0, banner: null };
const kendaraan = [];
let timerKendaraan = 1;

const penjual = {
  x: 960, y: 512, arah: 0, mood: 'senang', bergerak: false, fase: 0, id: 99, celemek: true, ikatKepala: true,
  rupa: { kulit: '#d9a066', baju: '#fdfdfd', celana: '#333', rambut: '#1d140c', gaya: 0, aksesori: '#e63946', tinggi: 1.04, lebar: 1.1, kacamata: false, motif: 0 },
};

function gameBaru() {
  return {
    skor: 0, nyawa: NYAWA_AWAL, level: 1, terlayani: 0, pembeli: [],
    minuman: null, isi: 0, timerSpawn: 0.6, kocok: [0, 0, 0], gerakPenjual: 0, rekorBaru: false,
  };
}

function sabarMaks() { return Math.max(6, 17 - (game.level - 1) * 1.6); }
function jedaSpawn() { return Math.max(1.3, 4.2 - (game.level - 1) * 0.42); }
function antrean() { return game.pembeli.filter((p) => p.status !== 'pergi'); }

function rupaAcak() {
  let gaya = Math.floor(Math.random() * 6);
  if (gaya === gayaTerakhir) gaya = (gaya + 1 + Math.floor(Math.random() * 5)) % 6;
  gayaTerakhir = gaya;
  return {
    kulit: pilih(KULIT), baju: pilih(BAJU), celana: pilih(CELANA), rambut: pilih(RAMBUT), gaya,
    aksesori: pilih(AKSESORI), tinggi: 0.86 + Math.random() * 0.2, lebar: 0.88 + Math.random() * 0.3,
    kacamata: Math.random() < 0.25, rok: (gaya === 1 || gaya === 2) && Math.random() < 0.6,
    motif: Math.floor(Math.random() * 3), nomor: 1 + Math.floor(Math.random() * 99),
  };
}

function datangkanPembeli() {
  const s = sabarMaks();
  game.pembeli.push({
    id: idBerikut++, x: -60, y: LANTAI_Y, tujuanX: DEPAN_X, arah: 1, status: 'antri', mood: 'biasa',
    pesanan: Math.floor(Math.random() * 3), sabar: s, sabarMaks: s, rupa: rupaAcak(), bergerak: true,
    fase: Math.random() * 6, bawa: null,
  });
}

function mulai() {
  game = gameBaru();
  keadaan = 'main';
  efek.partikel.length = 0;
  efek.koin.length = 0;
  efek.tulisan.length = 0;
  efek.banner = { str: 'Buka warung!', umur: 1.6 };
  suara.mulai();
}

function selesaikan() {
  keadaan = 'selesai';
  waktuSelesai = 0;
  if (game.skor > skorTertinggi) {
    skorTertinggi = game.skor;
    game.rekorBaru = true;
  }
  try { localStorage.setItem(KUNCI_SKOR, String(skorTertinggi)); } catch { /* abaikan */ }
  for (const p of antrean()) { p.status = 'pergi'; p.arah = -1; p.mood = 'marah'; }
  game.minuman = null;
  suara.gameOver();
}

function tulis(str, x, y, warna = '#fff', ukuran = 26) {
  efek.tulisan = efek.tulisan.filter((s) => s.str !== str);
  efek.tulisan.push({ str, x, y, warna, ukuran, umur: 1.3, maks: 1.3 });
}

function pembeliPergiMarah(p, alasan) {
  p.status = 'pergi';
  p.mood = 'marah';
  p.arah = -1;
  game.nyawa -= 1;
  efek.getar = 0.45;
  efek.kilat = 0.35;
  suara.salah();
  tulis(alasan, p.x, p.y - 210, '#ff5c5c', 28);
  for (let i = 0; i < 12; i++) {
    efek.partikel.push({
      x: p.x, y: p.y - 150, vx: (Math.random() - 0.5) * 220, vy: -Math.random() * 180 - 40,
      umur: 0.7, maks: 0.7, warna: i % 2 ? '#777' : '#aaa', r: 6 + Math.random() * 6, g: -60,
    });
  }
  if (game.nyawa <= 0) selesaikan();
}

function buatMinuman(jenis) {
  game.minuman = jenis;
  game.isi = 0;
  game.kocok[jenis] = 0.3;
  game.gerakPenjual = 0.35;
  suara.tuang(jenis);
}

function serahkan() {
  if (game.minuman == null) {
    tulis('Buat minumannya dulu! (1/2/3)', 880, 380, '#ffe08a', 22);
    suara.tolak();
    return;
  }
  const p = antrean()[0];
  if (!p || Math.abs(p.x - p.tujuanX) > 6) {
    tulis('Belum ada pembeli di depan', 880, 380, '#ffe08a', 22);
    suara.tolak();
    return;
  }
  const jenis = game.minuman;
  game.minuman = null;
  if (p.pesanan !== jenis) {
    pembeliPergiMarah(p, `Salah! Aku pesan ${MINUMAN[p.pesanan].nama}`);
    return;
  }
  const frac = Math.max(0, p.sabar / p.sabarMaks);
  const bonus = Math.round(frac * 10);
  const poin = 10 + bonus;
  game.skor += poin;
  game.terlayani += 1;
  p.status = 'pergi';
  p.mood = 'senang';
  p.arah = -1;
  p.bawa = jenis;
  suara.berhasil();
  setTimeout(() => suara.koin(), 120);
  tulis(`+${poin}`, p.x, p.y - 220, '#ffd23f', 34);
  if (frac > 0.6) tulis('Cepat! Bonus +' + bonus, p.x + 10, p.y - 255, '#7dffb0', 22);
  const jumlahKoin = 3 + Math.round(frac * 4);
  for (let i = 0; i < jumlahKoin; i++) {
    efek.koin.push({
      x: p.x + 40, y: 420, vx: (Math.random() - 0.3) * 260, vy: -380 - Math.random() * 260,
      putar: Math.random() * 6, umur: 1.4, lantai: LANTAI_Y + 20 + Math.random() * 40, pantul: 0,
    });
  }
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    efek.partikel.push({
      x: p.x, y: p.y - 190, vx: Math.cos(a) * 160, vy: Math.sin(a) * 160, umur: 0.5, maks: 0.5,
      warna: '#fff3a0', r: 4, g: 0, bintang: true,
    });
  }
  if (game.terlayani % PER_LEVEL === 0) {
    game.level += 1;
    efek.banner = { str: `LEVEL ${game.level}!`, sub: 'Pembeli makin rame & makin nggak sabar', umur: 2 };
    setTimeout(() => suara.naikLevel(), 350);
  }
}

// ---------- Masukan ----------
window.addEventListener('keydown', (e) => {
  aktifkanSuara();
  const enter = e.key === 'Enter' || e.code === 'NumpadEnter';
  const spasi = e.code === 'Space' || e.key === ' ';
  if (spasi || enter) e.preventDefault();
  if (e.repeat) return;
  if (keadaan === 'judul') {
    if (enter) mulai();
  } else if (keadaan === 'main') {
    if (e.key === '1' || e.key === '2' || e.key === '3') buatMinuman(Number(e.key) - 1);
    else if (spasi) serahkan();
  } else if (keadaan === 'selesai') {
    if (enter && waktuSelesai > 0.8) mulai();
  }
});
window.addEventListener('pointerdown', aktifkanSuara);

// ---------- Pembaruan ----------
function perbaruiPembeli(dt) {
  antrean().forEach((p, i) => { p.tujuanX = DEPAN_X - i * JARAK; });
  for (const p of game.pembeli) {
    if (p.status === 'pergi') {
      p.x += p.arah * 230 * dt;
      p.y += (LAJUR_PERGI_Y - p.y) * Math.min(1, dt * 4);
      p.bergerak = true;
    } else {
      const d = p.tujuanX - p.x;
      if (Math.abs(d) > 1) {
        p.x += Math.sign(d) * Math.min(Math.abs(d), 240 * dt);
        p.bergerak = true;
      } else {
        p.x = p.tujuanX;
        p.bergerak = false;
        p.tiba = true;
      }
      p.mood = p.sabar / p.sabarMaks < 0.35 ? 'cemas' : 'biasa';
    }
    if (p.bergerak) p.fase += dt * 11;
  }
  game.pembeli = game.pembeli.filter((p) => !(p.status === 'pergi' && p.x < -120));
}

function perbaruiMain(dt) {
  game.timerSpawn -= dt;
  if (game.timerSpawn <= 0) {
    if (antrean().length < MAKS_ANTRE) datangkanPembeli();
    game.timerSpawn = jedaSpawn() * (0.75 + Math.random() * 0.5);
  }
  for (const p of antrean()) {
    if (!p.tiba) continue; // kesabaran mulai berkurang setelah pembeli sampai di antrean
    p.sabar -= dt;
    if (p.sabar <= 0) {
      pembeliPergiMarah(p, 'Kelamaan!');
      if (keadaan !== 'main') return;
    }
  }
  if (game.minuman != null) game.isi = Math.min(1, game.isi + dt / 0.35);
  for (let i = 0; i < 3; i++) game.kocok[i] = Math.max(0, game.kocok[i] - dt);
  game.gerakPenjual = Math.max(0, game.gerakPenjual - dt);
}

function perbaruiEfek(dt) {
  for (const q of efek.partikel) {
    q.x += q.vx * dt; q.y += q.vy * dt; q.vy += q.g * dt; q.umur -= dt;
  }
  efek.partikel = efek.partikel.filter((q) => q.umur > 0);
  for (const k of efek.koin) {
    k.x += k.vx * dt; k.y += k.vy * dt; k.vy += 1100 * dt; k.putar += dt * 12; k.umur -= dt;
    if (k.y > k.lantai && k.vy > 0 && k.pantul < 2) { k.y = k.lantai; k.vy *= -0.45; k.vx *= 0.7; k.pantul++; }
  }
  efek.koin = efek.koin.filter((k) => k.umur > 0);
  for (const s of efek.tulisan) { s.y -= 50 * dt; s.umur -= dt; }
  efek.tulisan = efek.tulisan.filter((s) => s.umur > 0);
  efek.getar = Math.max(0, efek.getar - dt);
  efek.kilat = Math.max(0, efek.kilat - dt);
  if (efek.banner) { efek.banner.umur -= dt; if (efek.banner.umur <= 0) efek.banner = null; }
}

function perbaruiKendaraan(dt) {
  timerKendaraan -= dt;
  if (timerKendaraan <= 0) {
    const arah = Math.random() < 0.5 ? 1 : -1;
    const motor = Math.random() < 0.65;
    kendaraan.push({
      jenis: motor ? 'motor' : 'mobil', arah, x: arah > 0 ? -160 : W + 160, y: arah > 0 ? 668 : 712,
      kec: motor ? 260 + Math.random() * 140 : 200 + Math.random() * 100, warna: pilih(['#d62828', '#1d6fa5', '#f4f4f4', '#2b2b2b', '#e9a23b', '#6a994e']),
      warnaBaju: pilih(BAJU), warnaHelm: pilih(['#222', '#e63946', '#fff', '#ffb703', '#2a9d8f']),
    });
    timerKendaraan = 1.8 + Math.random() * 3.5;
  }
  for (const k of kendaraan) k.x += k.arah * k.kec * dt;
  for (let i = kendaraan.length - 1; i >= 0; i--) if (kendaraan[i].x < -200 || kendaraan[i].x > W + 200) kendaraan.splice(i, 1);
}

function perbarui(dt) {
  waktu += dt;
  perbaruiKendaraan(dt);
  perbaruiEfek(dt);
  if (keadaan === 'main') perbaruiMain(dt);
  if (keadaan !== 'judul') perbaruiPembeli(dt);
  if (keadaan === 'selesai') waktuSelesai += dt;
  penjual.bergerak = false;
  penjual.lenganKanan = game.gerakPenjual > 0 ? -1.6 + Math.sin(waktu * 30) * 0.3 : Math.sin(waktu * 1.5) * 0.05;
  penjual.mood = keadaan === 'selesai' ? 'cemas' : 'senang';
}

// ---------- Gambar ----------
function gambarDunia() {
  gambarLatar(ctx, waktu);
  gambarWarungBelakang(ctx, waktu);
  gambarOrang(ctx, penjual, waktu);
  gambarWarungDepan(ctx, waktu, keadaan === 'judul' ? null : game);
  const urut = [...game.pembeli].sort((a, b) => a.y - b.y || a.x - b.x);
  if (keadaan === 'judul') urut.length = 0;
  for (const p of urut) gambarOrang(ctx, p, waktu);
  for (const p of urut) {
    if (p.status === 'pergi') continue;
    gambarGelembung(ctx, p.x, p.y - 178 * p.rupa.tinggi - 8, p.pesanan, p.sabar / p.sabarMaks, waktu);
  }
  for (const k of kendaraan) gambarKendaraan(ctx, k, waktu);
}

function gambarEfek() {
  for (const q of efek.partikel) {
    ctx.globalAlpha = Math.max(0, q.umur / q.maks);
    ctx.fillStyle = q.warna;
    ctx.beginPath();
    if (q.bintang) {
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2 + waktu * 4;
        const r = i % 2 ? q.r : q.r * 2.4;
        ctx.lineTo(q.x + Math.cos(a) * r, q.y + Math.sin(a) * r);
      }
    } else {
      ctx.arc(q.x, q.y, q.r, 0, Math.PI * 2);
    }
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const k of efek.koin) {
    ctx.globalAlpha = Math.min(1, k.umur * 2);
    gambarKoin(ctx, k.x, k.y, k.putar);
  }
  ctx.globalAlpha = 1;
  for (const s of efek.tulisan) {
    ctx.globalAlpha = Math.min(1, s.umur / 0.4);
    const sk = 1 + Math.max(0, s.umur - s.maks + 0.15) * 3;
    teks(ctx, s.str, s.x, s.y, s.ukuran * sk, s.warna, { garis: '#1a1a1a' });
  }
  ctx.globalAlpha = 1;
}

function gambarHUD() {
  ctx.fillStyle = 'rgba(20,30,40,0.72)';
  kotak(ctx, 18, 16, 340, 112, 16);
  ctx.fill();
  teks(ctx, 'SKOR', 38, 40, 16, '#9bd1e5', { rata: 'left' });
  teks(ctx, String(game.skor), 38, 74, 40, '#ffd23f', { rata: 'left' });
  teks(ctx, `LEVEL ${game.level}`, 200, 40, 18, '#fff', { rata: 'left' });
  for (let i = 0; i < NYAWA_AWAL; i++) gambarHati(ctx, 212 + i * 34, 66, 1.5, i < game.nyawa);
  const kemajuan = (game.terlayani % PER_LEVEL) / PER_LEVEL;
  ctx.fillStyle = 'rgba(255,255,255,0.15)';
  kotak(ctx, 38, 104, 300, 10, 5);
  ctx.fill();
  ctx.fillStyle = '#7dffb0';
  if (kemajuan > 0) { kotak(ctx, 38, 104, 300 * kemajuan, 10, 5); ctx.fill(); }
  teks(ctx, `Terlayani: ${game.terlayani}`, 338, 92, 13, '#cfe', { rata: 'right', tebal: 400 });

  // petunjuk tombol
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  kotak(ctx, 330, 688, 620, 28, 14);
  ctx.fill();
  teks(ctx, '[1] Es Teh   [2] Es Jeruk   [3] Kopi Susu   [Spasi] Serahkan', 640, 702, 16, '#fff', { tebal: 600 });

  if (efek.banner) {
    const b = efek.banner;
    const a = Math.min(1, b.umur * 2.5);
    ctx.globalAlpha = a;
    const sk = 1 + Math.max(0, b.umur - 1.6) * 0.8;
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    kotak(ctx, 390, 130, 500, b.sub ? 110 : 80, 20);
    ctx.fill();
    teks(ctx, b.str, 640, 170, 52 * Math.min(sk, 1.4), '#ffd23f', { garis: '#7a3b00', tebalGaris: 8 });
    if (b.sub) teks(ctx, b.sub, 640, 218, 18, '#fff', { tebal: 600 });
    ctx.globalAlpha = 1;
  }
}

function gambarJudul() {
  ctx.fillStyle = 'rgba(10,20,30,0.55)';
  ctx.fillRect(0, 0, W, H);
  const bob = Math.sin(waktu * 2.2) * 6;
  ctx.save();
  ctx.translate(640, 190 + bob);
  ctx.rotate(Math.sin(waktu * 1.3) * 0.02);
  teks(ctx, 'ES TEH', 0, -40, 96, '#ffd23f', { garis: '#7a3b00', tebalGaris: 14 });
  teks(ctx, 'NGEBUT!', 0, 52, 96, '#ff9417', { garis: '#7a3b00', tebalGaris: 14 });
  ctx.restore();
  MINUMAN.forEach((m, i) => {
    const x = 470 + i * 170;
    gambarGelas(ctx, x, 420 + Math.sin(waktu * 3 + i) * 5, i, 1.3, 1, waktu);
    teks(ctx, `[${i + 1}] ${m.nama}`, x, 446, 20, '#fff', { garis: '#000', tebalGaris: 4 });
  });
  teks(ctx, 'Layani pembeli secepat mungkin! Buat minuman (1/2/3), serahkan dengan SPASI.', 640, 500, 20, '#fff', { garis: '#000', tebalGaris: 4, tebal: 600 });
  teks(ctx, 'Salah minuman atau kelamaan = pembeli kabur & nyawa berkurang.', 640, 530, 18, '#ffd6d6', { garis: '#000', tebalGaris: 4, tebal: 600 });
  if (Math.floor(waktu * 2) % 2 === 0) {
    teks(ctx, 'Tekan ENTER untuk mulai', 640, 590, 36, '#7dffb0', { garis: '#073b2a', tebalGaris: 7 });
  }
  teks(ctx, `Skor tertinggi: ${skorTertinggi}`, 640, 640, 20, '#ffd23f', { garis: '#000', tebalGaris: 4 });
}

function gambarSelesai() {
  const a = Math.min(1, waktuSelesai * 2);
  ctx.fillStyle = `rgba(15,10,20,${0.65 * a})`;
  ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = a;
  ctx.fillStyle = 'rgba(255,247,232,0.97)';
  kotak(ctx, 390, 150, 500, 400, 26);
  ctx.fill();
  ctx.strokeStyle = '#e63946';
  ctx.lineWidth = 6;
  kotak(ctx, 400, 160, 480, 380, 20);
  ctx.stroke();
  teks(ctx, 'WARUNG TUTUP!', 640, 215, 50, '#e63946', { garis: '#5a0d14', tebalGaris: 4 });
  teks(ctx, 'Pembeli pada kabur...', 640, 258, 20, '#6b4a3a', { tebal: 600 });
  teks(ctx, 'Skor', 640, 300, 20, '#6b4a3a');
  teks(ctx, String(game.skor), 640, 345, 60, '#264653');
  teks(ctx, `Skor tertinggi: ${skorTertinggi}`, 640, 400, 24, '#b5651d');
  teks(ctx, `Level ${game.level} · ${game.terlayani} pembeli terlayani`, 640, 432, 18, '#6b4a3a', { tebal: 600 });
  if (game.rekorBaru && game.skor > 0) {
    const s = 1 + Math.sin(waktu * 6) * 0.06;
    teks(ctx, 'REKOR BARU!', 640, 470, 28 * s, '#ff9417', { garis: '#7a3b00', tebalGaris: 4 });
  }
  if (waktuSelesai > 0.8 && Math.floor(waktu * 2) % 2 === 0) {
    teks(ctx, 'Tekan ENTER untuk main lagi', 640, 512, 24, '#2a9d8f');
  }
  ctx.globalAlpha = 1;
}

function gambar() {
  ctx.save();
  if (efek.getar > 0) {
    const k = 14 * (efek.getar / 0.45);
    ctx.translate((Math.random() - 0.5) * k * 2, (Math.random() - 0.5) * k * 2);
  }
  gambarDunia();
  gambarEfek();
  ctx.restore();
  if (efek.kilat > 0) {
    ctx.fillStyle = `rgba(255,40,40,${(efek.kilat / 0.35) * 0.3})`;
    ctx.fillRect(0, 0, W, H);
  }
  if (keadaan === 'judul') gambarJudul();
  else {
    gambarHUD();
    if (keadaan === 'selesai') gambarSelesai();
  }
}

// Pintu kecil untuk pengujian otomatis (hanya baca keadaan).
window.esTehNgebut = { get keadaan() { return keadaan; }, get game() { return game; } };

let terakhir = performance.now();
function putaran(now) {
  const dt = Math.min(0.05, Math.max(0, (now - terakhir) / 1000));
  terakhir = now;
  perbarui(dt);
  gambar();
  requestAnimationFrame(putaran);
}
requestAnimationFrame(putaran);
