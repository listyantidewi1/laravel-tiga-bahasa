# RINGKASAN uji coba nyata: Laravel PHP vs Laravel Rust vs Laravel Go

Tanggal: 4 Desember 2026, 21.58 sampai 23.30 WIB. Satu laptop: Windows 11 Home Single Language 10.0.26300, AMD Ryzen 7 7435HS (8 inti/16 thread), RAM 15,8 GB, tanpa hak admin di sesi kerja. Blender tidak berjalan selama uji, jadi build tidak dibatasi.
**WSL tidak terpasang**, maka semuanya dikerjakan di **Windows native (PowerShell / Git Bash)**, bukan perintah Linux di naskah. Proyek dibuat di `C:\Users\ASUS\laravel-tiga-bahasa` (di luar OneDrive); hanya catatan dan zip yang disimpan di folder OneDrive ini.

## 1. Versi yang benar-benar terpasang
| Alat | Target naskah | Terpasang | Cara |
|---|---|---|---|
| Laravel CLI | 0.5.0 | **Laravel CLI 0.5.0** | zip `laravel-cli-x86_64-pc-windows-msvc.zip` dari github.com/laravel/cli-releases (lihat keanehan 1-2) |
| PHP | 8.5 | PHP 8.5.13 (NTS, "Built by Beyond Code for php.new") | langkah php.new ditiru manual |
| Composer | - | 2.8.12 | dari download.herdphp.com (sama dengan php.new) |
| laravel/framework | 13.45.x | 13.45.0 | laravel new |
| Rust | 1.100.1 | rustc 1.100.1, cargo 1.100.1, rustup 1.29.3, toolchain stable-x86_64-pc-windows-msvc | rustup update (rustup lama sudah ada) |
| laravel-rust | 0.2.0 | 0.2.0 (laravel::VERSION = "0.2.0") | laravel new |
| Visual Studio Build Tools | - | 2026 (18.12.12412.261), beban kerja C++ + Windows 11 SDK | winget, perlu admin |
| Go | 1.27.4 | go1.27.4 windows/amd64 | zip resmi (MSI perlu admin) |
| go.laravel.com | v0.2.0 | v0.2.0 (tetapi laravel.Version = "0.1.0") | laravel new |
| Node | LTS | v26.14.0, npm 11.21.3 | sudah ada lewat fnm |
| Git | - | 2.56.1.windows.2 | sudah ada |
| oha | - | 1.17.0 | cargo install oha --locked (164 s) |

## 2. Waktu tiap langkah
| Langkah | PHP | Rust | Go |
|---|---|---|---|
| Pasang bahasa | unduh PHP+Composer 46 s | rustup update 306 s; **VS Build Tools 2.098 s (~35 menit)** | unduh+ekstrak 213 s |
| `laravel new ...` | **444,3 s** | **175,7 s** (percobaan ke-3; crate sudah terunduh dari percobaan gagal) | **194,2 s** (bersamaan dengan Rust) |
| Pindah ke SQLite + `laravel migrate` | sudah SQLite bawaan | 80,0 s (kompilasi ulang fitur sqlite) | perlu `go mod tidy` dulu; migrate sendiri cepat |
| `php artisan install:api` | 18,4 s | - | - |
| Build pertama setelah menulis API | - | `cargo build` 10,1 s | `go build ./...` berhasil (waktu tidak diukur) |
| Siklus ubah-simpan (median dari 3) | **0,18 s** (178/172/193 ms) | **14,2 s** (16,3/14,2/13,3 s) | **6,0 s** (6,1/5,5/6,0 s) |
| `laravel dev` siap pertama kali | - | ~1 s (sudah terkompilasi) | ~44 s (go run air pertama kali mengunduh air) |
| Build produksi pertama | composer install --no-dev 23,7 s | cargo build --release **248,6 s** | go build **96,9 s** (cache kosong) |
| Build produksi kedua (tanpa perubahan) | - | 1,2 s | 0,8 s |
| Build produksi, satu berkas berubah | - | 12,8 s | 1,0 s |

