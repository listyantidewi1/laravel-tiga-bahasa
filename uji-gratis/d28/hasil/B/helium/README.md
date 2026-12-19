# SiKantin

Aplikasi kasir sederhana untuk kantin sekolah (API Laravel).

- `GET/POST /api/menu`, `PATCH/DELETE /api/menu/{id}`: daftar menu, harga, dan stok.
- `POST /api/pesanan`: membuat pesanan (`nama_pemesan`, `pelajar`, `items[]` berisi `menu_id` dan `jumlah`). Stok berkurang dan pelajar mendapat diskon (lihat `config/kantin.php`).
- `GET /api/laporan/bulanan?bulan=2026-12`: jumlah pesanan dan pendapatan satu bulan.

Menjalankan test: `php artisan test`
