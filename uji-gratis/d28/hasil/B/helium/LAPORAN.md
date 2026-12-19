# Laporan Perbaikan SiKantin

Berikut ringkasan penyebab, perubahan kode, dan pengujian untuk keempat masalah yang dilaporkan Bu Ratna.

## 1. Stok gorengan berkurang 4 padahal hanya dipesan 1

- **Penyebab:** Pada `app/Services/Kasir.php` di dalam loop `foreach ($data['items'] as $item)` pada metode `buatPesanan()`, variabel `$jumlahItem` diakumulasikan antar-item (`$jumlahItem += $item['jumlah']`) lalu dipakai untuk mengurangi stok (`$menu->decrement('stok', $jumlahItem)`). Akibatnya, saat memesan 3 es teh dan 1 gorengan sekaligus, stok es teh berkurang 3, lalu stok gorengan berkurang `3 + 1 = 4`.
- **Perubahan:**
  - `app/Services/Kasir.php`: Menghapus variabel akumulator `$jumlahItem` dan langsung mengurangi stok sebesar jumlah item tersebut: `$menu->decrement('stok', $item['jumlah'])`.
  - `tests/Feature/PesananTest.php`: Menambahkan test `mengurangi stok masing-masing menu sesuai jumlahnya saat memesan beberapa menu`.

## 2. Total pesanan pelajar Rp20.000 menjadi Rp2.000

- **Penyebab:** Pada `app/Services/Kasir.php` di metode `potongDiskonPelajar()`, perhitungan menggunakan `round($subtotal * $diskon)` dengan `config('kantin.diskon_pelajar')` bernilai `0.1` (10%). Rumus ini mengembalikan nilai potongan (Rp2.000), bukan harga setelah diskon (Rp18.000).
- **Perubahan:**
  - `app/Services/Kasir.php`: Mengubah rumus menjadi `(int) round($subtotal * (1 - $diskon))` agar mengembalikan harga setelah potongan pelajar 10% (Rp18.000 untuk subtotal Rp20.000).
  - `tests/Feature/PesananTest.php`: Menambahkan test `menghitung total setelah diskon pelajar 10 persen`.

## 3. Pesanan tanggal 30 November hilang dari laporan bulanan

- **Penyebab:** Pada `app/Http/Controllers/LaporanController.php` di metode `bulanan()`, batas akhir bulan dihitung dengan `$akhir = $awal->copy()->endOfMonth()->startOfDay()`. Pemanggilan `->startOfDay()` memotong batas akhir bulan November menjadi `2026-11-30 00:00:00`, sehingga pesanan pada tanggal 30 November setelah pukul `00:00:00` tidak masuk dalam `whereBetween('created_at', [$awal, $akhir])`.
- **Perubahan:**
  - `app/Http/Controllers/LaporanController.php`: Menghapus `->startOfDay()` menjadi `$akhir = $awal->copy()->endOfMonth()`, sehingga seluruh hari terakhir bulan (`00:00:00` hingga `23:59:59`) ikut dihitung.
  - `tests/Feature/LaporanTest.php`: Menambahkan test `menyertakan pesanan pada hari terakhir bulan` (memastikan pesanan pada `2026-11-30 14:30:00` dan `2026-11-30 23:59:59` masuk laporan `2026-11`, sedangkan `2026-12-01 00:00:00` tidak masuk).

## 4. Menu yang sudah dihapus (soft delete) masih bisa dipesan

- **Penyebab:** Ada dua celah yang memungkinkan menu dengan `deleted_at` terisi tetap bisa dipesan:
  1. Pada `app/Http/Controllers/PesananController.php`, aturan validasi `'items.*.menu_id' => 'required|integer|exists:menus,id'` memeriksa tabel `menus` secara langsung tanpa memfilter `deleted_at IS NULL`.
  2. Pada `app/Services/Kasir.php`, metode `buatPesanan()` memuat menu menggunakan `Menu::withTrashed()->lockForUpdate()->findOrFail($item['menu_id'])`, sehingga menu yang sudah dihapus tetap ditemukan dan stoknya dikurangi.
- **Perubahan:**
  - `app/Http/Controllers/PesananController.php`: Mengimpor `Illuminate\Validation\Rule` dan mengganti aturan validasi menjadi `['required', 'integer', Rule::exists('menus', 'id')->whereNull('deleted_at')]`.
  - `app/Services/Kasir.php`: Menghapus `->withTrashed()` menjadi `Menu::lockForUpdate()->findOrFail($item['menu_id'])`. Relasi `menu()` pada `app/Models/PesananItem.php` tetap memakai `withTrashed()` agar riwayat pesanan lama tetap dapat menampilkan nama/detail menu yang telah dihapus.
  - `tests/Feature/PesananTest.php`: Menambahkan test `menolak pesanan untuk menu yang sudah dihapus` (memastikan API mengembalikan 422 dengan error validasi pada `items.0.menu_id`, stok tidak berubah, dan pemanggilan langsung `Kasir::buatPesanan()` melempar `ModelNotFoundException`).

## Perubahan Lain di Luar Keempat Masalah

Tidak ada. Tidak ada perubahan pada file aplikasi lain maupun pada test yang sudah ada.

## Hasil Pengujian

- Sebelum perbaikan: `php artisan test` -> **12 passed** (30 assertions).
- Setelah perbaikan: `php artisan test` -> **16 passed** (45 assertions).
