// Keadaan dan aturan permainan.
import { W } from './gambar.js';
import { buatPembeli, Y_PULANG } from './pembeli.js';
import { bunyi, nyalakanSuara, gantiBisu } from './suara.js';
import { koin, teks, kepul, percik, updateEfek, bersihkanEfek } from './efek.js';

const KUNCI_REKOR = 'esTehNgebut.skorTertinggi';
export const X_DEPAN = 548; // posisi pembeli paling depan
const JARAK = 114; // jarak antar pembeli di antrean
const MAKS_ANTRE = 6;
const LAJU_JALAN = 360;
const PER_LEVEL = 5; // pembeli terlayani untuk naik level

function bacaRekor() {
  try { return Number(localStorage.getItem(KUNCI_REKOR)) || 0; } catch { return 0; }
}
function simpanRekor(n) {
  try { localStorage.setItem(KUNCI_REKOR, String(n)); } catch { /* localStorage tidak tersedia */ }
}

export const G = {
  mode: 'judul', // 'judul' | 'main' | 'tamat'
  t: 0, tMode: 0,
  skor: 0, rekor: bacaRekor(), rekorBaru: false,
  nyawa: 3, level: 1, terlayani: 0, beruntun: 0,
  antre: [], pulang: [],
  minuman: -1, // minuman yang sudah dibuat dan siap diserahkan (-1 = belum ada)
  tBuat: 9, tLevel: 9, tSalah: 9, tSukses: 9, tPesan: 9, pesan: '',
  tSpawn: 0, tLewat: 0.5, tKendaraan: 0,
  getar: 0, kilat: 0,
  kendaraan: [], bisu: false,
  PER_LEVEL,
};

// Makin tinggi level: kesabaran makin pendek, pembeli makin sering datang.
const sabarMaks = () => Math.max(4.5, 13 - (G.level - 1) * 1.2);
const jedaDatang = () => Math.max(1.1, 3.8 - (G.level - 1) * 0.38) * (0.75 + Math.random() * 0.5);

function datang(x = W + 70, pesanan = Math.floor(Math.random() * 3)) {
  const p = buatPembeli(x);
  p.pesanan = pesanan;
  p.sabarMaks = sabarMaks();
  G.antre.push(p);
}

function mulai() {
  Object.assign(G, {
    mode: 'main', tMode: 0, skor: 0, rekorBaru: false, nyawa: 3, level: 1, terlayani: 0, beruntun: 0,
    antre: [], pulang: [], minuman: -1, tBuat: 9, tLevel: 9, tSalah: 9, tSukses: 9, tPesan: 9,
    getar: 0, kilat: 0, tSpawn: 0.9,
  });
  bersihkanEfek();
  datang(1150, 0); // pembeli pertama selalu memesan es teh, sebagai pemanasan
  bunyi.mulai();
}

function tamat() {
  G.mode = 'tamat';
  G.tMode = 0;
  G.minuman = -1;
  G.rekorBaru = G.skor > G.rekor;
  if (G.rekorBaru) G.rekor = G.skor;
  simpanRekor(G.rekor);
  setTimeout(() => bunyi.tamat(), 450);
}

function beriPesan(isi) {
  G.pesan = isi;
  G.tPesan = 0;
  bunyi.kosong();
}

function gagal(p, alasan) {
  const i = G.antre.indexOf(p);
  if (i >= 0) G.antre.splice(i, 1);
  Object.assign(p, { status: 'marah', tunda: 0.55, laju: 330, jalan: false });
  G.pulang.push(p);
  G.nyawa -= 1;
  G.beruntun = 0;
  G.getar = 0.5;
  G.kilat = 0.4;
  G.tSalah = 0;
  bunyi.salah();
  kepul(p.x, p.y - 190 * p.tinggi, '#e63946', 9);
  teks(alasan, p.x, p.y - 240 * p.tinggi, '#ff5a5a', 30);
  teks('-1 nyawa', 1000, 90, '#ff5a5a', 22);
  if (G.nyawa <= 0) tamat();
}

function buat(j) {
  G.minuman = j;
  G.tBuat = 0;
  bunyi.buat(j);
  percik(135 + j * 50, 440, ['#ffffff', '#bde0fe'], 5, 120);
}

