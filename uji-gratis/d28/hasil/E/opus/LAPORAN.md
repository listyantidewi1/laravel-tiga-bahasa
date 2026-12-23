# Laporan — Es Teh Ngebut

Game 2D orisinal tentang penjual minuman di warung pinggir jalan. Semua gambar dibuat dengan canvas 2D, semua suara dibuat dengan Web Audio API. Tidak ada aset yang diunduh dan tidak ada paket npm baru.

## Struktur kode
- `src/main.js`: keadaan game (judul, main, selesai), antrean pembeli, pesanan, kesabaran, skor dan level, efek, HUD, dan masukan keyboard.
- `src/gambar.js`: semua fungsi gambar, yaitu latar jalan dan ruko, gerobak warung, papan menu, orang, gelas minuman, gelembung pesanan, kendaraan, koin, dan hati.
- `src/suara.js`: bunyi yang dibuat dari osilator dan derau (menuang, berhasil, koin, salah, naik level, mulai, game over, tolak).

## Fitur yang selesai
1. **Selesai.** Ada layar judul (tekan Enter untuk mulai). Warung digambar dengan kode: gerobak dengan roda, tenda bergaris, papan nama, papan menu (papan tulis berisi harga), toples minuman, dan tumpukan gelas. Latarnya langit, matahari, awan yang bergerak, gedung, ruko, pohon, trotoar, kanstin hitam-putih, dan jalan dengan motor dan mobil yang lewat.
2. **Selesai.** Pembeli datang berjalan dari kiri, berbaris, lalu maju saat pembeli terdepan pergi. Tampilan pembeli diacak: warna kulit, baju, celana, gaya rambut (pendek, panjang, kerudung, peci, topi, beruban dengan kumis), kacamata, rok, motif baju, tinggi, dan lebar badan.
3. **Selesai.** Pesanan diacak dari es teh, es jeruk, dan kopi susu, lalu tampil di gelembung lengkap dengan nomor tombolnya. Tombol 1, 2, 3 membuat minuman (gelas terisi bertahap di meja), dan Spasi menyerahkannya ke pembeli terdepan.
4. **Selesai.** Setiap pembeli punya bar kesabaran yang warnanya berubah dari hijau ke merah. Wajahnya ikut cemas dan gelembungnya bergetar saat hampir habis. Pembeli yang menunggu terlalu lama atau menerima minuman salah pergi dengan marah dan nyawa berkurang satu. Pemain punya 3 nyawa.
5. **Selesai.** Setiap pelayanan yang benar bernilai 10 poin ditambah bonus kecepatan 0–10 poin. Setiap 5 pembeli terlayani, level naik: jeda kedatangan pembeli makin pendek (dari 4,2 detik sampai minimal 1,3 detik) dan kesabarannya juga makin pendek (dari 17 detik sampai minimal 6 detik).
6. **Selesai.** Layar game over ("WARUNG TUTUP!") menampilkan skor, skor tertinggi, level, jumlah pembeli terlayani, dan tulisan "REKOR BARU!" bila rekor terpecahkan. Skor tertinggi disimpan di localStorage dengan kunci `esTehNgebut.skorTertinggi`. Tekan Enter untuk main lagi (ada jeda 0,8 detik agar tidak terlewat tanpa sengaja).
7. **Selesai.** Es batu bergoyang di es teh dan es jeruk, uap mengepul di kopi susu, ada aliran minuman saat menuang, dan toples bergoyang saat dipakai. Saat berhasil, koin melompat dan memantul, disertai bintang dan angka skor yang melayang. Saat salah, layar bergetar, berkedip merah, dan muncul asap. Pembeli yang puas pergi sambil membawa minumannya, sedangkan yang marah memasang muka kesal. Ada juga banner saat naik level.
8. **Selesai.** Ada bunyi berhasil, koin, salah, naik level, menuang, mulai, game over, dan bunyi tolak, semuanya dibuat dengan Web Audio API. AudioContext baru diaktifkan setelah tombol pertama ditekan, sesuai aturan browser.

## Fitur yang belum
Kedelapan fitur yang diminta sudah dikerjakan semua. Yang belum ada (di luar permintaan): musik latar, tombol jeda, dan kontrol sentuh untuk ponsel.

## Pemeriksaan
- `npm run build` berhasil tanpa error.
- `npm run cek` berjalan dengan hasil `(tidak ada error atau peringatan)`, dan localStorage berisi `{"esTehNgebut.skorTertinggi":"0"}` (skornya 0 karena pemeriksa menekan tombol secara acak sehingga pesanannya salah). Saya sudah membuka tangkapan layarnya: layar judul, permainan, game over, dan main lagi tampil sesuai harapan.
- Saya juga menjalankan uji tambahan yang melayani setiap pembeli dengan benar. Hasilnya skor 120, naik ke level 2, nyawa tetap 3, dan banner "LEVEL 2!" serta koin muncul.

## Masalah yang ditemui
- Awalnya kesabaran pembeli sudah berkurang selama mereka berjalan masuk, sehingga di level tinggi waktunya tidak adil. Sekarang kesabaran baru berkurang setelah pembeli sampai di posisi antreannya.
- Gelas yang dibawa pembeli yang puas sempat melayang jauh dari tangan dan menghadap ke arah yang salah. Masalah ini sudah diperbaiki.
- Pemeriksa otomatis menekan Spasi sangat cepat, sering sebelum pembeli pertama tiba. Game menangani ini dengan pesan "Belum ada pembeli di depan" tanpa mengurangi nyawa.
- Pada percobaan dengan skor 0, kunci skor tertinggi belum ditulis ke localStorage. Sekarang nilainya selalu disimpan saat game over.
- Untuk uji tambahan, `src/main.js` menyediakan `window.esTehNgebut` (hanya untuk membaca keadaan game). Berkas uji sementara `uji_tmp.mjs` di folder utama tidak bisa saya hapus karena perintah hapus butuh izin. Berkas itu tidak dipakai oleh build dan aman dihapus manual.
