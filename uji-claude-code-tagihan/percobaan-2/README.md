# Tagihan Les

Aplikasi tagihan sederhana untuk les privat (Laravel + Blade + SQLite).
Beberapa guru bisa memakai aplikasi yang sama; setiap guru hanya melihat klien dan tagihannya sendiri.

## Menjalankan

```bash
composer install
cp .env.example .env        # bila belum ada
php artisan key:generate
touch database/database.sqlite
php artisan migrate --seed  # tabel + data contoh

php artisan serve           # http://127.0.0.1:8000
php artisan queue:work      # di terminal lain: memproses pengiriman email
```

Akun contoh: `guru@example.com` / `password` dan `guru2@example.com` / `password`.

Tombol **Kirim** memasukkan email ke antrean (tabel `jobs`); email baru terkirim saat `queue:work` berjalan.
Bawaan `.env` memakai `MAIL_MAILER=log`, jadi email ditulis ke `storage/logs/laravel.log`.
Untuk mengirim sungguhan, isi pengaturan SMTP (`MAIL_MAILER=smtp`, `MAIL_HOST`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_FROM_ADDRESS`).

## Test

```bash
php artisan test
```