function serahkan() {
  if (G.minuman < 0) { beriPesan('Buat minuman dulu: tekan 1, 2, atau 3'); return; }
  const p = G.antre[0];
  if (!p || p.jalan) { beriPesan('Tunggu, pembeli belum sampai di depan'); return; }
  const j = G.minuman;
  G.minuman = -1;
  if (p.pesanan !== j) { gagal(p, 'Salah minuman!'); return; }

  const cepat = p.sabar > 0.65;
  G.beruntun += 1;
  const poin = 10 + Math.round(Math.max(0, p.sabar) * 10) + Math.min(G.beruntun - 1, 5) * 2;
  G.skor += poin;
  G.terlayani += 1;
  G.tSukses = 0;
  G.antre.shift();
  Object.assign(p, { status: 'senang', memegang: j, tunda: 0.35, laju: 400, jalan: false });
  G.pulang.push(p);
  koin(p.x - 30, p.y - 120, p.y + 20, cepat ? 7 : 4);
  teks(`+${poin}`, p.x, p.y - 235 * p.tinggi, '#ffe066', 34);
  if (cepat) teks('CEPAT!', p.x, p.y - 275 * p.tinggi, '#7cf5b5', 24);
  else if (G.beruntun >= 3) teks(`${G.beruntun}x beruntun`, p.x, p.y - 275 * p.tinggi, '#ffb347', 20);
  bunyi.berhasil(cepat);
  if (G.terlayani % PER_LEVEL === 0) {
    G.level += 1;
    G.tLevel = 0;
    bunyi.naikLevel();
    percik(W / 2, 250, ['#ffd166', '#ef476f', '#06d6a0', '#118ab2', '#ffffff'], 46, 520);
  }
}

const ANGKA = { Digit1: 0, Digit2: 1, Digit3: 2, Numpad1: 0, Numpad2: 1, Numpad3: 2 };

export function tombol(kode, huruf) {
  nyalakanSuara();
  if (kode === 'KeyM') { G.bisu = gantiBisu(); return; }
  const enter = kode === 'Enter' || kode === 'NumpadEnter';
  if (G.mode === 'judul') {
    if (enter) mulai();
  } else if (G.mode === 'tamat') {
    if (enter && G.tMode > 0.8) mulai();
  } else {
    const j = ANGKA[kode] ?? { 1: 0, 2: 1, 3: 2 }[huruf];
    if (j !== undefined) buat(j);
    else if (kode === 'Space' || huruf === ' ') serahkan();
  }
}

const WARNA_KENDARAAN = ['#e63946', '#3d6fb4', '#f2c14e', '#2a9d8f', '#f5f5f5', '#8e6bbf', '#ff7b54', '#3a3a44'];
function tambahKendaraan() {
  const jauh = Math.random() < 0.5;
  const laju = 190 + Math.random() * 150;
  G.kendaraan.push({
    x: jauh ? W + 150 : -150,
    y: jauh ? 442 : 484,
    v: jauh ? -laju : laju,
    skala: jauh ? 0.8 : 1,
    jenis: Math.random() < 0.55 ? 'motor' : Math.random() < 0.5 ? 'mobil' : 'angkot',
    warna: WARNA_KENDARAAN[Math.floor(Math.random() * WARNA_KENDARAAN.length)],
  });
}

export function update(dt) {
  G.t += dt; G.tMode += dt;
  G.tBuat += dt; G.tLevel += dt; G.tSalah += dt; G.tSukses += dt; G.tPesan += dt;
  G.getar = Math.max(0, G.getar - dt);
  G.kilat = Math.max(0, G.kilat - dt);

  G.tKendaraan -= dt;
  if (G.tKendaraan <= 0) { G.tKendaraan = 1.2 + Math.random() * 3; tambahKendaraan(); }
  for (const k of G.kendaraan) k.x += k.v * dt;
  G.kendaraan = G.kendaraan.filter((k) => k.x > -220 && k.x < W + 220);
  updateEfek(dt);

  if (G.mode === 'judul') {
    // orang lalu-lalang di layar judul
    G.tLewat -= dt;
    if (G.tLewat <= 0) {
      G.tLewat = 1.6 + Math.random() * 2.2;
      const p = buatPembeli(W + 70);
      Object.assign(p, { status: 'lewat', y: Y_PULANG, laju: 140 + Math.random() * 130 });
      G.pulang.push(p);
    }
  }

  if (G.mode === 'main') {
    G.tSpawn -= dt;
    if (G.tSpawn <= 0 && G.antre.length < MAKS_ANTRE) { datang(); G.tSpawn = jedaDatang(); }
    G.antre.forEach((p, i) => {
      const tx = X_DEPAN + i * JARAK;
      if (p.x > tx + 0.5) {
        p.x = Math.max(tx, p.x - LAJU_JALAN * dt);
        p.jalan = true;
        p.fase += dt * 13;
      } else {
        p.jalan = false;
      }
      // kesabaran terus berkurang; yang paling depan berkurang paling cepat
      const laju = i === 0 && !p.jalan ? 1 : 0.3;
      p.sabar -= (dt * laju) / p.sabarMaks;
    });
    for (const p of [...G.antre]) {
      if (p.sabar <= 0 && G.mode === 'main') gagal(p, 'Kelamaan!');
    }
  } else {
    for (const p of G.antre) p.jalan = false;
  }

  for (const p of G.pulang) {
    if (p.status !== 'lewat') p.y += (Y_PULANG - p.y) * Math.min(1, dt * 7);
    if (p.tunda > 0) {
      p.tunda -= dt;
      if (p.tunda <= 0) p.arah = 1; // berbalik lalu pergi ke kanan
    } else {
      p.jalan = true;
      p.fase += dt * 14;
      p.x += p.arah * p.laju * dt;
    }
  }
  G.pulang = G.pulang.filter((p) => p.x > -130 && p.x < W + 130);
}
