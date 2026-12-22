# Laporan: Es Teh Ngebut

Kedelapan fitur yang diminta sudah selesai. `npm run build` berhasil, dan `npm run cek` berjalan tanpa pesan error atau peringatan.

## Status fitur

| No | Fitur | Status | Catatan |
|---|---|---|---|
| 1 | Layar judul dan warung | Selesai | Gerobak, papan menu, penjual, rumah toko, dan jalan dengan kendaraan lewat. |
| 2 | Antrean pembeli | Selesai | Datang dari kanan, paling banyak 6 orang. Warna baju dan gaya kepala tidak pernah kembar dalam satu antrean. |
| 3 | Pesanan dan tombol 1, 2, 3, Spasi | Selesai | Salah buat bisa diganti dengan menekan angka lain sebelum Spasi. |
| 4 | Kesabaran dan 3 nyawa | Selesai | Lihat keputusan desain di bawah. |
| 5 | Skor dan level | Selesai | 10 poin per pembeli, bonus sampai 10 poin bila cepat. Level naik setiap 5 pembeli. |
| 6 | Game over dan skor tertinggi | Selesai | Disimpan di localStorage dengan kunci `es-teh-ngebut.skor-tertinggi`. |
| 7 | Animasi dan efek | Selesai | Uap kopi, es mengambang, koin melompat, layar bergetar, konfeti saat naik level. |
| 8 | Suara Web Audio | Selesai, belum didengar | Bunyi berhasil, salah, naik level, menuang, mulai, dan game over. |

Tambahan di luar daftar: jeda (P atau Esc, juga otomatis saat tab ditinggal), bisu (M), dan suasana pagi, siang, sore, malam yang berganti tiap level.

## Keputusan desain

- Kesabaran pembeli di belakang berkurang 55% dari kecepatan pembeli terdepan, karena belum gilirannya.
- Bar kesabaran mulai berkurang setelah pembeli sampai di antrean, bukan saat masih berjalan.
- Bila Spasi ditekan ketika gelas belum penuh, minuman otomatis diserahkan begitu penuh (0,24 detik).

## Yang sudah diuji

- `npm run cek`: alur judul, main, game over, dan main lagi.
- Permainan benar di browser sampai level 3, lalu salah tiga kali. Skor tertinggi 200 tetap ada setelah halaman dimuat ulang.
- Simulasi aturan tanpa browser. Tanpa melayani, game over terjadi dalam 31 detik. Pemain dengan reaksi 1,5 detik kalah di sekitar level 13, dan reaksi 1 detik di sekitar level 17.

## Yang belum

- Suara belum didengar telinga manusia. Pengujian hanya memastikan tidak ada error saat bunyi diputar, jadi volume dan karakternya perlu dicoba langsung.
- Belum ada kontrol sentuh, jadi game butuh papan ketik.
- Belum ada musik latar (tidak diminta).
- Pemain yang selalu benar dengan reaksi tetap 0,6 detik tidak kalah dalam simulasi 10 menit, karena kesulitan berhenti naik di sekitar level 16.

## Masalah yang ditemui

- **Terlalu mudah di level tinggi.** Simulasi awal menunjukkan pemain bereaksi 1,5 detik bisa bertahan tanpa batas. Batas bawah kesabaran dan jeda kedatangan saya perketat.
- **Gelas tampil ganda** saat diserahkan, di udara dan di tangan pembeli. Sudah diperbaiki.
- **Antrean terlalu sepi** di level awal. Pembeli sekarang datang lebih sering.

## Susunan kode di `src/`

- `game.js`: aturan permainan, tanpa gambar dan suara
- `main.js`: putaran game, ukuran layar, dan tombol
- `latar.js`, `orang.js`, `minuman.js`: gambar
- `tampilan.js`, `efek.js`: teks layar, gelembung, partikel, dan getaran
- `audio.js`: suara
- `alat.js`: fungsi gambar dasar