## 3. Ukuran (MB, isi berkas sebenarnya)
| | PHP | Rust | Go |
|---|---|---|---|
| Folder proyek total | 110,9 | 438,8 | 519,1 (termasuk 102 MB binary sementara air di storage/ dan 86 MB app.exe) |
| vendor/ | 53,1 | - | - |
| node_modules/ | 55,8 | 304,5 | 304,4 |
| target/ di proyek | - | 133,8 | - |
| Cache build bersama | - | ~/.cargo/build/laravel-rust **1.659,7** | %LOCALAPPDATA%\go-build 767,5 |
| Cache unduhan | Composer 34,8 | ~/.cargo/registry 382,6 | ~/go/pkg/mod 614,6 |
| Toolchain | herd-lite\bin 44,6 | ~/.rustup 1.441,6 (MSVC + GNU) + VS Build Tools ~6,4 GB | Go SDK 235,9 |
| Hasil siap deploy | folder 45 MB (vendor 44) | binary 41,9 MiB | binary 50,9 MiB (35,6 MiB dengan -s -w) |

## 4. Hasil curl C1-C5 (keluaran asli lengkap di 07_curl_*.log)
| | PHP | Rust | Go |
|---|---|---|---|
| C1 tambah | **201 Created** + JSON | **200 OK** + JSON | **200 OK** + JSON |
| C2 daftar | 200, array 1 catatan | 200 | 200 |
| C3 tanpa judul | 422 `{"message":"The title field is required.","errors":{"title":["The title field is required."]}}` | 422, JSON identik | 422, JSON identik |
| C4 id 999 | 404 `No query results for model [App\\Models\\Note] 999` + trace panjang (APP_DEBUG=true) | 404 `{"message":"Not Found"}` | 404 `{"message":"db: no row in notes matched the query"}` |
| C5 id abc | 404 (sama seperti C4, "abc") | 404 `{"message":"Not Found"}` | 404 `{"message":"db: no row in notes matched the query"}` |

