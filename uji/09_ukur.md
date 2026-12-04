# Langkah 9 - Ukuran build dan uji beban (satu laptop, BUKAN benchmark resmi)

Laptop: AMD Ryzen 7 7435HS (8 inti/16 thread), RAM 15,8 GB, Windows 11 Home 26300, daya AC. Blender tidak berjalan. oha 1.17.0 berjalan di laptop yang sama (bersaing CPU dengan server). Server dijalankan dengan APP_DEBUG=false dan LOG_LEVEL=warning lewat variabel lingkungan; database SQLite berisi 20 catatan; GET /api/notes ~2,85 KiB per respons; oha default 50 koneksi.

## Waktu build
| | Build pertama | Build kedua (tanpa perubahan) | Satu berkas berubah | Ukuran binary |
|---|---|---|---|---|
| Rust `cargo build --release` | 248,6 s (4m 08s) | 1,2 s | 12,8 s | 43.909.120 byte (41,9 MiB) `target\release\catatan-rust.exe` |
| Go `go build -o app.exe .` | 96,9 s (GOCACHE kosong) | 0,8 s | 1,0 s | 53.419.008 byte (50,9 MiB); dengan `-ldflags "-s -w"` 37.327.360 byte (35,6 MiB) |
| PHP `composer install --no-dev --optimize-autoloader` | 23,7 s | - | - | folder siap deploy 45 MB (vendor 44 MB), tanpa node_modules |

Catatan: crate Rust dan modul Go sudah terunduh sebelumnya, jadi waktu unduh tidak termasuk. Di Windows dipakai `go build -o app.exe .` (varian `-o app` dari dokumentasi tidak diuji).

## RAM dan uji beban (oha -z 10s http://127.0.0.1:8000/api/notes)
| | RAM diam (WorkingSet / Private) | Requests/s | Rata-rata | p50 | p99 | Terlambat | RAM sesudah (WorkingSet / Private) |
|---|---|---|---|---|---|---|---|
| Rust release | 34,0 MB / 21,5 MB | 12.965 | 3,85 ms | 3,82 ms | 4,73 ms | 129.703 OK, 50 aborted (deadline) | 52,2 MB / 55,4 MB |
| Go binary | 23,2 MB / 53,1 MB | 16.609 | 3,00 ms | 2,53 ms | 9,57 ms | 166.295 OK, 49 aborted (deadline) | 43,3 MB / 71,7 MB (puncak WS 52,5 MB) |
| PHP Octane + FrankenPHP | GAGAL dipasang | - | - | - | - | - | - |

PHP: `php artisan octane:install --server=frankenphp` -> "ERROR FrankenPHP binaries are only available for Linux and macOS. On Windows, use WSL or Docker." Bagian uji beban PHP dilewati sesuai arahan. Sebagai pembanding kasar saja (BUKAN mode produksi): `php artisan serve` diam memakai 2 proses php (55,1 MB + 43,4 MB WorkingSet).

"aborted due to deadline" = permintaan yang masih berjalan saat 10 detik habis (normal di oha).
Pada uji ini Go lebih tinggi requests/s, Rust lebih rapat latensinya (p99 lebih kecil). Ini satu kali jalan di satu laptop; jangan dijadikan klaim umum.

Log mentah: 09_ukur_rust.log, 09_ukur_go.log, 09_rust_build.log, 09_go_build.log, 09_php_deploy.log, 09_php_octane.log, 09_pasang_oha.log

