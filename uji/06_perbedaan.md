# Perbedaan kode draf naskah vs kode final yang jalan

## PHP (K4a, K4d, K5a, K5b)
- Isi draf berjalan apa adanya. Yang ditambahkan hanya kerangka yang memang dibuat generator:
  - `php artisan install:api --no-interaction` (membuat routes/api.php, memasang laravel/sanctum v4.5.0, menjalankan migrasi personal_access_tokens; 18,4 s).
  - `php artisan make:migration create_notes_table`, `make:model Note`, `make:controller NoteController` (baris `namespace`, `use App\Models\Note;`, `use Illuminate\Http\Request;` ditambah ke controller; `use App\Http\Controllers\NoteController;` ke routes/api.php).
- Catatan perilaku: C1 mengembalikan **201 Created** (Eloquent `create` yang dikembalikan dari controller); C4/C5 404 dengan jejak (trace) panjang karena APP_DEBUG=true.

## Go (K3c, K3d, K4c, K4g, K5f, K5g)
- Semua draf Go **terkompilasi dan jalan apa adanya** (go build tanpa error).
- Langkah tambahan yang tidak ada di draf:
  1. Setelah mengganti `postgres.Driver` -> `sqlite.Driver`, `laravel migrate` gagal: `go: updates to go.mod needed; to update it: go mod tidy`. Harus menjalankan **`go mod tidy`** dulu (mengunduh modernc.org/sqlite v1.62.0 dkk.).
  2. Migrasi dibuat dengan `laravel make:migration create_notes_table`, yang juga menambah baris `{Name: "2026_12_04_152208_create_notes_table", Run: createNotesTable}` ke `database/migrations/migrations.go`. Bila berkas migrasi ditulis manual (tanpa make:migration), baris ini WAJIB ditambah sendiri.
  3. routes/api.go perlu `import "app/handlers/notes"`.
- Catatan perilaku: C1 mengembalikan **200 OK** (bukan 201 seperti PHP) karena `web.JSON`. C4 dan C5 sama-sama 404 `{"message":"db: no row in notes matched the query"}` (id "abc" tidak ditolak sebagai 400/422).
- Keanehan: `GET /api/version` bawaan mengembalikan `{"laravel":"0.1.0"}` padahal modul go.laravel.com v0.2.0.

## Rust (K3a, K3b, K4b, K4e, K4f, K5c, K5d, K5e)
- Semua draf Rust **terkompilasi dan jalan apa adanya** (cargo build tanpa error/peringatan).
- Baris asli Cargo.toml: `laravel-rust = { version = "0.2", features = ["database-postgres", "redis", "sqs"] }` -> diganti `"database-sqlite"`. `.env` asli: `DB_CONNECTION=postgres`, `DATABASE_URL=postgres://postgres@127.0.0.1/laravel`.
- Langkah tambahan / catatan penempatan:
  1. Migrasi dibuat dengan `laravel make:migration create_notes_table` (berkas `database/migrations/2026_12_04_160206_create_notes_table.rs`); tidak perlu didaftarkan manual (build.rs memantau folder migrations).
  2. src/routes/api.rs perlu `use crate::http::handlers::notes;`. Tiga route ditaruh SEBELUM `route.fallback(...)` yang sudah ada di berkas bawaan.
  3. K4f: src/models/mod.rs bawaan sudah berisi `mod user; pub use user::{User, UserFactory};` - baris draf ditambahkan di bawahnya.
- Uji hapus `#[validate(anyone)]`: 3 error compiler, pesan utamanya `` `StoreNote` doesn't say who may submit it `` dan saran `#[validate(anyone)]` / `#[validate(authenticated)]` / `#[validate(authorize(PostPolicy::update))]`, plus `this function can't handle requests` di `route.post("/notes", notes::store)`. Lengkap di 06_rust_tanpa_anyone.log.
- Catatan perilaku: C1 **200 OK** (bukan 201); C4 dan C5 404 `{"message":"Not Found"}`.

## Ringkas jumlah baris (wc -l, berkas yang diketik/diubah)
- PHP: migrasi 23, Note.php 10, NoteController.php 20, routes/api.php 13 = 66 (termasuk kerangka dari generator)
- Rust: migrasi 12, note.rs 11, models/mod.rs 6, handlers/notes.rs 27, handlers/mod.rs 2, routes/api.rs 14 = 72
- Go: migrasi 16, models/note.go 11, handlers/notes/notes.go 42, routes/api.go 22 = 91 (+1 baris otomatis di migrations.go)
