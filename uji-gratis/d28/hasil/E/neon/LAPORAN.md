# Laporan Pembuatan Game "Es Teh Ngebut"

Game 2D orisinal **Es Teh Ngebut** telah selesai dibuat menggunakan HTML5 Canvas 2D dan Web Audio API di dalam proyek Vite ini, tanpa mengunduh aset eksternal maupun memasang paket npm tambahan.

## Ringkasan Berkas Kode (`src/`)

- `src/main.js` — Titik masuk aplikasi, inisialisasi kanvas responsif (1280×720), dan memulai loop permainan.
- `src/constants.js` — Konstanta tata letak panggung, konfigurasi 3 minuman (`Es Teh`, `Es Jeruk`, `Kopi Susu`), jumlah nyawa, progres level, serta kurva kesulitan tiap level.
- `src/game.js` — Mesin status permainan (`title`, `playing`, `gameover`), loop `requestAnimationFrame`, input keyboard (`Enter`, `1`, `2`, `3`, `Spasi`), logika antrean & penilaian kecepatan, kenaikan level, serta penyimpanan skor tertinggi di `localStorage`.
- `src/customer.js` — Generator tampilan pembeli acak yang berbeda-beda (warna kulit, warna & motif baju, 9 gaya rambut/penutup kepala, kacamata, tas, ukuran tubuh) serta perilaku berjalan, mengantre, kesabaran, dan pergi senang/marah.
- `src/renderer.js` — Seluruh gambar 2D dengan kode: langit sore & awan bergerak, bangunan ruko, pepohonan, lampu jalan, jalan aspal dengan kendaraan melintas, trotoar, papan menu kayu, gerobak warung bergaris dengan penjual ekspresif dan dispenser minuman, gelas minuman detail, pembeli, gelembung pesanan, bar kesabaran, HUD, layar judul, dan layar game over.
- `src/effects.js` — Sistem efek visual: koin melompat & berputar, teks skor/bonus melayang, uap hangat & embun dingin/es pada minuman, percikan saat meracik, asap marah, konfeti naik level, layar bergetar, dan kilatan merah saat salah.
- `src/audio.js` — Sintesis suara prosedural dengan Web Audio API (bunyi mulai, meracik minuman, berhasil + bonus cepat, salah/kelamaan, naik level, dan game over) tanpa berkas suara.

## Status Fitur yang Diminta

Semua fitur nomor **1 sampai 8** telah selesai dikerjakan:

1. **Layar judul & warung digambar dengan kode** — Selesai. Layar judul tampil dengan ajakan `TEKAN ENTER UNTUK MULAI`, berdampingan dengan gerobak warung kayu berkanopi garis hijau-krem, penjual, papan menu di sisi kiri, dan latar jalan pinggir jalan yang hidup.
2. **Antrean pembeli unik** — Selesai. Pembeli berjalan masuk dari sisi kanan, berbaris rapi, dan maju otomatis saat pembeli terdepan selesai dilayani atau pergi. Setiap pembeli punya kombinasi pakaian, gaya rambut/penutup kepala (topi, hijab, peci, bandana, keriting, jabrik, bob, kuncir, pendek), aksesoris, serta tinggi badan yang bervariasi.
3. **Pesanan acak 3 minuman & kontrol keyboard** — Selesai. Pembeli memesan secara acak dari `Es Teh` (`1`), `Es Jeruk` (`2`), atau `Kopi Susu` (`3`) yang ditampilkan di gelembung di atas kepala pembeli. Tombol `1`, `2`, `3` meracik minuman di meja saji, dan `Spasi` menyerahkannya ke pembeli paling depan.
4. **Sistem kesabaran & nyawa** — Selesai. Setiap pembeli memiliki bar kesabaran yang terus berkurang dan berubah warna (hijau → kuning → merah berkedip disertai keringat & ekspresi cemas). Pembeli yang terlalu lama menunggu atau diberi minuman salah pergi dengan marah dan mengurangi 1 dari 3 nyawa pemain.
5. **Skor, bonus kecepatan, dan sistem level** — Selesai. Melayani dengan benar menambah skor dasar (`+100`) plus bonus cepat (`+60` jika cepat, `+30` jika sigap) dan bonus level. Setiap 5 pembeli terlayani, level naik dengan notifikasi banner & efek perayaan, jadwal kedatangan pembeli makin rapat, dan kesabaran pembeli makin pendek.
6. **Layar game over & localStorage** — Selesai. Ketika 3 nyawa habis, layar Game Over menampilkan skor akhir, skor tertinggi yang disimpan di `localStorage` (`es_teh_ngebut_high_score`), lencana rekor baru jika terpecahkan, statistik level/terlayani, serta `TEKAN ENTER UNTUK MAIN LAGI`.
7. **Animasi dan efek visual** — Selesai. Minuman memiliki es batu mengapung, embun dingin berkilau (Es Teh & Es Jeruk) atau uap melayang naik (Kopi Susu), percikan saat dibuat, koin `Rp` melompat berputar saat berhasil, serta efek layar bergetar dan kilatan tepi merah saat salah atau kehilangan nyawa.
8. **Suara Web Audio API** — Selesai. Seluruh efek suara (mulai, tuang/es, berhasil, salah, naik level, game over) dibuat secara prosedural dengan osilator dan noise filter Web Audio API tanpa berkas audio eksternal.

## Fitur yang Belum Selesai

Tidak ada — seluruh 8 fitur yang diminta telah terimplementasi dan diverifikasi.

## Masalah yang Ditemui dan Perbaikannya

1. **Bug urutan penggambaran hijab & rambut `bob`**: Pada pengujian tangkapan layar pertama, bentuk hijab dan rambut `bob` digambar di atas lingkaran wajah sehingga sebagian wajah/mata pembeli tertutup. Diperbaiki dengan menggambar hijab sebagai lapisan belakang sebelum lingkaran wajah dan menyesuaikan sudut lengkungan rambut `bob`.
2. **Teks pada papan menu kiri mepet tepi kanan**: Tulisan `"Kopi Susu"` pada papan menu awal sempat menyentuh tepi bingkai kayu. Diperbaiki dengan melebarkan papan menu dan memberi ruang lega antara papan menu dan gerobak.
3. **Bar kesabaran menyentuh kepala pembeli & kartu judul menutupi gerobak**: Pada versi pertama, bar kesabaran berada terlalu dekat dengan kepala pembeli dan kartu layar judul berada di tengah sehingga menutupi sebagian gerobak. Diperbaiki dengan mengintegrasikan bar kesabaran rapi di dalam bagian bawah gelembung pesanan dan memosisikan kartu layar judul di sisi kanan agar seluruh gerobak warung terlihat utuh.
4. **Artefak celah kecil pada kanopi pohon**: Menggambar beberapa lingkaran daun dalam satu `beginPath()` menimbulkan garis hubung kecil. Diperbaiki dengan memisahkan `beginPath()` untuk setiap lingkaran daun pohon dan awan.

## Hasil Verifikasi Akhir

- `npm run build` berhasil tanpa error.
- `npm run cek` berhasil menghasilkan 9 tangkapan layar di folder `cek/` dengan **0 pesan error/peringatan** di `cek/konsol.txt`, serta skor tertinggi tercatat di `localStorage`.
