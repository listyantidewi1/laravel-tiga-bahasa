# Laporan perbaikan SiKantin

## 1. Stok gorengan berkurang terlalu banyak

`Kasir::buatPesanan()` mengurangi stok dengan jumlah kumulatif semua item yang sudah diproses. Setelah 3 es teh, 1 gorengan ikut dihitung sebagai 4. Kasir kini mengurangi stok sesuai jumlah pada setiap baris pesanan. Jika stok awal masing-masing 10, sisanya 7 es teh dan 9 gorengan.

## 2. Total pelajar hanya sebesar potongan

`Kasir::potongDiskonPelajar()` mengembalikan nilai potongan, bukan jumlah yang harus dibayar. Kasir kini mengalikan subtotal dengan `1 - tarif diskon` lalu membulatkan hasilnya ke rupiah terdekat. Dengan diskon 10%, subtotal Rp20.000 menjadi Rp18.000.

## 3. Pesanan hari terakhir tidak masuk laporan bulanan

`LaporanController::bulanan()` mengakhiri rentang pada pukul 00.00 di hari terakhir. Kini rentang dimulai pada tanggal 1 pukul 00.00 dan berakhir tepat sebelum awal bulan berikutnya. Pesanan 30 November pukul 23.59.59 masuk laporan November, sedangkan pesanan 1 Desember pukul 00.00 tidak.

## 4. Menu yang sudah dihapus masih bisa dipesan

Penghapusan menu hanya menandai baris dengan `deleted_at`. Validasi di `PesananController` sebelumnya hanya memeriksa keberadaan ID, dan kasir memakai `withTrashed()` saat mencari menu. Kini validasi dan pencarian kasir hanya menerima menu aktif. Pesanan baru untuk menu yang sudah dihapus ditolak dengan HTTP 422 tanpa mengubah stok atau mencatat pesanan. Riwayat pesanan lama tetap dapat menampilkan menu tersebut.

## Pengujian dan perubahan lain

Empat test Pest baru di `tests/Feature/RegresiKantinTest.php` mereproduksi keempat masalah sebelum perbaikan. Setelah perbaikan, `php artisan test` meluluskan seluruh 16 test (47 asersi). Tidak ada test lama yang diubah atau dihapus.

Tidak ada perubahan di luar keempat perbaikan, test regresi, dan laporan ini.
