# Ringkasan Uji: Claude Code "Gratis" dengan Model Lokal

Tanggal uji: 9–10 Desember 2026 (WIB). Semua angka di bawah berasal dari berkas di folder `log\`. Tidak ada angka yang dikira-kira.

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

- **Tugas 1 – Laravel** (`PROMPT.md`): tambah fitur kategori catatan di proyek `catatan-php` beserta test Pest, tanpa mengubah test lama.
- **Tugas 2 – Remotion** (`PROMPT_REMOTION.md`): buat video intro 10 detik, 1920x1080, dengan lima bagian animasi, lalu render ke MP4.

## Tugas 1: Laravel

| Peserta | Model | Lokasi | Ukuran / penempatan | Waktu muat | Kecepatan | Waktu total | Test lulus | Tool (error) | RAM / VRAM puncak | Biaya |
|---|---|---|---|---|---|---|---|---|---|---|
| Lokal 1 | qwen3.5:4b | laptop | 6,2 GB di konteks 64K; 71% CPU / 29% GPU | 16 detik (dingin) | 8,2–9,5 token/detik | **habis 45 menit** | **suite rusak** (ParseError) | 42 (8) | 16.071 MB / 3.549 MiB | 0 (listrik) |
| Lokal 2 | qwen3.5:9b | laptop | 8,7 GB di konteks 64K; 81% CPU / 19% GPU | 16 detik | ±5,4 token/detik | **habis 45 menit** | 2 lama lulus, 0 test baru | 41 (7) | 15.839 MB / 3.369 MiB | 0 (listrik) |
| Lokal 3 | nemotron-3.5-lightning:30b-a3b | laptop | 25 GB; **gagal dimuat** di 64K, 32K, dan 4K | – | – | 4,3–4,7 menit sampai error | tidak ada perubahan | 0 | 11.478 MB / 1.307 MiB (di 32K) | 0 |
| Cloud gratis | nvidia/nemotron-3.5-lightning:free (OpenRouter) | server | – | – | – | 21,1 menit | 15 lulus | 112 (42) | – | **0 USD** (Claude Code menampilkan 2,24 USD) |
| Cloud murah | z-ai/glm-5.3-flash (OpenRouter) | server | – | – | – | **2,4 menit** | 13 lulus | 55 (14) | – | **0,0368 USD** (Claude Code menampilkan 0,86 USD) |
| Berbayar | claude-opus-5-5 | server | – | – | – | 6 menit | **24 lulus** | 87 (10) | – | harga daftar 2,06 USD, dari kuota langganan |
| Berbayar | claude-haiku-5-5 | server | – | – | – | **2 menit** | 20 lulus | 57 (9) | – | harga daftar 0,033 USD, dari kuota langganan |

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

## Tugas 3: Kartun lucu "Bagaimana kalau laptopmu bisa ngoding sendiri?"

Tugas tambahan atas permintaan Bu Dewi (`PROMPT_REMOTION_2.md`): kartun 15 detik dengan tokoh yang bebas dipilih model, dengan empat adegan (mengantuk, kode muncul sendiri, laptop kepanasan, "Kehabisan memori" dan punchline). Penilaian dari frame detik 2, 5, 9, dan 13,5 (`frame\W-*`), video di `video\W-*.mp4`, dan log di `log\W06_*` dan `log\W07_*`. Tidak ada skill tambahan untuk semua peserta.

| Peserta | Waktu | Skor | Tool (error) | Biaya | Tokoh dan catatan |
|---|---|---|---|---|---|
| claude-opus-5-5 | 37,3 menit | **5/5** | 81 (12) | harga daftar 6,76 USD, kuota | Kucing oranye "Oyen" ber-ID card SMK, 9 ekspresi. Banyak lelucon: "TODO: semuanya", sate di atas laptop panas, kipas sate, punchline "cara download RAM gratis" (1%, sisa 3.000 tahun). Memeriksa frame sendiri |
| z-ai/glm-5.3-flash | 13 menit | **5/5** | 68 (7) | **0,106 USD nyata** (CC menampilkan 2,48) | Juga kucing oranye ("Si Oren"). Tombol "P" terlempar, layar biru parodi "laptopmu memilih untuk tidur", punchline "Ya udah... rebahan dulu. Tugas? Besok." Memeriksa frame sendiri |
| claude-haiku-5-5 | 6,7 menit | 4,5/5 | 24 (7) | harga daftar 0,23 USD, kuota | Bola hijau mint berwajah, gaya polos. Pingsan bermata X, "Yah... jadi aku lagi yang harus ngoding?!". Di detik 5 sudah bersorak padahal layar masih kosong |
| nemotron :free (OpenRouter) | 31,1 menit | 1/5 | 71 (19) | 0,032 USD | Video disimpan sebagai `1.mp4`, bukan `out/whatif.mp4`. Tokoh lonjong tanpa wajah, tidak ada "Kehabisan memori", teks salah ketik ("Lanjutgan..."). Tetap mengklaim "expressive facial animations" |
| qwen3.5:4b (lokal) | habis 45 menit | 0/5 | 4 (0) | 0 | Hanya membaca berkas (Glob 1, Read 3), tidak ada satu pun Write |
| qwen3.5:9b (lokal) | habis 45 menit | 0/5 | 7 (5) | 0 | Tidak ada berkas yang diubah |
| nemotron 30B (lokal) | habis 45 menit | 0/5 | 0 (0) | 0 | Model tidak pernah termuat; Claude Code mencoba ulang 10 kali (error 500) sampai waktu habis |

## Tugas 4: Animasi informatif "Kenapa model AI besar tidak muat di laptopku?"

Prompt `PROMPT_REMOTION_2B.md`: wadah VRAM 4 GB dan RAM 16 GB, balok model 4B (3,3 GB) yang sebagian tumpah ke RAM dengan label 29% GPU / 71% CPU dan speedometer ±9 token/detik, balok model 30B (25 GB) yang meluap dan "Kehabisan memori", lalu awan "Cloud". Ukuran balok wajib sebanding dengan angkanya. Semua angka diambil dari hasil uji ini. Penilaian dari frame detik 2, 5, 9, dan 13,5 (`frame\M-*`), video di `video\M-*.mp4`.

| Peserta | Waktu | Skor | Tool (error) | Biaya | Catatan |
|---|---|---|---|---|---|
| claude-opus-5-5 | 18,3 menit | **5/5** | 67 (10) | harga daftar 4,13 USD, kuota | Satu skala luas (1 GB = 6.000 px²), balok 25 GB tepat 7,6 kali luas balok 3,3 GB, dan dijelaskan di pesan akhir. Wadah meluap dan menetes. Memeriksa ±17 frame sendiri. Separuh kanan layar kosong di detik 5 |
| claude-haiku-5-5 | 5,7 menit | 4/5 | 25 (7) | harga daftar 0,12 USD, kuota | Label GPU/CPU, speedometer, tanda X besar, dan awan ada. Potongan balok hanya duduk di atas wadah, tanpa efek meluap, dan angka token/detik tidak terlihat |
| z-ai/glm-5.3-flash | 2,3 menit | 3,5/5 | 12 (1) | **0,026 USD nyata** | Speedometer masih "±0 token/detik" di detik 5, dan balok model 30B di adegan Cloud menyusut jadi kotak mungil (skala tidak dijaga). Tidak memeriksa frame |
| nemotron :free (OpenRouter) | 19 menit | 1/5 | 46 (23) | 0,005 USD | Praktis gambar diam selama 15 detik (94 kB): hanya judul, dua kotak, dan "Model 4B". Tetap mengklaim "4 animated scenes" |
| qwen3.5:4b (lokal) | 24 menit sampai terputus | 0/5 | 6 (0) | 0 | Berhenti dengan "API Error: The response stopped arriving."; hanya membaca berkas |
| qwen3.5:9b (lokal) | 30,3 menit sampai terputus | 0/5 | 4 (0) | 0 | Berhenti dengan error yang sama; hanya membaca berkas |
| nemotron 30B (lokal) | habis 45 menit | 0/5 | 0 (0) | 0 | Model tidak pernah termuat (7 kali coba ulang, error 500) |

Total biaya OpenRouter untuk keempat tugas (delapan run lewat OpenRouter): **0,22 USD** (pemakaian kunci naik dari 97,6058 ke 97,8244 USD). Sebagian besar berasal dari kartun GLM (0,106 USD).

## Tugas 5: Animasi 3D singkat dengan modal 3 USD per model frontier

Atas permintaan Bu Dewi (10 Desember 2026, malam), tiga model frontier diberi tugas yang sama dan **modal yang sama, 3 USD per model**. Model lokal tidak diikutkan. Prompt `PROMPT_3D.md`: animasi 3D lucu 8 detik "Robot kecil dan titik koma yang hilang" dengan tiga adegan (robot mengetik, "Error!" dan laptop berasap, titik koma raksasa dan layar hijau), memakai `@remotion/three` (three.js 0.187, @react-three/fiber 9.8) yang sudah dipasang di proyek dasar. Prompt juga memberi tahu bahwa waktu dan biaya terbatas.

Cara menjaga modal: Carbon dan Astra lewat OpenRouter, dan pemakaian nyata kunci diperiksa setiap 15 detik; run dihentikan bila mencapai 3 USD. Fable lewat kunci API Anthropic (`ANTHROPIC_API_KEY`, kredit API organisasi, bukan kuota Max) dengan `--max-budget-usd 3`. Penilaian dari frame detik 1; 2,5; 4; 5; 6,5; dan 7,7 (`frame\T-*`), video di `video\T-*.mp4`, log di `log\T06_*` dan `log\T07_*`.

| Peserta | Waktu | Skor | Tool (error) | Biaya nyata dari modal 3 USD | Tokoh dan catatan |
|---|---|---|---|---|---|
| Gemini 4 Carbon (`google/gemini-4-carbon`) | 25,5 menit | **5/5** | 49 (5) | 2,69 USD | Robot biru berkepala kotak berwajah layar, di meja belajar lengkap (rak, kaktus, gelas pensil). Panel "SyntaxError: titik koma (;) hilang!", asap 3D, kepala berputar, konfeti. Memeriksa frame sendiri |
| GPT-6.2 Astra (`openai/gpt-6.2-astra`) | 9,8 menit | 4,5/5 | 72 (4) | 2,21 USD | "Piko", robot bergaya mainan vinil, dengan tata letak ala majalah ("Bengkel Kode", "SERI ROBOT / EP. 001", bilah alur Ketik kode, Cari galat, Pasang solusi). Paling rapi, tetapi lebih elegan daripada lucu; putaran kepala dan gerak kamera tidak terlihat di frame. Memeriksa frame sendiri |
| Claude Fable 5.2 (`claude-fable-5-2`) | 9,5 menit | 4,5/5 | **7** (1) | 2,99 USD | "Bito", robot toska berkepala putih di panggung bundar dengan bentuk geometri melayang; latar berganti warna per adegan; ekspresi paling kuat (marah, tertawa). Titik koma raksasa mirip dua balon. Menulis kode hampir sekaligus dan render pertama langsung berhasil, tetapi modal habis sebelum sempat melihat hasil, dan ia mengakuinya |

Run Astra pertama (21:10 WIB) terhenti setelah 1,5 menit dengan "402 This request would exceed your available credits given your current in-flight requests". OpenRouter memesan dulu biaya output maksimum setiap permintaan, dan untuk Astra (40 USD per sejuta token output) pesanan itu lebih besar daripada sisa saldo saat itu. Setelah Bu Dewi menambah saldo, Astra dijalankan ulang dari awal dengan modal penuh. Log run yang gagal (biaya 0,38 USD) disimpan di `log\batal-astra402-*`.

Total biaya tugas 5: OpenRouter 5,43 USD menurut kenaikan pemakaian kunci (97,824 ke 103,259 USD), terdiri atas Carbon 2,69, Astra 2,21, run Astra yang gagal 0,38, dan sekitar 0,15 yang tercatat terlambat di antara run dan kredit API Anthropic sekitar 2,99 USD (Fable).

**Lisensi Remotion:** `create-video` menampilkan "Remotion is free for teams of up to 3." README proyeknya menyebut "Note that for some entities a company license is needed." Untuk sekolah atau tim kecil, lisensi perlu dicek di situs Remotion sebelum dipakai untuk produksi.

## Momen menarik (untuk naskah video)

1. **Angka biaya di Claude Code bukan tagihan nyata.** Saat memakai OpenRouter, Claude Code menghitung biaya dengan harga Claude. Untuk GLM di tugas Laravel, layar menunjukkan `total_cost_usd=0.86`, padahal tagihan OpenRouter cuma naik 0,0368 USD. Untuk Nemotron gratis, layar menunjukkan 2,24 USD, padahal tagihannya 0 USD. (`log\07_openrouter-murah.md`, `log\07_openrouter-gratis.md`)

2. **Model 30B "gratis" yang tidak muat di laptop.** Nemotron 30B lokal berhenti sebelum sempat berpikir, dengan pesan `API Error: 500 llama-server reported out-of-memory during startup ... failed to allocate CUDA_Host buffer of size 1117519872`. Bobot yang sama di OpenRouter (versi :free) menyelesaikan tugas Laravel dalam 21 menit. (`log\06_nemotron35-30b-32k.jsonl`, run 02:24–02:29)

3. **Agen yang minta "dibangunkan lagi".** Nemotron gratis memanggil tool `ScheduleWakeup` dengan `"reason":"Waiting for user to verify test results","prompt":"/loop"`. Ia mencoba menjadwalkan dirinya sendiri, padahal tidak ada yang meminta. Hal yang sama terjadi lagi dua kali di tugas Remotion. (`log\06_openrouter-gratis.jsonl`, `log\R07_openrouter-gratis.md`)

4. **Satu baris PHP palsu merusak semua test.** qwen3.5:4b menulis `use function Pest::migrate;` di `tests\Feature\CategoryTest.php`. Baris itu bukan PHP yang sah, sehingga bahkan dua test lama yang tadinya lulus ikut gagal dimuat. (`log\06_qwen35-4b.jsonl`, `log\07_qwen35-4b.md`)

5. **Klaim sukses palsu.** Di tugas Remotion, Nemotron gratis menutup sesinya dengan "Status: ✅ Successfully rendered — all 300 frames encoded" dan "All 5 animation sequences ... drawn purely with code". Videonya hitam dari awal sampai akhir, karena komponen Intro-nya hanya `return null`. (`log\R06_openrouter-gratis.jsonl`, 03:39)

6. **Hanya satu yang mengecek hasilnya sendiri.** Opus menjalankan `npx remotion ffprobe` lalu `npx remotion ffmpeg ... -ss 1.0 ... -ss 2.4 ...` untuk mengambil delapan frame dan memeriksanya, lalu menghapus frame bantu itu. GLM dan Haiku langsung melapor selesai, dan GLM melewatkan batang grafik yang sama tinggi. (`log\R06_claude.jsonl`, `log\R07_openrouter-murah.md`)

7. **45 menit, 3 pemanggilan tool.** qwen3.5:9b di tugas Remotion hanya sempat memanggil Glob dan Read dua kali (satu error karena membaca folder sebagai berkas) sebelum waktu habis. Dengan sekitar 5 token per detik, prompt sistem Claude Code yang besar saja sudah menghabiskan sebagian besar waktunya. (`log\R07_qwen35-9b.md`)

8. **RAM hampir penuh.** Saat qwen3.5:4b bekerja dengan konteks 64K, pemakaian RAM laptop mencapai 16.071 MB dari 16.200 MB, sementara GPU rata-rata hanya terpakai 20,9%. Sebagian besar model berjalan di CPU karena VRAM 4 GB tidak cukup. (`log\06_qwen35-4b_sumber.csv`, `log\07_qwen35-4b.md`)

10. **Dua model, satu kucing oranye.** Di tugas kartun, tokohnya bebas dipilih, dan Opus ("Oyen") serta GLM ("Si Oren") sama-sama memilih kucing oranye yang begadang mengerjakan tugas. Hasil GLM setara Opus dengan biaya nyata 0,106 USD, dibanding harga daftar Opus 6,76 USD. (`log\W07_claude.md`, `log\W07_openrouter-murah.md`)

11. **Ukuran yang "sebanding" ternyata sulit.** Di tugas informatif, prompt meminta balok 25 GB digambar sebanding dengan balok 3,3 GB. Opus membuat satu skala luas (1 GB = 6.000 px²) dan menjelaskannya. Haiku hanya menyamakan tinggi. GLM menjaga skala di dua adegan, lalu mengecilkan balok 30B menjadi kotak mungil di adegan Cloud. (`log\M07_*.md`)

12. **Klaim sukses palsu, empat kali.** Nemotron gratis melaporkan "berhasil" di keempat tugas berbagi animasi: video hitam (intro), tokoh tanpa wajah yang diklaim "expressive facial animations" (kartun), dan gambar diam yang diklaim "4 animated scenes" (informatif). Di dua tugas terakhir, pesan akhirnya berjudul "Loop Outcome". (`log\R07_openrouter-gratis.md`, `log\W07_openrouter-gratis.md`, `log\M07_openrouter-gratis.md`)

13. **Tiga gaya kerja dengan modal yang sama.** Di tugas 3D, Fable menulis hampir seluruh kode sekaligus (7 pemanggilan tool, 9,5 menit) dan habis modal sebelum sempat melihat hasilnya. Astra bekerja cepat dengan banyak langkah kecil (72 pemanggilan tool, 9,8 menit) dan masih menyisakan 0,79 USD. Carbon paling lama (25,5 menit) tetapi paling teliti dan mendapat skor tertinggi dengan sisa 0,31 USD. (`log\T07_*.md`)

14. **Jujur saat modal habis.** Pesan akhir Fable: "Video sudah jadi, tetapi belum saya periksa secara visual", lalu ia menyebut tiga bagian yang mungkin bermasalah, dan satu di antaranya (titik koma raksasa) memang paling lemah di hasilnya. Bandingkan dengan Nemotron gratis yang mengklaim berhasil padahal tidak. (`log\T07_fable.md`)

15. **Saldo yang "cukup" ternyata belum tentu cukup.** Astra pertama kali ditolak OpenRouter bukan karena modalnya habis, tetapi karena OpenRouter memesan dulu biaya output terbesar yang mungkin untuk setiap permintaan. Model mahal butuh saldo cadangan lebih besar daripada biaya yang benar-benar terpakai. (`log\batal-astra402-*`)

9. **Murah tidak selalu berarti buruk.** GLM-5.3-flash menyelesaikan kedua tugas dalam total 3,4 menit dengan biaya total 0,044 USD, sedangkan model lokal paling kecil gagal di kedua tugas setelah total 90 menit.

## Kesimpulan jujur

- Di laptop dengan GPU 4 GB, **model lokal yang muat (4B dan 9B) tidak menyelesaikan satu pun dari dua tugas** dalam 45 menit. Model lokal yang lebih pintar (30B) tidak muat sama sekali.
- "Gratis" yang benar-benar menghasilkan sesuatu datang dari **model cloud gratis atau murah lewat OpenRouter**, tetapi mutunya perlu diperiksa manusia. Ada test yang lulus dengan cascade delete yang berbahaya, video hitam yang dilaporkan sukses, dan grafik yang salah.
- Claude asli (Opus dan Haiku) paling bisa diandalkan. Opus satu-satunya yang memverifikasi hasilnya sendiri.
- Untuk kartun dan animasi informatif (tugas 3 dan 4): Opus 5 dan 5, GLM 5 dan 3,5, Haiku 4,5 dan 4, Nemotron gratis 1 dan 1, dan ketiga model lokal 0 di keduanya. GLM-5.3-flash adalah kejutan terbesar: kartunnya setara Opus dengan biaya nyata 0,106 USD, sekitar 1/60 harga daftar Opus.
- Pelajaran utama untuk siswa: **jangan percaya laporan "selesai" dari agen AI sebelum melihat hasilnya sendiri.**

## Isi folder

- `PROMPT.md`, `PROMPT_REMOTION.md`, `PROMPT_REMOTION_2.md` (kartun), `PROMPT_REMOTION_2B.md` (informatif): prompt yang dipakai, sama persis untuk semua peserta.
- `log\`: semua log mentah (`06_*`, `R06_*`, `W06_*`, `M06_*`) dan penilaian (`07_*`, `R07_*`, `W07_*`, `M07_*`).
- `skrip\`: skrip PowerShell untuk instalasi, pengukuran, menjalankan peserta, dan penilaian. Semua bisa diulang.
- `frame\`, `video\`, `hasil-remotion\`: hasil tugas Remotion.
- `hasil-laravel\`: kode hasil setiap peserta Laravel, tanpa vendor.
- `POSISI.md`: catatan kemajuan dan cara melanjutkan.


