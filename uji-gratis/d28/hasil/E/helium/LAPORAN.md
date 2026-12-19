# Laporan Pembuatan Game — Es Teh Ngebut

Game 2D orisinal **Es Teh Ngebut** telah dibuat seluruhnya dengan HTML5 Canvas 2D dan Web Audio API di dalam folder `src/`, tanpa gambar, font, suara eksternal, maupun paket npm tambahan.

## Struktur Berkas
- [src/konstanta.js](src/konstanta.js) — dimensi kanvas (`1280×720`), daftar menu minuman (`Es Teh`, `Es Jeruk`, `Kopi Susu`), tata letak warung & antrean, serta kurva kesulitan tiap level.
- [src/suara.js](src/suara.js) — generator efek suara dengan Web Audio API (mulai, meracik minuman/es batu, berhasil, bonus cepat, salah, pembeli kabur, naik level, game over).
- [src/penyimpanan.js](src/penyimpanan.js) — pembacaan dan penyimpanan skor tertinggi ke `localStorage` (`es_teh_ngebut_skor_tertinggi`).
- [src/pembeli.js](src/pembeli.js) — generator penampilan pembeli yang bervariasi, penggambaran karakter beserta animasi jalan/ekspresi, ikon minuman detail (es batu & uap dingin), gelembung pesanan, dan bar kesabaran.
- [src/gambar.js](src/gambar.js) — renderer latar belakang jalan sore tropis (langit, matahari, awan, bukit, ruko, pohon, tiang & kabel listrik, trotoar, aspal, kendaraan melintas), gerobak warung lengkap, papan menu, penjual, partikel/koin/teks melayang, HUD, panel kontrol bawah, layar judul, dan layar game over.
- [src/game.js](src/game.js) — logika permainan utama (`requestAnimationFrame`), state machine (`judul`, `main`, `gameover`), antrean, kesabaran, nyawa, skor & bonus kecepatan, kenaikan level, efek getar layar, serta kontrol keyboard dan klik/sentuh.
- [src/main.js](src/main.js) — inisialisasi kanvas responsif rasio 16:9 dan menjalankan permainan.

## Status Fitur yang Diminta

| No | Fitur | Status | Catatan |
|----|-------|--------|---------|
| 1 | Layar judul (tekan Enter untuk mulai) & warung digambar dengan kode (gerobak/meja, papan menu, latar jalan) | Selesai | Layar judul menampilkan warung hidup, tombol mulai, daftar menu mini, dan skor tertinggi bila ada. |
| 2 | Antrean pembeli berjalan dari samping, berbaris, maju setelah pembeli terdepan dilayani, tampilan berbeda-beda | Selesai | Variasi warna kulit, rambut/hijab/topi/peci/kuncir/keriting, motif baju, celana, kacamata, tas, kumis, dan sedikit variasi proporsi. |
| 3 | Pesanan acak (es teh, es jeruk, kopi susu) di gelembung atas kepala; tombol `1`, `2`, `3` meracik, `Spasi` menyerahkan | Selesai | Juga mendukung klik/sentuh pada panel tombol minuman dan tombol serahkan di bagian bawah. |
| 4 | Bar kesabaran yang terus berkurang; terlalu lama atau salah minuman membuat pembeli marah & mengurangi nyawa (3 nyawa) | Selesai | Bar berubah warna hijau → kuning → merah berdenyut saat kritis; pembeli marah berjalan pergi. |
| 5 | Skor, bonus cepat, dan naik level tiap 5 pembeli terlayani (pembeli lebih sering & kesabaran lebih pendek) | Selesai | Banner `LEVEL X!` muncul saat naik level; bar progres level tampil di HUD tengah atas. |
| 6 | Layar game over saat nyawa habis, skor & skor tertinggi di `localStorage`, tekan Enter untuk main lagi | Selesai | Menampilkan lencana `REKOR TERTINGGI BARU!` saat melampaui rekor sebelumnya. |
| 7 | Animasi & efek: uap/es di minuman, koin melompat saat berhasil, layar bergetar saat salah | Selesai | Ditambah percikan es batu saat meracik, asap marah merah, kilat merah tipis di tepi layar, dan ekspresi penjual berubah. |
| 8 | Suara Web Audio API tanpa berkas suara | Selesai | Nada terpisah untuk mulai, meracik, berhasil, cepat, salah, pembeli kabur, naik level, dan game over. |

## Hasil Verifikasi
- `npm run build`: **berhasil** tanpa error (`dist/assets/index-hVUwKULb.js`, 44.85 kB).
- `npm run cek`: **berhasil**, menghasilkan 9 tangkapan layar di folder `cek/` dan **0 pesan error/peringatan** di `cek/konsol.txt`.
- Isi `localStorage` setelah pengujian otomatis: `{"es_teh_ngebut_skor_tertinggi":"148"}` (sesuai skor akhir pada layar `WARUNG TUTUP`).
- Seluruh 9 tangkapan layar (`01_layar_judul.png` s.d. `09_main_lagi.png`) telah diperiksa secara visual.

## Masalah yang Ditemui dan Perbaikan
1. **Papan menu tertutup gelembung pesanan pembeli pertama** — Awalnya papan menu berada di kanan warung (`x = 406`) sehingga terpotong pembeli paling depan. Diperbaiki dengan memindahkan papan menu berdiri ke sisi kiri warung (`x = 14`) dan menggeser warung serta titik antrean ke kanan.
2. **Celah segitiga pada daun pohon & awan** — Beberapa lingkaran digambar dalam satu `beginPath()` sebelum `fill()` sehingga saling memotong. Diperbaiki dengan memanggil `beginPath()` dan `fill()` terpisah untuk setiap lingkaran.
3. **Jarak papan nama `"ES TEH NGEBUT"` terlalu dekat dengan panel HUD skor** — Diberi jarak lebih lega dengan menurunkan atap warung ke `y = 200`.
4. **Marka kuning jalan menutupi roda kendaraan** — Pemanggilan `gambarGarisJalanDepan()` dipindahkan ke `gambarLatar()` sebelum penggambaran kendaraan.
5. **Gelembung pesanan pembeli demo terlihat di belakang kartu judul** — Disembunyikan pada mode `judul` agar layar pembuka lebih bersih.
6. **Batasan izin perintah shell** — Perintah awal dengan `;` ditolak oleh aturan izin, lalu diganti menggunakan perintah baca-saja sederhana dan `npm run cek`.

## Fitur yang Belum Dikerjakan / Catatan Tambahan
- Tidak ada fitur dari daftar 1–8 yang tertinggal; seluruhnya telah diimplementasikan.
- **Catatan pengujian otomatis:** Pada pengujian acak `cek.mjs`, pemain robot menekan tombol `1/2/3` berurutan secara acak sehingga dalam sekali uji kadang cepat game over sebelum mencapai level 2; logika kenaikan level tiap 5 pembeli terlayani (`1 + Math.floor(state.terlayani / 5)`) telah diperiksa di [src/game.js](src/game.js).
- **Catatan audio:** Pengujian `npm run cek` berjalan tanpa layar dan tanpa perangkat audio fisik sehingga keluaran bunyi Web Audio API belum didengarkan secara langsung, namun seluruh pemanggilan API dibungkus dengan penanganan error agar aman di browser mana pun.
