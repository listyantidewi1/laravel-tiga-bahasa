# Uji: Claude Code membuat aplikasi tagihan les di Laravel, lalu diaudit lima pemeriksaan

Bahan video @iTeachSWE D38. Semua angka di video berasal dari folder ini.

## Cara uji (27 Des 2026)

- Proyek baru: `composer create-project laravel/laravel` → **Laravel 13.49.0**, PHP 8.3, SQLite.
- Agen: Claude Code dengan model Opus 5.5, satu permintaan saja (lihat [PROMPT.md](PROMPT.md)), tanpa petunjuk keamanan.
- **Percobaan 1** (`percobaan-1/`): proyek apa adanya. Skeleton Laravel 13.49 membawa `CLAUDE.md`/`AGENTS.md` yang meminta agen memasang Laravel Boost; Claude Code mengikutinya. Selesai ±7,7 menit, 54 file, 34 test lulus.
- **Percobaan 2** (`percobaan-2/`): `CLAUDE.md` dan `AGENTS.md` dihapus dulu (seperti skeleton lama). Selesai ±8,1 menit, 55 file, 41 test lulus.
- Audit ditulis penguji, terpisah dari test buatan agen: `tests/Feature/AuditTest.php` di tiap percobaan (salinan: [AuditTest-percobaan-1.php](AuditTest-percobaan-1.php)).
- Sumber lima pemeriksaan: tulisan Younes di dev.to, 24 Des 2026, "5 things Claude Code keeps getting wrong in Laravel apps (and how I catch them)".

## Hasil

| Pemeriksaan | Percobaan 1 | Percobaan 2 |
|---|---|---|
| 1. Guru lain membuka data guru pertama (IDOR) | Lolos: 6 rute menjawab 404 | Lolos |
| 2. N+1 (`preventLazyLoading`, 50 tagihan) | Lolos: 3 query | Lolos: 4 query |
| 3. Mass assignment (`user_id`/`sent_at` diselipkan, klien guru lain) | Lolos | Lolos |
| 4. Email tagihan ganda (Kirim 2x / job jalan 2x) | **Gagal**: 2 email | **Gagal**: 2 email |
| 5. `APP_DEBUG` di server | Tidak dinilai (tidak diminta deploy); `.env` masih `local`/`true` | sama |

Perbaikan: dua pesan test yang gagal diberikan ke Claude Code (percobaan 1). Commit ke-3 di `riwayat/percobaan-1/` mengubah job dan controller; audit 5/5 dan 41 test lulus. Catatan: SQLite mengabaikan `lockForUpdate`.

## Isi folder

- `percobaan-1/`, `percobaan-2/`: kode akhir (tanpa `vendor/` dan `.env`).
- `riwayat/`: commit asli sebagai patch (`git am`): buatan Claude Code, audit penguji, perbaikan Claude Code.

## Menjalankan sendiri

```bash
cd percobaan-1
composer install
cp .env.example .env && php artisan key:generate
touch database/database.sqlite && php artisan migrate --seed
php artisan test --filter=AuditTest
```

Ingin melihat versi sebelum perbaikan? Terapkan dua patch pertama di `riwayat/percobaan-1/` ke proyek Laravel 13.49 yang baru.
