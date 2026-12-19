# Laporan Perbaikan SiKantin

Keempat masalah dari Bu Ratna sudah diperbaiki. `php artisan test` lulus semua: 20 test (12 test lama tanpa diubah + 8 test baru).

Test baru ada di `tests/Feature/LaporanBuRatnaTest.php`. Saya tidak sempat menjalankan test baru terhadap kode lama untuk membuktikan bahwa test itu gagal sebelum perbaikan (perintah `git stash` ditolak oleh izin di lingkungan ini); test-nya memakai angka yang sama dengan laporan Bu Ratna.

## Masalah 1: Stok gorengan berkurang 4, padahal dipesan 1

- **Penyebab:** di `app/Services/Kasir.php`, stok dikurangi dengan `$jumlahItem`, yaitu jumlah kumulatif semua item yang sudah diproses dalam pesanan itu (3 es teh + 1 gorengan = 4), bukan jumlah item itu sendiri. Menu pertama selalu benar, menu kedua dan seterusnya berkurang terlalu banyak.
- **Perubahan:** stok dikurangi dengan `$item['jumlah']`. Variabel `$jumlahItem` dihapus karena tidak dipakai lagi.
- **Test:** pesanan 3 menu sekaligus mengurangi stok masing-masing sesuai jumlahnya; pesanan yang menghabiskan sisa stok menu kedua tetap diterima dan stoknya menjadi 0.

## Masalah 2: Pelajar membayar Rp2.000 untuk pesanan Rp20.000

- **Penyebab:** `potongDiskonPelajar()` di `app/Services/Kasir.php` mengembalikan `subtotal × 0,1`, yaitu besar potongannya, bukan harga setelah dipotong.
- **Perubahan:** fungsi itu sekarang mengembalikan `subtotal − potongan`, sehingga Rp20.000 menjadi Rp18.000. Nilai di `config/kantin.php` tidak diubah.
- **Test:** pelajar dengan pesanan Rp20.000 membayar Rp18.000; bukan pelajar tetap membayar penuh.

## Masalah 3: Pesanan 30 November tidak masuk laporan November

- **Penyebab:** di `app/Http/Controllers/LaporanController.php`, batas akhir laporan dihitung sebagai `endOfMonth()->startOfDay()`, yaitu 30 November pukul 00:00. Semua pesanan pada hari terakhir bulan itu terlewat.
- **Perubahan:** batas akhir sekarang akhir hari terakhir (23:59:59).
- **Perubahan terkait di baris yang sama:** format tanggal `'Y-m'` diganti `'!Y-m'`. Tanpa tanda `!`, tanggal hari ini ikut dipakai, sehingga bila laporan November dibuka pada tanggal 31 (misalnya 31 Desember), "31 November" bergeser menjadi 1 Desember dan yang tampil adalah laporan Desember. Ini belum dilaporkan Bu Ratna, tetapi membuat laporan bulan yang sama salah, dan tanpa ini test baru akan gagal bila dijalankan pada tanggal 31.
- **Test:** pesanan 1 dan 30 November (termasuk pukul 23:59:59) masuk laporan November, sedangkan 31 Oktober dan 1 Desember tidak; laporan November tetap benar saat dibuka pada 31 Desember.

## Masalah 4: Mie ayam yang sudah dihapus masih bisa dipesan

- **Penyebab:** menu dihapus secara *soft delete* (barisnya tetap ada, hanya ditandai terhapus). Validasi pesanan di `PesananController` hanya memeriksa bahwa `menu_id` ada di tabel, dan `Kasir` mengambil menu dengan `withTrashed()`, jadi menu terhapus tetap lolos.
- **Perubahan:** validasi `items.*.menu_id` sekarang menolak menu yang sudah dihapus (respons 422), dan `Kasir` tidak lagi memakai `withTrashed()`.
- **Test:** pesanan untuk menu yang sudah dihapus ditolak, tidak ada pesanan yang tersimpan, dan stok tidak berubah; pesanan lama tetap menampilkan nama menu yang kemudian dihapus.

## Perubahan lain di luar keempat masalah

Tidak ada, selain dua hal kecil yang sudah disebut di atas: penggantian `'Y-m'` menjadi `'!Y-m'` (masalah 3) dan penghapusan variabel `$jumlahItem` (masalah 1).

## Yang tidak saya ubah, tetapi perlu diketahui

- **Data lama tidak dikoreksi.** Stok yang sudah terlanjur berkurang terlalu banyak dan pesanan pelajar yang sudah tercatat dengan total 10% masih tersimpan apa adanya, sehingga laporan pendapatan bulan-bulan lalu masih memuat angka yang salah itu. Memperbaikinya perlu keputusan dari pihak kantin (misalnya stok opname dan menghitung ulang total pesanan pelajar).
- **Zona waktu aplikasi masih UTC** (`config/app.php`). Pesanan sebelum pukul 07.00 WIB tercatat pada tanggal sebelumnya, sehingga pesanan pagi sekali pada tanggal 1 bisa masuk laporan bulan sebelumnya. Tidak saya ubah karena di luar keempat laporan dan memengaruhi cara data lama dibaca.