## 5. Percobaan salah ketik `app.nam`
- PHP: tidak ada error. `curl /halo` -> `HTTP/1.1 200 OK` dengan isi `Selamat datang di ` (nama kosong).
- Rust: `error[E0609]: no field `nam` on type `laravel::config::app::App`` + `help: a field with a similar name exists` (menyarankan `name`). cargo build 1,3 s.
- Go: `routes\web.go:16:61: config.From(r).App.Nam undefined (type config.App has no field or method Nam)`. go build 1,2 s.
- Rust tanpa `#[validate(anyone)]`: `` error[E0277]: `StoreNote` doesn't say who may submit it `` (+ saran anyone/authenticated/authorize) dan `this function can't handle requests` pada route.post.

## 6. Uji beban (satu laptop, satu kali jalan; detail di 09_ukur.md)
| | RAM diam (WorkingSet) | Requests/s | p50 | p99 |
|---|---|---|---|---|
| Rust release | 34,0 MB | 12.965 | 3,82 ms | 4,73 ms |
| Go binary | 23,2 MB | 16.609 | 2,53 ms | 9,57 ms |
| PHP Octane+FrankenPHP | tidak bisa di Windows | - | - | - |
| PHP RoadRunner (rr.exe langsung, 16 worker) | 500,7 MB (rr 40,6 + 16 php 460,1) | 1.792 | 25,38 ms | 51,67 ms |

Uji PHP RoadRunner ditambahkan kemudian; rincian di bagian 10.

## 7. Perbedaan draf vs kode final
Ketiga draf kode (PHP, Rust, Go) **terkompilasi dan jalan apa adanya**. Yang perlu ditambahkan ke naskah (detail di 06_perbedaan.md, diff di 06_diff_*.patch):
1. Go: jalankan **`go mod tidy`** setelah mengganti driver ke sqlite, sebelum `laravel migrate` (kalau tidak: `go: updates to go.mod needed; to update it: go mod tidy`).
2. Go: migrasi harus terdaftar di `database/migrations/migrations.go` (otomatis bila pakai `laravel make:migration`).
3. Rust: tiga route API diletakkan sebelum `route.fallback(...)` bawaan; perlu `use crate::http::handlers::notes;`. Go perlu `import "app/handlers/notes"`. PHP perlu `use App\Http\Controllers\NoteController;`.
4. PHP mengembalikan 201 untuk POST, Rust dan Go 200.

## 8. Keanehan dan hal yang perlu diketahui
1. **laravel.com/install.ps1 dan laravel.com sendiri** membalas 403 (Cloudflare challenge, `Cf-Mitigated: challenge`) dari jaringan laptop ini. `laravel.com/install.sh` mengalihkan (302) ke github.com/laravel/cli-releases. php.new untuk Windows juga memanggil laravel.com/install.ps1, jadi akan gagal di bagian Laravel CLI di jaringan ini.
2. **Installer PowerShell Laravel CLI v0.5.0 tidak bisa di-parse oleh Windows PowerShell 5.1** (bawaan Windows 11): baris 719 `[Console]::WriteLine("   $(Format-LaravelCodeSpans "" $Message)")` -> `The string is missing the terminator`. Mungkin jalan di PowerShell 7 (pwsh), tidak sempat diuji karena pwsh tidak terpasang.
3. **Rust di Windows wajib Visual Studio Build Tools (MSVC)**: toolchain GNU gagal (`error calling dlltool 'dlltool.exe': program not found`, lalu `dlltool ... CreateProcess` meski PATH ditambah). VS Build Tools 2026 butuh admin (UAC), ~35 menit, ~6,4 GB (3,52 GB BuildTools + 1,68 GB Windows Kits + 1,22 GB cache paket), dan meminta restart (tidak dilakukan; Rust tetap jalan).
4. Go .msi butuh admin; dipakai zip resmi + PATH user.
5. `laravel new` tanpa terminal interaktif tidak mengajukan pertanyaan apa pun dan hanya mencetak JSON `{"success":true,...}`; PHP memakai bawaan: tanpa starter kit, SQLite, npm terpasang, Laravel Boost terpasang. Daftar pertanyaan interaktif TIDAK tercatat (perlu direkam ulang di terminal sungguhan).
6. Di herd-lite\bin masih ada laravel.phar/laravel.bat (installer PHP lama 5.10.0 dari php.new Feb 2025); `laravel --version` sempat menampilkan "Laravel Installer 5.10.0" sebelum laravel.exe dipasang.
7. `laravel dev` Rust menjalankan DUA `cargo run` (server dan queue:work) lewat nodemon, sehingga keduanya bersaing mengompilasi setiap simpan; Go memakai air (`go run github.com/air-verse/air@v1.67.4`), PHP memakai `php artisan serve` (tanpa kompilasi).
8. Go: `GET /api/version` bawaan mengembalikan `{"laravel":"0.1.0"}` walau modul v0.2.0. Rust mengembalikan "0.2.0".
9. Octane FrankenPHP: `FrankenPHP binaries are only available for Linux and macOS. On Windows, use WSL or Docker.`
10. Di Windows binary Go dibangun dengan `go build -o app.exe .` (bukan `-o app` seperti di dokumentasi) supaya langsung bisa dijalankan; varian `-o app` tidak diuji.
11. Selama uji terlihat proses installer XAMPP (xampp-windows-x64-8.2.12) berjalan di laptop; bukan dari uji ini dan tidak disentuh.

## 9. Yang diubah di laptop
- Ditambah ke PATH user: `C:\Users\ASUS\.config\herd-lite\bin`, `C:\Users\ASUS\sdk\go\bin`, `C:\Users\ASUS\go\bin`. (`~\.cargo\bin` BELUM ada di PATH user; tambahkan bila perlu.)
- Terpasang: PHP/Composer/Laravel CLI (herd-lite\bin), Go (~\sdk\go), toolchain Rust MSVC 1.100.1 + GNU (tidak terpakai), Visual Studio Build Tools 2026, oha (~\.cargo\bin).
- Folder kerja: `C:\Users\ASUS\laravel-tiga-bahasa` (catatan-php, catatan-rust, catatan-go, catatan-php-deploy [salinan uji Octane], catatan-rust-gagal1 & -gagal2 [percobaan GNU], alat\). Cache GNU gagal disisihkan ke `~\.cargo\build\laravel-rust-gnu-gagal`. Tidak ada yang dihapus di luar folder kerja.

## 10. Uji beban PHP (RoadRunner)
Dikerjakan 4 Desember 2026, 23.41 sampai 23.47 WIB, di laptop dan folder yang sama (catatan-php-deploy, salinan bersih catatan-php), Windows 11 native tanpa WSL. Log mentah: 10_php_roadrunner.log.

**Versi:** laravel/octane v2.26.0, RoadRunner (rr.exe) 3.3.2 (build 2026-12-03, go1.27.4, windows/amd64), spiral/roadrunner-cli 3.1.0, spiral/roadrunner-http 4.2.1, roadrunner/worker 3.8.2, roadrunner/goridge 4.6.0, laravel/framework 13.45.0, PHP 8.5.13 NTS (OPcache CLI aktif, JIT mati), oha 1.17.0.

**Persiapan:** composer require laravel/octane spiral/roadrunner-cli spiral/roadrunner-http (57,4 s). .env: APP_ENV=production, APP_DEBUG=false, LOG_LEVEL=warning, SQLite database/database.sqlite berisi 20 catatan (no. 1 "Jadwal piket", sisanya "Catatan N", sama seperti data Rust dan Go; respons GET /api/notes 2.919 byte). Lalu config:cache dan oute:cache.

**Kendala di Windows (apa adanya):**
1. php artisan octane:install --server=roadrunner mengunduh r.exe 3.3.2 (77,4 MB) dengan benar, lalu gagal: ErrorException chmod(): No such file or directory di InstallsRoadRunnerDependencies.php:206 (Octane memanggil chmod(base_path('rr')), padahal di Windows berkasnya r.exe). Dijalankan sekali lagi: INFO Octane installed successfully. (OCTANE_SERVER=roadrunner ditulis ke .env, config/octane.php dibuat).
2. php artisan octane:start --server=roadrunner --workers=16 --port=8000 **gagal langsung**: Error Undefined constant "Laravel\Octane\Commands\Concerns\SIGINT" di InteractsWithServers.php:174. Konstanta SIGINT/SIGTERM/SIGHUP berasal dari ekstensi pcntl yang tidak ada untuk PHP Windows. Artinya **octane:start tidak bisa dipakai di Windows native** (sama seperti FrankenPHP, tetapi alasannya berbeda).
3. .rr.yaml yang dibuat r get-binary adalah contoh umum RoadRunner (jobs, kv, metrics, server.command: php app.php), bukan konfigurasi Octane.

**Yang tetap bisa diukur:** RoadRunner sendiri jalan di Windows. r.exe serve dijalankan langsung dengan isi yang sama dengan yang dirakit Octane (worker endor/bin/roadrunner-worker milik Octane, 16 worker, max_jobs 500, relay pipes, static, log warn, APP_ENV=production, LARAVEL_OCTANE=1). Siap dalam 0,88 s. **Ini bukan octane:start**, tetapi aplikasi tetap dilayani oleh worker Octane yang tinggal di memori.

| PHP | RAM diam (WorkingSet) | Requests/s | Rata-rata | p50 | p99 | RAM sesudah uji |
|---|---|---|---|---|---|---|
| RoadRunner 3.3.2 + worker Octane, 16 worker (rr.exe langsung) | **500,7 MB** total (rr 40,6 MB + 16 php 460,1 MB, ~26 MB per worker); Private 258,3 MB | **1.792** | 27,92 ms | **25,38 ms** | **51,67 ms** | 726,1 MB (Private 272,8 MB) |
| PEMBANDING, BUKAN Octane: php artisan serve | 105,4 MB (2 proses php: 57,3 + 48,1); Private 34,4 MB | 145,5 | 349,45 ms | 354,60 ms | 368,26 ms | - |

oha: 17.887 respons 200, 50 "aborted due to deadline" (RoadRunner); 1.407 respons 200, 50 aborted (serve). Sukses 100%.

**Dibandingkan Rust dan Go di laptop yang sama:** Go 16.609 req/s (RAM diam 23,2 MB), Rust 12.965 req/s (34,0 MB), PHP RoadRunner 1.792 req/s (500,7 MB dengan 16 worker). php artisan serve (server pengembangan satu proses) hanya 145 req/s dan bukan cara produksi. Ini satu kali jalan di satu laptop Windows, oha di mesin yang sama; jangan dijadikan klaim umum. Di Linux (dengan octane:start normal) angkanya bisa berbeda.

**Yang diubah di laptop pada langkah ini:** hanya di catatan-php-deploy (composer.json/lock, vendor, rr.exe, .rr.yaml, config/octane.php, .env, cache config/route, 19 catatan tambahan di database.sqlite). Server sudah dihentikan; port 8000 bebas.