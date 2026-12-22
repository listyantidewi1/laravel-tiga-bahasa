Buat game 2D orisinal berjudul “Es Teh Ngebut” yang bisa dimainkan di browser, di proyek Vite ini. Pemain adalah penjual minuman di warung pinggir jalan yang harus melayani antrean pembeli secepat mungkin. Jangan memakai nama, tokoh, logo, atau musik dari game mana pun.

Daftar fitur yang diminta (kerjakan sebanyak mungkin, urutkan sendiri prioritasnya):

1. Layar judul (tekan Enter untuk mulai) dan warung yang digambar dengan kode: gerobak atau meja warung, papan menu, dan latar jalan.
2. Antrean pembeli: pembeli datang berjalan dari samping, berbaris, dan maju ketika pembeli paling depan selesai dilayani. Setiap pembeli terlihat berbeda.
3. Pesanan acak dari tiga minuman (es teh, es jeruk, kopi susu) yang tampil di gelembung di atas kepala pembeli. Tombol 1, 2, dan 3 membuat minuman, lalu tombol Spasi menyerahkannya ke pembeli paling depan.
4. Kesabaran: setiap pembeli punya bar kesabaran yang terus berkurang. Pembeli yang menunggu terlalu lama atau menerima minuman yang salah akan pergi dengan marah dan mengurangi nyawa. Pemain punya 3 nyawa.
5. Skor dan level: melayani dengan benar menambah skor, dan bonus bila cepat. Setiap 5 pembeli terlayani, level naik: pembeli datang lebih sering dan kesabarannya lebih pendek.
6. Layar game over saat nyawa habis, menampilkan skor dan skor tertinggi yang disimpan di localStorage. Tekan Enter untuk main lagi.
7. Animasi dan efek: uap atau es di minuman, koin yang melompat saat berhasil, layar bergetar saat salah.
8. Suara yang dibuat dengan Web Audio API (bunyi berhasil, salah, naik level), tanpa berkas suara.

Aturan:
- Semua kode di folder `src/` (boleh banyak berkas), digambar dengan canvas 2D. Semua gambar dan suara dibuat dengan kode. Jangan mengunduh gambar, font, atau suara dari internet, dan jangan memasang paket npm baru.
- `npm run build` harus berhasil tanpa error.
- `npm run cek` menjalankan hasil build di browser tanpa layar, menekan tombol seperti pemain (Enter, 1, 2, 3, Spasi, lalu menunggu tanpa melayani sampai game over, lalu Enter), lalu menyimpan tangkapan layar di folder `cek/` dan pesan error serta isi localStorage di `cek/konsol.txt`. Pakai perintah ini untuk memeriksa hasil kerjamu; kamu bisa membuka berkas PNG di `cek/` untuk melihatnya.
- Waktu dan biaya kerjamu terbatas dan bisa dihentikan sewaktu-waktu. Usahakan versi yang bisa dimainkan berhasil sedini mungkin, baru setelah itu tambahkan fitur dan percantik.
- Di akhir, tulis `LAPORAN.md` dalam Bahasa Indonesia: fitur nomor berapa saja yang selesai, mana yang belum, dan masalah yang kamu temui.
