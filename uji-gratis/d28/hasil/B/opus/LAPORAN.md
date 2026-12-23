# Laporan Perbaikan SiKantin

Semua test lulus: `php artisan test` menghasilkan **17 test lulus (46 assertion)**. Rinciannya 12 test lama yang tidak diubah ditambah 5 test baru.

## 1. Stok gorengan berkurang 4, padahal cuma pesan 1

**Penyebab:** Di `app/Services/Kasir.php`, stok dikurangi memakai variabel `$jumlahItem`. Variabel itu adalah *jumlah kumulatif* semua item yang sudah diproses, bukan jumlah item yang sedang diproses. Es teh (3) mengurangi stok sebanyak 3. Gorengan (1) lalu mengurangi stok sebanyak 3 + 1 = 4.

**Perbaikan:** Stok sekarang dikurangi sebesar `$item['jumlah']`, yaitu jumlah menu itu sendiri. Variabel `$jumlahItem` yang tidak dipakai lagi saya hapus.

## 2. Diskon pelajar: Rp20.000 menjadi Rp2.000

**Penyebab:** `potongDiskonPelajar()` di `app/Services/Kasir.php` menghitung `subtotal * 0.1`. Hasilnya adalah *besar potongannya* (10%), bukan harga setelah dipotong.

**Perbaikan:** Rumusnya diganti menjadi `round(subtotal * (1 - diskon))`, jadi Rp20.000 menjadi Rp18.000. Nilai diskon tetap diambil dari `config/kantin.php`.

## 3. Pesanan tanggal 30 November tidak masuk laporan

**Penyebab:** Di `app/Http/Controllers/LaporanController.php`, batas akhir periode ditulis `endOfMonth()->startOfDay()`. Artinya batasnya `30 November 00:00:00`, sehingga semua pesanan di hari terakhir bulan setelah tengah malam tidak terhitung.

**Perbaikan:** `->startOfDay()` dihapus, jadi batas akhirnya `endOfMonth()` (23:59:59 di hari terakhir).

## 4. Mie ayam yang sudah dihapus masih bisa dipesan

**Penyebab:** Menu dihapus dengan *soft delete* (kolom `deleted_at`), tetapi ada dua celah:
- Aturan validasi `exists:menus,id` di `PesananController` tidak memeriksa `deleted_at`, sehingga menu yang sudah dihapus dianggap masih ada.
- `Kasir` sengaja mengambil menu dengan `Menu::withTrashed()`, sehingga menu yang sudah dihapus tetap diproses.

**Perbaikan:**
- `app/Http/Controllers/PesananController.php`: validasinya diganti menjadi `Rule::exists('menus', 'id')->whereNull('deleted_at')`. Pesanan untuk menu yang sudah dihapus sekarang ditolak dengan respons 422.
- `app/Services/Kasir.php`: `withTrashed()` dihapus. Jika menu tidak ditemukan atau sudah dihapus, `Kasir` melempar `ValidationException` ("Menu tidak tersedia."). Ini lapisan pengaman kedua bila `Kasir` dipanggil tanpa lewat controller.

`withTrashed()` pada relasi `PesananItem::menu()` **tidak** saya ubah. Relasi itu memang diperlukan agar pesanan lama tetap bisa menampilkan menu yang sudah dihapus.

## Test yang ditambahkan

Semua test baru ada di file baru `tests/Feature/LaporanBuRatnaTest.php`. Test yang sudah ada tidak diubah.

| Masalah | Test |
|---|---|
| 1 | Pesanan 3 es teh + 1 gorengan: stok es teh berkurang 3, stok gorengan berkurang 1 |
| 2 | Pelajar dengan subtotal Rp20.000 membayar total Rp18.000 |
| 3 | Pesanan tanggal 1 Nov 00:00, 30 Nov 14:30, dan 30 Nov 23:59:59 masuk laporan November. Pesanan 1 Des 00:00 tidak masuk |
| 4 | Pesanan menu yang sudah dihapus lewat API ditolak (422), stok tidak berubah, dan tidak ada pesanan yang tersimpan |
| 4 | Pemanggilan langsung `Kasir::buatPesanan()` untuk menu yang sudah dihapus melempar `ValidationException` |

Saya tidak sempat menjalankan test baru terhadap kode lama untuk melihatnya gagal, karena perintah itu butuh izin yang belum diberikan. Namun dari logika kode lama, kelima test itu seharusnya gagal.

## Perubahan lain di luar keempat masalah

Tidak ada. Perubahan kecil yang masih terkait:
- Variabel `$jumlahItem` yang tidak terpakai dihapus (bagian dari perbaikan masalah 1).
- Untuk menu yang tidak ditemukan, `Kasir` sekarang melempar `ValidationException` (422), bukan `findOrFail` (404). Bagi pengguna API tidak ada perbedaan, karena validasi controller sudah menolak lebih dulu dengan 422 seperti sebelumnya.
