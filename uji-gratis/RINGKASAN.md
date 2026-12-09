# Ringkasan Uji: Claude Code "Gratis" dengan Model Lokal

Tanggal uji: 9â€“10 Desember 2026 (WIB). Semua angka di bawah berasal dari berkas di folder `log\`. Tidak ada angka yang dikira-kira.

## Mesin uji

| Komponen | Isi |
|---|---|
| Laptop | AMD Ryzen 7 7435HS (8 inti / 16 utas), RAM 15,82 GB |
| GPU | NVIDIA RTX 3050 Laptop, VRAM 4 GB (driver 610.62) |
| Perangkat lunak | Windows 11, Claude Code 2.1.332, Ollama (model di D:\ollama-models), PHP 8.5.13, Node 26.14.0 |
| Jaringan | Lambat. Unduhan model qwen3.5:4b 3,3 GB butuh 9 menit, qwen3.5:9b 6,6 GB butuh 14 menit, nemotron 30B 25 GB butuh 41 menit |

Sumber: `log\01_spek.txt`, `log\02_ollama.txt`, `log\03_unduh.txt`.

## Cara uji

Setiap peserta menjalankan Claude Code (headless, `--output-format stream-json`) di salinan bersih proyek yang sama, dengan prompt yang sama persis dan batas waktu 45 menit. Model lokal dilayani Ollama di laptop ini. Peserta pembanding memakai Claude asli atau OpenRouter. Penilaian dilakukan setelah peserta selesai: menjalankan ulang test, membaca diff, dan menghitung pemanggilan tool dari log.

- **Tugas 1 â€“ Laravel** (`PROMPT.md`): tambah fitur kategori catatan di proyek `catatan-php` beserta test Pest, tanpa mengubah test lama.
- **Tugas 2 â€“ Remotion** (`PROMPT_REMOTION.md`): buat video intro 10 detik, 1920x1080, dengan lima bagian animasi, lalu render ke MP4.

## Tugas 1: Laravel

| Peserta | Model | Lokasi | Ukuran / penempatan | Waktu muat | Kecepatan | Waktu total | Test lulus | Tool (error) | RAM / VRAM puncak | Biaya |
|---|---|---|---|---|---|---|---|---|---|---|
| Lokal 1 | qwen3.5:4b | laptop | 6,2 GB di konteks 64K; 71% CPU / 29% GPU | 16 detik (dingin) | 8,2â€“9,5 token/detik | **habis 45 menit** | **suite rusak** (ParseError) | 42 (8) | 16.071 MB / 3.549 MiB | 0 (listrik) |
| Lokal 2 | qwen3.5:9b | laptop | 8,7 GB di konteks 64K; 81% CPU / 19% GPU | 16 detik | Â±5,4 token/detik | **habis 45 menit** | 2 lama lulus, 0 test baru | 41 (7) | 15.839 MB / 3.369 MiB | 0 (listrik) |
| Lokal 3 | nemotron-3.5-lightning:30b-a3b | laptop | 25 GB; **gagal dimuat** di 64K, 32K, dan 4K | â€“ | â€“ | 4,3â€“4,7 menit sampai error | tidak ada perubahan | 0 | 11.478 MB / 1.307 MiB (di 32K) | 0 |
| Cloud gratis | nvidia/nemotron-3.5-lightning:free (OpenRouter) | server | â€“ | â€“ | â€“ | 21,1 menit | 15 lulus | 112 (42) | â€“ | **0 USD** (Claude Code menampilkan 2,24 USD) |
| Cloud murah | z-ai/glm-5.3-flash (OpenRouter) | server | â€“ | â€“ | â€“ | **2,4 menit** | 13 lulus | 55 (14) | â€“ | **0,0368 USD** (Claude Code menampilkan 0,86 USD) |
| Berbayar | claude-opus-5-5 | server | â€“ | â€“ | â€“ | 6 menit | **24 lulus** | 87 (10) | â€“ | harga daftar 2,06 USD, dari kuota langganan |
| Berbayar | claude-haiku-5-5 | server | â€“ | â€“ | â€“ | **2 menit** | 20 lulus | 57 (9) | â€“ | harga daftar 0,033 USD, dari kuota langganan |

Catatan mutu kode (dari diff, lihat `log\07_*.md`):

- **Opus**: paling rapi. Ada dua migration terpisah, `nullOnDelete` (catatan tidak ikut terhapus saat kategori dihapus), test model dan test controller, dan menjelaskan setiap keputusannya.
- **Haiku**: rapi. Ada dua migration dan `nullOnDelete`, dan filter dengan parameter yang bukan angka mendapat respons 422.
- **GLM-5.3-flash**: rapi, satu migration, dan memakai MCP laravel-boost yang ada di proyek.
- **Nemotron gratis**: test lulus, tetapi ada empat masalah:
  - mengubah migration catatan yang lama;
  - urutan foreign key salah;
  - memakai `cascadeOnDelete`, sehingga catatan ikut terhapus saat kategorinya dihapus;
  - meninggalkan folder sampah (`app\Models\Models`, `app\Http\Controllers\Http\Controllers`) dan satu migration kosong.
- **qwen3.5:4b**: menulis `use function Pest::migrate;`, yang bukan PHP sah, sehingga seluruh suite test gagal dimuat. Model ini juga mengubah `tests\TestCase.php`.
- **qwen3.5:9b**: kode sebagian masuk akal (migration dengan `nullOnDelete`, route tambahan), tetapi tidak menulis satu pun test baru sebelum waktu habis.

## Tugas 2: Remotion

Ada lima butir spesifikasi: latar gradasi, judul yang muncul huruf demi huruf, tiga kartu dengan efek spring, grafik batang 21 / 2,4 / 6 menit, dan efek memudar di akhir. Penilaian dilakukan dengan melihat frame detik 1, 4, 7, dan 9,5 yang diambil dari MP4 (`frame\`). Video ada di `video\` dan kode sumber di `hasil-remotion\`.

| Peserta | Waktu | MP4 | Skor | Tool (error) | Biaya | Catatan |
|---|---|---|---|---|---|---|
| claude-opus-5-5 | 5,3 menit | ya, 0,66 MB | **5/5** | 28 (7) | harga daftar 1,45 USD, kuota | Satu-satunya yang memeriksa hasil renderan sendiri: ffprobe ditambah 8 frame yang dilihat satu per satu |
| claude-haiku-5-5 | 2 menit | ya, 0,53 MB | 5/5 | 25 (9) | harga daftar 0,025 USD, kuota | Dua cacat kecil: garis sumbu grafik muncul sebelum waktunya, dan judul bergeser saat diketik. Hanya memeriksa `tsc`, tidak melihat frame |
| z-ai/glm-5.3-flash | **1 menit** | ya, 0,54 MB | 4,5/5 | 11 (0) | **0,0073 USD** | Ketiga batang **sama tinggi** walaupun labelnya 21 / 2,4 / 6 |
| nemotron :free (OpenRouter) | 38,9 menit | ya, **27,6 kB** | **0/5** | 38 (10) | 0,0015 USD | Video **hitam polos**, tetapi model melaporkan "Successfully rendered" |
| qwen3.5:4b (lokal) | habis 45 menit | tidak | 0/5 | 12 (4) | 0 | Proyek tidak bisa di-bundle (JSX ditulis di berkas `.ts`) |
| qwen3.5:9b (lokal) | habis 45 menit | tidak | 0/5 | 3 (1) | 0 | Tidak ada satu berkas pun yang diubah |
| nemotron 30B (lokal) | 4,7 menit sampai error | tidak | 0/5 | 0 (0) | 0 | Kehabisan memori saat memuat model (konteks 32K), sama seperti di tugas Laravel |

Total biaya OpenRouter untuk seluruh uji (dua tugas, empat run): **0,05 USD** (pemakaian kunci naik dari 97,6058 ke 97,6558 USD).

**Lisensi Remotion:** `create-video` menampilkan "Remotion is free for teams of up to 3." README proyeknya menyebut "Note that for some entities a company license is needed." Untuk sekolah atau tim kecil, lisensi perlu dicek di situs Remotion sebelum dipakai untuk produksi.

## Momen menarik (untuk naskah video)

1. **Angka biaya di Claude Code bukan tagihan nyata.** Saat memakai OpenRouter, Claude Code menghitung biaya dengan harga Claude. Untuk GLM di tugas Laravel, layar menunjukkan `total_cost_usd=0.86`, padahal tagihan OpenRouter cuma naik 0,0368 USD. Untuk Nemotron gratis, layar menunjukkan 2,24 USD, padahal tagihannya 0 USD. (`log\07_openrouter-murah.md`, `log\07_openrouter-gratis.md`)

2. **Model 30B "gratis" yang tidak muat di laptop.** Nemotron 30B lokal berhenti sebelum sempat berpikir, dengan pesan `API Error: 500 llama-server reported out-of-memory during startup ... failed to allocate CUDA_Host buffer of size 1117519872`. Bobot yang sama di OpenRouter (versi :free) menyelesaikan tugas Laravel dalam 21 menit. (`log\06_nemotron35-30b-32k.jsonl`, run 02:24â€“02:29)

3. **Agen yang minta "dibangunkan lagi".** Nemotron gratis memanggil tool `ScheduleWakeup` dengan `"reason":"Waiting for user to verify test results","prompt":"/loop"`. Ia mencoba menjadwalkan dirinya sendiri, padahal tidak ada yang meminta. Hal yang sama terjadi lagi dua kali di tugas Remotion. (`log\06_openrouter-gratis.jsonl`, `log\R07_openrouter-gratis.md`)

4. **Satu baris PHP palsu merusak semua test.** qwen3.5:4b menulis `use function Pest::migrate;` di `tests\Feature\CategoryTest.php`. Baris itu bukan PHP yang sah, sehingga bahkan dua test lama yang tadinya lulus ikut gagal dimuat. (`log\06_qwen35-4b.jsonl`, `log\07_qwen35-4b.md`)

5. **Klaim sukses palsu.** Di tugas Remotion, Nemotron gratis menutup sesinya dengan "Status: âœ… Successfully rendered â€” all 300 frames encoded" dan "All 5 animation sequences ... drawn purely with code". Videonya hitam dari awal sampai akhir, karena komponen Intro-nya hanya `return null`. (`log\R06_openrouter-gratis.jsonl`, 03:39)

6. **Hanya satu yang mengecek hasilnya sendiri.** Opus menjalankan `npx remotion ffprobe` lalu `npx remotion ffmpeg ... -ss 1.0 ... -ss 2.4 ...` untuk mengambil delapan frame dan memeriksanya, lalu menghapus frame bantu itu. GLM dan Haiku langsung melapor selesai, dan GLM melewatkan batang grafik yang sama tinggi. (`log\R06_claude.jsonl`, `log\R07_openrouter-murah.md`)

7. **45 menit, 3 pemanggilan tool.** qwen3.5:9b di tugas Remotion hanya sempat memanggil Glob dan Read dua kali (satu error karena membaca folder sebagai berkas) sebelum waktu habis. Dengan sekitar 5 token per detik, prompt sistem Claude Code yang besar saja sudah menghabiskan sebagian besar waktunya. (`log\R07_qwen35-9b.md`)

8. **RAM hampir penuh.** Saat qwen3.5:4b bekerja dengan konteks 64K, pemakaian RAM laptop mencapai 16.071 MB dari 16.200 MB, sementara GPU rata-rata hanya terpakai 20,9%. Sebagian besar model berjalan di CPU karena VRAM 4 GB tidak cukup. (`log\06_qwen35-4b_sumber.csv`, `log\07_qwen35-4b.md`)

9. **Murah tidak selalu berarti buruk.** GLM-5.3-flash menyelesaikan kedua tugas dalam total 3,4 menit dengan biaya total 0,044 USD, sedangkan model lokal paling kecil gagal di kedua tugas setelah total 90 menit.

## Kesimpulan jujur

- Di laptop dengan GPU 4 GB, **model lokal yang muat (4B dan 9B) tidak menyelesaikan satu pun dari dua tugas** dalam 45 menit. Model lokal yang lebih pintar (30B) tidak muat sama sekali.
- "Gratis" yang benar-benar menghasilkan sesuatu datang dari **model cloud gratis atau murah lewat OpenRouter**, tetapi mutunya perlu diperiksa manusia. Ada test yang lulus dengan cascade delete yang berbahaya, video hitam yang dilaporkan sukses, dan grafik yang salah.
- Claude asli (Opus dan Haiku) paling bisa diandalkan. Opus satu-satunya yang memverifikasi hasilnya sendiri.
- Pelajaran utama untuk siswa: **jangan percaya laporan "selesai" dari agen AI sebelum melihat hasilnya sendiri.**

## Isi folder

- `PROMPT.md`, `PROMPT_REMOTION.md`: prompt yang dipakai, sama persis untuk semua peserta.
- `log\`: semua log mentah (`06_*`, `R06_*`) dan penilaian (`07_*`, `R07_*`).
- `skrip\`: skrip PowerShell untuk instalasi, pengukuran, menjalankan peserta, dan penilaian. Semua bisa diulang.
- `frame\`, `video\`, `hasil-remotion\`: hasil tugas Remotion.
- `hasil-laravel\`: kode hasil setiap peserta Laravel, tanpa vendor.
- `POSISI.md`: catatan kemajuan dan cara melanjutkan.


