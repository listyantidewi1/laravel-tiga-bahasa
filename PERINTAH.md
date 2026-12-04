# Semua perintah di video, urut per bab

Perintah di bawah ini sama dengan yang diketik di video. Semuanya dijalankan di **PowerShell, Windows 11**. Hasil aslinya ada di folder [`uji/`](uji/).

Kode di akhir tiap bab ada di cabang `bab-2`, `bab-3`, `bab-4`, dan `bab-5`.

## Bab 2 — Memasang alat

**PHP + Composer (php.new)**
```powershell
Set-ExecutionPolicy Bypass -Scope Process -Force; [System.Net.ServicePointManager]::SecurityProtocol = [System.Net.ServicePointManager]::SecurityProtocol -bor 3072; iex ((New-Object System.Net.WebClient).DownloadString('https://php.new/install/windows/8.5'))
php -v
composer -V
```

**Rust** (unduh `rustup-init.exe` dari https://rustup.rs; perlu Visual Studio Build Tools dengan beban kerja "Desktop development with C++")
```powershell
rustup update
rustc --version
```

**Go** (unduh dari https://go.dev/dl, lalu ekstrak atau jalankan pemasang .msi)
```powershell
go version
```

**Node.js, npm, dan Git**
```powershell
node -v
npm -v
git --version
```

**Laravel CLI**
```powershell
powershell -ExecutionPolicy Bypass -c "irm https://laravel.com/install.ps1 | iex"
laravel --version
Get-Command laravel -All
```

**Membuat tiga proyek**
```powershell
laravel new catatan-php --php
laravel new catatan-rust --rust
laravel new catatan-go --go
```

## Bab 3 — Isi proyek dan menjalankannya

```powershell
cd catatan-go
go mod tidy

cd ..\catatan-rust; laravel migrate
cd ..\catatan-go; laravel migrate
```

Percobaan salah ketik:
```powershell
cd ..\catatan-rust; cargo build
cd ..\catatan-go; go build ./...
```

Menjalankan server pengembangan:
```powershell
cd ..\catatan-php; composer run dev
cd ..\catatan-rust; laravel dev
cd ..\catatan-go; laravel dev
```

## Bab 4 — Tabel catatan

```powershell
cd ..\catatan-php
php artisan make:migration create_notes_table
php artisan migrate

cd ..\catatan-rust
laravel make:migration create_notes_table
laravel migrate

cd ..\catatan-go
laravel make:migration create_notes_table
laravel migrate
```

## Bab 5 — Route dan controller

```powershell
cd ..\catatan-php
php artisan install:api

cd ..\catatan-rust
cargo build
```

## Bab 6 — Mencoba API dengan curl

Jalankan server dulu (Bab 3), lalu di terminal lain:
```powershell
curl -s -i -X POST http://127.0.0.1:8000/api/notes -H "Accept: application/json" -H "Content-Type: application/json" -d '{"title":"Jadwal piket","body":"Senin: Dito dan Sinta"}'
curl -s -i http://127.0.0.1:8000/api/notes -H "Accept: application/json"
curl -s -i -X POST http://127.0.0.1:8000/api/notes -H "Accept: application/json" -H "Content-Type: application/json" -d '{"body":"Tanpa judul"}'
curl -s -i http://127.0.0.1:8000/api/notes/999 -H "Accept: application/json"
curl -s -i http://127.0.0.1:8000/api/notes/abc -H "Accept: application/json"
```

Catatan: di PowerShell lama (5.1), `curl` adalah alias `Invoke-WebRequest`. Ketik `curl.exe` bila perintah di atas tidak berjalan.

## Bab 7 — Build release dan uji beban

**Rust**
```powershell
cd catatan-rust
cargo build --release
```

**Go**
```powershell
cd catatan-go
go build -o app.exe .
```

**PHP** (salinan bersih untuk deploy, lalu Octane + RoadRunner)
```powershell
composer install --no-dev --optimize-autoloader
composer require laravel/octane spiral/roadrunner-cli spiral/roadrunner-http
php artisan octane:install --server=roadrunner
```

Di Windows, `php artisan octane:start` gagal (butuh ekstensi pcntl/SIGINT), dan FrankenPHP belum tersedia untuk Windows. Karena itu `rr.exe` dijalankan langsung dengan berkas `rr-min.yaml` berikut (ganti `<...>` dengan alamat di komputer Anda):

```yaml
version: '3'
rpc:
  listen: 'tcp://127.0.0.1:6001'
server:
  command: '<alamat php.exe> vendor/bin/roadrunner-worker'
http:
  address: '127.0.0.1:8000'
  middleware: ['static']
  static:
    dir: '<alamat proyek>/public'
  pool:
    num_workers: 16
    max_jobs: 500
    supervisor:
      exec_ttl: 30s
logs:
  mode: production
  level: warn
  output: stdout
  encoding: json
```

Set variabel lingkungan `APP_ENV=production`, `APP_BASE_PATH=<alamat proyek>`, dan `LARAVEL_OCTANE=1`, lalu:
```powershell
rr.exe -c rr-min.yaml serve
```

**Uji beban** (isi database dengan 20 catatan dulu, server dijalankan dengan `APP_DEBUG=false`)
```powershell
oha -z 10s http://127.0.0.1:8000/api/notes
```

Hasil di video berasal dari satu laptop (AMD Ryzen 7 7435HS, RAM 16 GB, Windows 11) dan bukan benchmark resmi. Angka lengkapnya ada di [`uji/09_ukur.md`](uji/09_ukur.md) dan [`uji/10_php_roadrunner.log`](uji/10_php_roadrunner.log).

## Bab 8 — Latihan

Tambahkan route `DELETE /api/notes/{note}` di ketiga versi, lalu bandingkan kodenya.
