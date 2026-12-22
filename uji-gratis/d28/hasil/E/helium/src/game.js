import {
  LEBAR,
  TINGGI,
  MENU,
  MAKS_NYAWA,
  MAKS_ANTREAN,
  PEMBELI_PER_LEVEL,
  SKOR_DASAR,
  BONUS_CEPAT_MAKS,
  AMBANG_CEPAT,
  POSISI_ANTREAN_X,
  POSISI_PERGI_KANAN_X,
  POSISI_SERAH_X,
  POSISI_SERAH_Y,
  hitungKesabaranLevel,
  hitungJedaMunculLevel,
} from './konstanta.js';
import { buatPembeli, rasioKesabaran } from './pembeli.js';
import { gambarDunia, areaTombolKlik } from './gambar.js';
import { suara } from './suara.js';
import { muatSkorTertinggi, simpanSkorTertinggi } from './penyimpanan.js';

export function jalankanGame(kanvas) {
  kanvas.width = LEBAR;
  kanvas.height = TINGGI;
  const ctx = kanvas.getContext('2d');

  const state = {
    mode: 'judul', // 'judul' | 'main' | 'gameover'
    waktu: 0,
    skor: 0,
    skorTertinggi: muatSkorTertinggi(),
    rekorBaru: false,
    level: 1,
    terlayani: 0,
    nyawa: MAKS_NYAWA,
    antrean: [],
    pembeliKeluar: [],
    partikel: [],
    teksMelayang: [],
    kendaraan: [],
    minumanAktif: null,
    animMinuman: 0,
    animSerah: 0,
    jedaMuncul: 0.15,
    jedaKendaraan: 1.5,
    layarGetar: 0,
    kilatMerah: 0,
    bannerLevelTimer: 0,
    ekspresiPenjual: 'biasa',
    ekspresiTimer: 0,
  };

  // Isi beberapa pembeli hiasan di layar judul agar dunia terlihat hidup
  function isiDemoJudul() {
    state.antrean = [];
    state.pembeliKeluar = [];
    for (let i = 0; i < 3; i++) {
      const p = buatPembeli(1, 16, i);
      p.x = POSISI_ANTREAN_X[i];
      p.targetX = POSISI_ANTREAN_X[i];
      p.sedangMelangkah = false;
      p.tampilGelembung = 1;
      state.antrean.push(p);
    }
  }
  isiDemoJudul();

  // Tambah satu kendaraan awal agar jalan hidup
  state.kendaraan.push(buatKendaraanAcak(320));

  function mulaiMain() {
    suara.bukaKunci();
    suara.mulai();

    state.mode = 'main';
    state.skor = 0;
    state.rekorBaru = false;
    state.level = 1;
    state.terlayani = 0;
    state.nyawa = MAKS_NYAWA;
    state.antrean = [];
    state.pembeliKeluar = [];
    state.partikel = [];
    state.teksMelayang = [];
    state.minumanAktif = null;
    state.animMinuman = 0;
    state.animSerah = 0;
    state.jedaMuncul = 1.6;
    state.layarGetar = 0;
    state.kilatMerah = 0;
    state.bannerLevelTimer = 0;
    state.ekspresiPenjual = 'biasa';
    state.ekspresiTimer = 0;

    // Munculkan 2 pembeli pertama langsung agar dalam ~2-3 detik sudah siap dilayani
    const p1 = buatPembeli(1, hitungKesabaranLevel(1), 0);
    p1.x = POSISI_ANTREAN_X[0] + 240;
    p1.tampilGelembung = 0.6;
    state.antrean.push(p1);

    const p2 = buatPembeli(1, hitungKesabaranLevel(1), 1);
    p2.x = POSISI_ANTREAN_X[1] + 460;
    state.antrean.push(p2);

    rapikanTargetAntrean();
  }

  function rapikanTargetAntrean() {
    state.antrean.forEach((p, idx) => {
      p.targetX = POSISI_ANTREAN_X[idx] ?? POSISI_ANTREAN_X[POSISI_ANTREAN_X.length - 1];
    });
  }

  function buatKendaraanAcak(xOverride = null) {
    const arah = Math.random() < 0.5 ? 1 : -1;
    const jenis = Math.random() < 0.58 ? 'motor' : 'mobil';
    const warnaPool = ['#e53e3e', '#3182ce', '#38a169', '#d69e2e', '#805ad5', '#dd6b20', '#718096'];
    const helmPool = ['#edf2f7', '#ecc94b', '#2b6cb0', '#c53030', '#1a202c'];
    return {
      jenis,
      arah,
      x: xOverride !== null ? xOverride : (arah === 1 ? -110 : LEBAR + 110),
      y: arah === 1 ? 604 : 646,
      kecepatan: (jenis === 'motor' ? 190 : 155) + Math.random() * 110,
      warna: warnaPool[Math.floor(Math.random() * warnaPool.length)],
      warnaHelm: helmPool[Math.floor(Math.random() * helmPool.length)],
    };
  }

  function buatMinuman(indeks) {
    if (state.mode !== 'main') return;
    const menu = MENU[indeks];
    if (!menu) return;
    state.minumanAktif = menu.id;
    state.animMinuman = 0;
    state.animSerah = 0;
    suara.buatMinuman(indeks);

    // Percikan es batu kecil saat membuat minuman
    for (let i = 0; i < 7; i++) {
      const sudut = -Math.PI * (0.2 + Math.random() * 0.6);
      const laju = 70 + Math.random() * 90;
      state.partikel.push({
        jenis: 'es',
        x: POSISI_SERAH_X + (Math.random() - 0.5) * 18,
        y: POSISI_SERAH_Y - 12,
        vx: Math.cos(sudut) * laju,
        vy: Math.sin(sudut) * laju - 40,
        gravitasi: 360,
        ukuran: 5 + Math.random() * 5,
        rotasi: Math.random() * Math.PI,
        vRot: (Math.random() - 0.5) * 8,
        umur: 0.45 + Math.random() * 0.2,
        umurMaks: 0.65,
      });
    }
  }

  function serahkanMinuman() {
    if (state.mode !== 'main') return;
    if (!state.minumanAktif) {
      suara.kosong();
      tambahTeks('Tekan 1 / 2 / 3 dulu!', POSISI_SERAH_X + 20, POSISI_SERAH_Y - 68, '#fefcbf', 20);
      return;
    }
    if (state.antrean.length === 0) {
      suara.kosong();
      tambahTeks('Belum ada pembeli', POSISI_SERAH_X + 20, POSISI_SERAH_Y - 68, '#e2e8f0', 20);
      return;
    }

    const pembeli = state.antrean[0];
    const diberikan = state.minumanAktif;
    state.minumanAktif = null;
    state.animSerah = 0.01;

    if (diberikan === pembeli.pesanan) {
      // BERHASIL!
      const rasio = rasioKesabaran(pembeli);
      const cepat = rasio >= AMBANG_CEPAT;
      const bonus = cepat ? Math.round(BONUS_CEPAT_MAKS * ((rasio - AMBANG_CEPAT) / (1 - AMBANG_CEPAT) * 0.6 + 0.4)) : 0;
      const tambah = SKOR_DASAR + bonus;
      state.skor += tambah;
      state.terlayani += 1;

      pembeli.status = 'puas';
      pembeli.minumanDipegang = diberikan;
      pembeli.waktuKeluar = 0;
      state.antrean.shift();
      state.pembeliKeluar.push(pembeli);
      rapikanTargetAntrean();

      state.ekspresiPenjual = 'senang';
      state.ekspresiTimer = 0.9;
      suara.berhasil(cepat);

      // Koin melompat & percikan ceria
      const jumlahKoin = cepat ? 8 : 5;
      for (let i = 0; i < jumlahKoin; i++) {
        state.partikel.push({
          jenis: 'koin',
          x: pembeli.x + (Math.random() - 0.5) * 26,
          y: pembeli.y - 125,
          vx: (Math.random() - 0.5) * 190,
          vy: -220 - Math.random() * 140,
          gravitasi: 520,
          ukuran: 11 + Math.random() * 3,
          rotasi: Math.random() * Math.PI,
          vRot: (Math.random() - 0.5) * 14,
          umur: 0.95 + Math.random() * 0.35,
          umurMaks: 1.25,
        });
      }
      for (let i = 0; i < 6; i++) {
        state.partikel.push({
          jenis: 'bintang',
          x: pembeli.x,
          y: pembeli.y - 115,
          vx: (Math.random() - 0.5) * 210,
          vy: -140 - Math.random() * 120,
          gravitasi: 240,
          ukuran: 5 + Math.random() * 4,
          warna: cepat ? '#f6e05e' : '#9ae6b4',
          umur: 0.55 + Math.random() * 0.2,
          umurMaks: 0.75,
        });
      }

      tambahTeks(`+${tambah}`, pembeli.x, pembeli.y - 210, '#f6e05e', 32);
      if (cepat) {
        tambahTeks(`CEPAT! +${bonus}`, pembeli.x, pembeli.y - 244, '#9ae6b4', 21);
      }

      // Cek naik level setiap 5 pembeli terlayani
      const levelBaru = 1 + Math.floor(state.terlayani / PEMBELI_PER_LEVEL);
      if (levelBaru > state.level) {
        state.level = levelBaru;
        state.bannerLevelTimer = 2.0;
        suara.naikLevel();
      }
    } else {
      // SALAH MINUMAN!
      pembeliPergiMarah(pembeli, 'SALAH!', true);
    }
  }

  function pembeliPergiMarah(pembeli, pesan, dariSalah) {
    const indeks = state.antrean.indexOf(pembeli);
    if (indeks >= 0) {
      state.antrean.splice(indeks, 1);
      rapikanTargetAntrean();
    }
    pembeli.status = 'marah';
    pembeli.waktuKeluar = 0;
    state.pembeliKeluar.push(pembeli);

    state.nyawa = Math.max(0, state.nyawa - 1);
    state.layarGetar = 1.0;
    state.kilatMerah = 1.0;
    state.ekspresiPenjual = 'kaget';
    state.ekspresiTimer = 0.9;

    if (dariSalah) suara.salah();
    else suara.kabur();

    // Asap marah merah
    for (let i = 0; i < 8; i++) {
      state.partikel.push({
        jenis: 'marah',
        x: pembeli.x + (Math.random() - 0.5) * 30,
        y: pembeli.y - 135,
        vx: (Math.random() - 0.5) * 120,
        vy: -80 - Math.random() * 110,
        gravitasi: 80,
        ukuran: 7 + Math.random() * 7,
        warna: i % 2 === 0 ? '#fc8181' : '#feb2b2',
        umur: 0.65 + Math.random() * 0.25,
        umurMaks: 0.9,
      });
    }

    tambahTeks(pesan, pembeli.x, pembeli.y - 208, '#fc8181', 30);
    tambahTeks('-1 Nyawa', pembeli.x, pembeli.y - 240, '#fff5f5', 19);

    if (state.nyawa <= 0) {
      akhiriGame();
    }
  }

  function akhiriGame() {
    state.mode = 'gameover';
    state.minumanAktif = null;
    if (state.skor >= state.skorTertinggi) {
      state.rekorBaru = state.skor > state.skorTertinggi;
      state.skorTertinggi = simpanSkorTertinggi(state.skor);
    } else {
      // Pastikan key tetap tersimpan di localStorage setelah game over
      simpanSkorTertinggi(state.skorTertinggi);
    }
    suara.gameOver();
  }

  function tambahTeks(teks, x, y, warna, ukuran = 24) {
    state.teksMelayang.push({
      teks,
      x,
      y,
      vy: -58,
      warna,
      ukuran,
      umur: 1.05,
      umurMaks: 1.05,
    });
  }

  function perbarui(dt) {
    state.waktu += dt;

    // Kendaraan latar jalan tetap bergerak di semua mode
    state.jedaKendaraan -= dt;
    if (state.jedaKendaraan <= 0) {
      state.kendaraan.push(buatKendaraanAcak());
      state.jedaKendaraan = 2.4 + Math.random() * 3.0;
    }
    for (let i = state.kendaraan.length - 1; i >= 0; i--) {
      const k = state.kendaraan[i];
      k.x += k.arah * k.kecepatan * dt;
      if (k.x < -160 || k.x > LEBAR + 160) {
        state.kendaraan.splice(i, 1);
      }
    }

    // Animasi efek
    if (state.layarGetar > 0) state.layarGetar = Math.max(0, state.layarGetar - dt * 2.8);
    if (state.kilatMerah > 0) state.kilatMerah = Math.max(0, state.kilatMerah - dt * 2.1);
    if (state.bannerLevelTimer > 0) state.bannerLevelTimer = Math.max(0, state.bannerLevelTimer - dt);
    if (state.minumanAktif && state.animMinuman < 1) {
      state.animMinuman = Math.min(1, state.animMinuman + dt * 6);
    }
    if (state.animSerah > 0) {
      state.animSerah += dt * 4.2;
      if (state.animSerah >= 1) state.animSerah = 0;
    }
    if (state.ekspresiTimer > 0) {
      state.ekspresiTimer -= dt;
      if (state.ekspresiTimer <= 0) state.ekspresiPenjual = 'biasa';
    }

    // Update partikel
    for (let i = state.partikel.length - 1; i >= 0; i--) {
      const pt = state.partikel[i];
      pt.umur -= dt;
      if (pt.umur <= 0) {
        state.partikel.splice(i, 1);
        continue;
      }
      pt.vy += (pt.gravitasi || 0) * dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      if (pt.vRot) pt.rotasi += pt.vRot * dt;
    }

    // Update teks melayang
    for (let i = state.teksMelayang.length - 1; i >= 0; i--) {
      const t = state.teksMelayang[i];
      t.umur -= dt;
      if (t.umur <= 0) {
        state.teksMelayang.splice(i, 1);
        continue;
      }
      t.y += t.vy * dt;
      t.vy *= 0.96;
    }

    // Update pembeli yang sudah keluar (puas / marah)
    for (let i = state.pembeliKeluar.length - 1; i >= 0; i--) {
      const p = state.pembeliKeluar[i];
      p.waktuKeluar += dt;
      p.faseJalan += dt * 11;
      const arah = p.status === 'puas' ? 1 : 1;
      const laju = p.status === 'marah' ? 390 : 280;
      p.x += arah * laju * dt;
      if (p.x > POSISI_PERGI_KANAN_X || p.x < -160) {
        state.pembeliKeluar.splice(i, 1);
      }
    }

    if (state.mode !== 'main') return;

    // Munculkan pembeli baru berkala
    state.jedaMuncul -= dt;
    if (state.jedaMuncul <= 0 && state.antrean.length < MAKS_ANTREAN) {
      const baru = buatPembeli(state.level, hitungKesabaranLevel(state.level), state.antrean.length);
      state.antrean.push(baru);
      rapikanTargetAntrean();
      state.jedaMuncul = hitungJedaMunculLevel(state.level);
    }

    // Update antrean pembeli
    const habis = [];
    for (let i = 0; i < state.antrean.length; i++) {
      const p = state.antrean[i];
      const selisih = p.targetX - p.x;
      if (Math.abs(selisih) > 4) {
        const langkah = Math.sign(selisih) * Math.min(Math.abs(selisih), p.kecepatanJalan * dt);
        p.x += langkah;
        p.sedangMelangkah = true;
        p.faseJalan += dt * 10.5;
      } else {
        p.x = p.targetX;
        p.sedangMelangkah = false;
      }

      if (p.tampilGelembung < 1 && p.x < LEBAR - 20) {
        p.tampilGelembung = Math.min(1, p.tampilGelembung + dt * 4.5);
      }

      // Kurangi kesabaran begitu pembeli sudah masuk layar (paling depan sedikit lebih cepat bila belum dilayani)
      if (p.x < LEBAR - 10) {
        const pengali = i === 0 ? 1.0 : 0.72;
        p.kesabaran -= dt * pengali;
        if (p.kesabaran <= 0) {
          habis.push(p);
        }
      }
    }

    for (const p of habis) {
      if (state.mode !== 'main') break;
      pembeliPergiMarah(p, 'TERLALU LAMA!', false);
    }
  }

  function tanganiTombol(e) {
    if (e.repeat) return;
    suara.bukaKunci();

    const kode = e.code;
    const key = e.key;

    if (kode === 'Enter' || key === 'Enter') {
      e.preventDefault();
      if (state.mode === 'judul' || state.mode === 'gameover') {
        mulaiMain();
      }
      return;
    }

    if (state.mode !== 'main') return;

    if (key === '1' || kode === 'Digit1' || kode === 'Numpad1') {
      e.preventDefault();
      buatMinuman(0);
    } else if (key === '2' || kode === 'Digit2' || kode === 'Numpad2') {
      e.preventDefault();
      buatMinuman(1);
    } else if (key === '3' || kode === 'Digit3' || kode === 'Numpad3') {
      e.preventDefault();
      buatMinuman(2);
    } else if (kode === 'Space' || key === ' ') {
      e.preventDefault();
      serahkanMinuman();
    }
  }

  function tanganiKlik(e) {
    suara.bukaKunci();
    const rect = kanvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * LEBAR;
    const y = ((e.clientY - rect.top) / rect.height) * TINGGI;

    if (state.mode === 'judul') {
      // Klik area tombol mulai pada kartu judul
      if (x >= 686 && x <= 1106 && y >= 500 && y <= 575) {
        mulaiMain();
      }
      return;
    }
    if (state.mode === 'gameover') {
      if (x >= 440 && x <= 840 && y >= 480 && y <= 560) {
        mulaiMain();
      }
      return;
    }

    const tombol = areaTombolKlik(x, y);
    if (!tombol) return;
    if (tombol.aksi === 'buat') {
      buatMinuman(tombol.indeks);
    } else if (tombol.aksi === 'serahkan') {
      serahkanMinuman();
    }
  }

  window.addEventListener('keydown', tanganiTombol);
  kanvas.addEventListener('pointerdown', tanganiKlik);

  let terakhir = performance.now();
  let idFrame = 0;

  function loop(sekarang) {
    const dt = Math.min(0.05, Math.max(0.001, (sekarang - terakhir) / 1000));
    terakhir = sekarang;
    perbarui(dt);
    gambarDunia(ctx, state);
    idFrame = requestAnimationFrame(loop);
  }

  idFrame = requestAnimationFrame(loop);

  return () => {
    cancelAnimationFrame(idFrame);
    window.removeEventListener('keydown', tanganiTombol);
    kanvas.removeEventListener('pointerdown', tanganiKlik);
  };
}
