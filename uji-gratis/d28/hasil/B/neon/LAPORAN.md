# Laporan Perbaikan Bug SiKantin

Berikut ringkasan penyebab dan perbaikan atas empat laporan masalah dari Bu Ratna, beserta pengujian yang ditambahkan.

---

## 1. Stok gorengan berkurang 4 padahal hanya dipesan 1 (bersama 3 es teh)

- **Penyebab:**  
  Di `app/Services/Kasir.php` pada metode `buatPesanan()`, terdapat variabel akumulasi `$jumlahItem` yang terus ditambah di setiap iterasi item pesanan (`$jumlahItem += $item['jumlah']`), lalu dipakai sebagai pengurang stok (`$menu->decrement('stok', $jumlahItem)`). Akibatnya, item pertama (3 es teh) mengurangi stok sebesar 3, sedangkan item kedua (1 gorengan) mengurangi stok sebesar akumulasi `3 + 1 = 4`.
- **Perubahan:**  
  Menghapus variabel `$jumlahItem` yang tidak diperlukan dan mengubah pengurangan stok di `app/Services/Kasir.php` menjadi `$menu->decrement('stok', $item['jumlah'])` agar stok tiap menu berkurang sesuai jumlah yang dipesan untuk menu tersebut.

---

## 2. Total pesanan pelajar Rp20.000 menjadi Rp2.000 (bukan Rp18.000)

- **Penyebab:**  
  Di `app/Services/Kasir.php` pada metode `potongDiskonPelajar()`, nilai `config('kantin.diskon_pelajar')` (`0.1` atau 10%) dikalikan langsung dengan `$subtotal` (`round($subtotal * $diskon)`). Perhitungan tersebut menghasilkan nominal potongannya (Rp2.000), bukan harga akhir setelah dipotong diskon.
- **Perubahan:**  
  Mengubah rumus di `app/Services/Kasir.php` menjadi `(int) round($subtotal * (1 - $diskon))` sehingga potongan 10% dari Rp20.000 menghasilkan total Rp18.000.

---

## 3. Pesanan tanggal 30 November tidak masuk ke laporan bulan November

- **Penyebab:**  
  Di `app/Http/Controllers/LaporanController.php` pada metode `bulanan()`, batas akhir bulan dihitung dengan `$awal->copy()->endOfMonth()->startOfDay()`. Pemanggilan `->startOfDay()` mengembalikan waktu akhir ke `2026-11-30 00:00:00`, bukan `2026-11-30 23:59:59`, sehingga semua pesanan pada hari terakhir bulan (setelah pukul `00:00:00`) tidak tercakup oleh `whereBetween('created_at', [$awal, $akhir])`.
- **Perubahan:**  
  Menghapus `->startOfDay()` pada `$akhir` di `app/Http/Controllers/LaporanController.php` menjadi `$awal->copy()->endOfMonth()` sehingga seluruh transaksi hingga pukul `23:59:59` pada hari terakhir bulan ikut terhitung.

---

## 4. Menu yang sudah dihapus masih bisa dipesan lewat kasir

- **Penyebab:**  
  Model `Menu` menggunakan `SoftDeletes` (`deleted_at`), tetapi ada dua titik saat pembuatan pesanan yang masih meloloskan menu yang sudah di-*soft delete*:
  1. Di `app/Http/Controllers/PesananController.php` (`store()`), aturan validasi `exists:menus,id` tidak memeriksa apakah `deleted_at` bernilai `NULL`.
  2. Di `app/Services/Kasir.php` (`buatPesanan()`), pengambilan menu menggunakan `Menu::withTrashed()->lockForUpdate()->findOrFail(...)` sehingga menu yang sudah dihapus tetap ditemukan dan bisa dipesan.
- **Perubahan:**  
  1. Memperbarui aturan validasi `items.*.menu_id` di `app/Http/Controllers/PesananController.php` menggunakan `Rule::exists('menus', 'id')->whereNull('deleted_at')` agar permintaan memesan menu yang sudah dihapus ditolak dengan status 422.
  2. Menghapus `withTrashed()` di `app/Services/Kasir.php` menjadi `Menu::lockForUpdate()->findOrFail($item['menu_id'])` sebagai pengaman di lapisan layanan.
  3. Relasi `PesananItem::menu()` tetap mempertahankan `withTrashed()` agar riwayat pesanan lama yang dibuat sebelum menu dihapus tetap dapat menampilkan informasi menunya.

---

## Pengujian (Pest)

Ditambahkan file test baru `tests/Feature/RegresiLaporanBuRatnaTest.php` tanpa mengubah atau menghapus test yang sudah ada, mencakup:
1. Pengurangan stok multi-item (3 Es Teh + 1 Gorengan mengurangi stok masing-masing 3 dan 1).
2. Perhitungan diskon pelajar 10% (subtotal Rp20.000 menjadi total Rp18.000).
3. Laporan bulanan yang mencakup pesanan tanggal 30 November hingga akhir hari (`23:59:59`) sambil mengecualikan bulan sebelum dan sesudahnya.
4. Penolakan pesanan untuk menu yang sudah dihapus baik melalui endpoint kasir (422) maupun langsung melalui layanan `Kasir`, sambil memastikan detail pesanan lama tetap terbaca.

Hasil `php artisan test`: **16 test lulus** (12 test lama + 4 test baru, 57 assertion).

---

## Perubahan Lain di Luar Keempat Masalah

- Di `app/Http/Controllers/LaporanController.php`, format `Carbon::createFromFormat('Y-m', $request->bulan)` diubah menjadi `Carbon::createFromFormat('!Y-m', $request->bulan)` (penambahan prefix `!`). Perubahan kecil ini mencegah bug *overflow* tanggal bawaan PHP/Carbon apabila laporan untuk bulan yang hanya memiliki 28–30 hari (seperti November) diminta pada tanggal 31 (misalnya 31 Desember, di mana `'2026-11'` tanpa `!` akan ditafsirkan sebagai `2026-11-31` lalu bergeser ke `2026-12-01`).
- Tidak ada perubahan lain pada kode aplikasi, konfigurasi, migrasi, maupun test yang sudah ada.
