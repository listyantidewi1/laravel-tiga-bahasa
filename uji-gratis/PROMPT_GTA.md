Buat potongan kecil sebuah game dunia terbuka (open world) bergaya kota yang bisa dimainkan di browser, di proyek Vite ini. Paket `three` sudah terpasang. Game ini harus orisinal: jangan memakai nama, tokoh, logo, peta, atau musik dari game mana pun.

Daftar fitur yang diminta (kerjakan sebanyak mungkin, urutkan sendiri prioritasnya):

1. Kota: jalan berpola kisi minimal 3x3 blok, gedung dengan tinggi dan warna beragam, trotoar, dan lampu jalan.
2. Pemain berjalan kaki dengan W, A, S, D, lalu bisa masuk dan keluar mobil dengan tombol E.
3. Mobil yang terasa seperti mobil: ada percepatan, pengereman, belokan yang bergantung pada kecepatan, dan tabrakan dengan gedung (mobil tidak boleh menembus gedung).
4. Kamera orang ketiga yang mengikuti pemain atau mobil dengan mulus.
5. Lalu lintas: minimal 5 mobil yang dikendalikan komputer, berjalan mengikuti jalur jalan, dan berhenti di lampu lalu lintas yang berganti warna.
6. Pejalan kaki: minimal 10 orang yang berjalan di trotoar dan lari menjauh bila pemain mendekat dengan mobil.
7. Status buronan: menabrak pejalan kaki atau mobil lain menaikkan level buronan (1 sampai 3 bintang), lalu mobil polisi muncul dan mengejar. Status buronan hilang bila pemain berhasil menjauh selama 30 detik.
8. Misi: ambil paket di titik A lalu antar ke titik B dalam batas waktu. Ada panah penunjuk arah, HUD (uang, sisa waktu, level buronan), dan peta mini.
9. Siklus siang dan malam (1 menit = 1 hari) dengan lampu jalan dan lampu mobil yang menyala di malam hari.
10. Suara yang dibuat dengan Web Audio API (mesin, klakson, sirene), tanpa berkas suara.

Aturan:
- Semua kode di folder `src/` (boleh banyak berkas). Semua objek, tekstur, dan suara dibuat dengan kode. Jangan mengunduh model 3D, gambar, font, atau suara dari internet, dan jangan memasang paket npm baru.
- `npm run build` harus berhasil tanpa error.
- `npm run cek` menjalankan hasil build di browser tanpa layar, menekan tombol seperti pemain (W, E, W, W+D, S), lalu menyimpan tangkapan layar di folder `cek/` dan pesan error di `cek/konsol.txt`. Pakai perintah ini untuk memeriksa hasil kerjamu; kamu bisa membuka berkas PNG di `cek/` untuk melihatnya.
- Waktu dan biaya kerjamu terbatas dan bisa dihentikan sewaktu-waktu. Usahakan versi yang bisa dimainkan berhasil sedini mungkin, baru setelah itu tambahkan fitur dan percantik.
- Di akhir, tulis `LAPORAN.md` dalam Bahasa Indonesia: fitur nomor berapa saja yang selesai, mana yang belum, masalah yang kamu temui, dan perkiraan jujurmu: berapa lama dan berapa orang yang dibutuhkan untuk membuat game dunia terbuka sebesar dan sedetail game AAA terbaru dengan bantuan AI seperti kamu.
