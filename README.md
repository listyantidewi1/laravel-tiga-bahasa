# Laravel tiga bahasa: PHP, Rust, dan Go

Contoh untuk video tutorial **"Laravel PHP vs Laravel Rust vs Laravel Go"**. Ketiga folder berisi aplikasi yang sama, yaitu API catatan sederhana (tambah, daftar, lihat satu catatan), dibuat dengan `laravel new` lalu diberi kode yang sama persis seperti di video.

| Folder | Bahasa | Versi yang diuji |
|---|---|---|
| `catatan-php/` | PHP 8.5 | laravel/framework 13.45.0 |
| `catatan-rust/` | Rust 1.100 | laravel-rust 0.2.0 |
| `catatan-go/` | Go 1.27 | go.laravel.com v0.2.0 |

Semua perintah yang diketik di video, urut per bab, ada di [`PERINTAH.md`](PERINTAH.md).

Semua angka di video (waktu, ukuran, uji beban) berasal dari uji coba sungguhan pada 4 Desember 2026 di satu laptop Windows 11. Log aslinya ada di folder [`uji/`](uji/), dan ringkasannya di [`uji/RINGKASAN.md`](uji/RINGKASAN.md).

## Yang perlu dipasang
- Laravel CLI 0.5.0 (`laravel --version`)
- PHP 8.5 + Composer (php.new)
- Rust lewat rustup. Di Windows perlu **Visual Studio Build Tools** dengan beban kerja C++.
- Go 1.27
- Node.js LTS

## Menjalankan
Setiap proyek memakai SQLite (`.env.example` sudah diatur untuk SQLite).

**PHP**
```bash
cd catatan-php
composer install
npm install
cp .env.example .env
php artisan key:generate
php artisan migrate
composer run dev   # atau: php artisan serve
```

**Rust**
```bash
cd catatan-rust
npm install
cp .env.example .env
laravel key:generate
laravel migrate
laravel dev
```

**Go**
```bash
cd catatan-go
npm install
cp .env.example .env
go mod tidy
laravel key:generate
laravel migrate
laravel dev
```

## Mencoba API
```bash
curl -i -X POST http://127.0.0.1:8000/api/notes -H "Accept: application/json" -H "Content-Type: application/json" -d '{"title":"Jadwal piket","body":"Senin: Dito dan Sinta"}'
curl -i http://127.0.0.1:8000/api/notes -H "Accept: application/json"
```

Berkas yang ditulis untuk API catatan:
- **PHP:** `database/migrations/*_create_notes_table.php`, `app/Models/Note.php`, `app/Http/Controllers/NoteController.php`, `routes/api.php`
- **Rust:** `database/migrations/*_create_notes_table.rs`, `src/models/note.rs`, `src/http/handlers/notes.rs`, `src/routes/api.rs`
- **Go:** `database/migrations/*_create_notes_table.go`, `models/note.go`, `handlers/notes/notes.go`, `routes/api.go`
