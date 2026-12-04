# POSISI uji coba Laravel PHP / Rust / Go

Proyek (folder berat) dibuat di luar OneDrive: C:\Users\ASUS\laravel-tiga-bahasa
Catatan + log: folder ini (uji\)

## Langkah 0 - lingkungan (2026-12-04 21:57 WIB)
- OS: Windows 11 Home Single Language 10.0.26300 (build 26300), bukan admin
- WSL: TIDAK terpasang ("The Windows Subsystem for Linux is not installed") -> dikerjakan di Windows native (PowerShell)
- CPU: AMD Ryzen 7 7435HS, 8 inti / 16 thread; RAM 15,8 GB (bebas 7,4 GB saat cek)
- Disk: C: 61,5 GB bebas; D: 105,1 GB bebas
- Blender/render: tidak sedang berjalan saat cek (Blender 5.3 terpasang)
- Sudah ada: git 2.56.1.windows.2; Node v26.14.0 + npm 11.21.3 lewat fnm 1.39.0 (tidak aktif di PATH tanpa `fnm env`)
- Sisa lama: rustup 1.28.2 + toolchain stable-x86_64-pc-windows-msvc (rustc 1.91.0) di ~\.cargo, TIDAK ada di PATH
- Tidak ada: php, composer, go, laravel, oha, Herd, Visual Studio Build Tools (vswhere tidak ada, cl/link tidak ada)

## Langkah 1 - pemasangan (22:00-22:21)
- PHP 8.5.13 + Composer 2.8.12: laravel.com/install.ps1 kena 403 (Cloudflare challenge), jadi langkah php.new ditiru manual (unduh php.exe/composer dari download.herdphp.com ke ~\.config\herd-lite\bin) - 46 s. Lihat 01_pasang_php_laravel.log
- Laravel CLI 0.5.0: installer resmi laravel-cli-installer.ps1 v0.5.0 GAGAL di-parse di Windows PowerShell 5.1 (baris 719); dipasang dari zip GitHub (sha256 cocok). `laravel --version` -> "Laravel CLI 0.5.0"
- Go 1.27.4: .msi butuh admin -> zip resmi ke ~\sdk\go (unduh+ekstrak 213 s). 01_pasang_go.log
- Rust: rustup lama (1.28.2, rustc 1.91.0) diperbarui -> rustup 1.29.3, rustc 1.100.1 (306 s); toolchain GNU ditambahkan (174 s) tapi GAGAL untuk laravel-rust (dlltool). VS Build Tools 2026 sedang dipasang lewat winget (mulai 22:21). 01_pasang_rust.log
- Node v26.14.0 / npm 11.21.3 (sudah ada lewat fnm)

## Langkah 2 - laravel new
- catatan-php: 444,3 s, non-interaktif (tanpa pertanyaan; keluaran hanya JSON sukses). Default: tanpa starter kit, SQLite, npm dipasang, Boost dipasang. laravel/framework 13.45.0
- catatan-go: 194,2 s (bersamaan dengan Rust). go.laravel.com v0.2.0
- catatan-rust: GAGAL 2x dengan toolchain GNU (293 s lalu 44 s): dlltool tidak ada / tidak bisa membuat import library. Menunggu MSVC.

## Langkah 4-9 (PHP & Go) selesai sebagian
- Go SQLite: perlu `go mod tidy` sebelum `laravel migrate` (ditemukan saat uji). 04_sqlite_go.log
- Salah ketik: PHP diam (200, teks tanpa nama); Go gagal kompilasi. 05_*.log
- Kode draf PHP dan Go: kompilasi dan jalan APA ADANYA. 06_*.log
- curl: 07_curl_php.log, 07_curl_go.log
- Siklus ubah-simpan Go: 6,1 / 5,5 / 6,0 s. 08_siklus_go.log
- Build Go dingin 96,9 s, hangat 0,8 s, binary 50,9 MB (strip 35,6 MB). PHP siap deploy 45 MB. Octane FrankenPHP: tidak tersedia di Windows. 09_*.log

## Rust (22:21-23:22)
- VS Build Tools 2026 lewat winget: 2.098 s, ~6,4 GB. laravel new catatan-rust (MSVC): 175,7 s sukses.
- SQLite + migrate 80 s; salah ketik E0609; draf API jalan apa adanya; tanpa validate(anyone) -> E0277; curl OK; siklus 16,3/14,2/13,3 s.
- cargo build --release 248,6 s, binary 41,9 MiB; oha 1.17.0 dipasang (164 s).
## Langkah 9-10 (23:22-23:35)
- Uji beban: Rust 12.965 req/s (RAM diam 34 MB), Go 16.609 req/s (23,2 MB). PHP Octane tidak bisa di Windows.
- RINGKASAN.md ditulis; zip: uji\laravel-tiga-bahasa-uji.zip (843.018 byte, 338 entri; tanpa vendor/node_modules/target/.env/sqlite/exe).
## SELESAI

## Pemindahan (23:27, atas permintaan Bu Dewi "taruh di situ semua tidak apa")
- catatan-php, catatan-rust, catatan-go, catatan-php-deploy, alat dipindah (robocopy /MOVE, 63 s) dari C:\Users\ASUS\laravel-tiga-bahasa ke folder laravel-tiga-bahasa ini, lengkap dengan vendor/node_modules/target. OneDrive akan ikut menyinkronkannya.
- Cek sesudah pindah: php artisan --version OK, go build OK, cargo build OK (11,9 s).
- Yang tertinggal di C:\Users\ASUS\laravel-tiga-bahasa: catatan-rust-gagal1, catatan-rust-gagal2 (percobaan GNU yang gagal).
