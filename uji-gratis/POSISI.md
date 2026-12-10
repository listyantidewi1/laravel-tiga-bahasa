# POSISI uji Claude Code gratis (model lokal)

Diperbarui: 2026-12-09 22:10 WIB

Keputusan Bu Dewi (22:02 WIB): tidak bisa pindah jaringan; uji LENGKAP apa adanya walau unduhan ±55 jam. Berkas besar di D:.

## Lokasi
- Log, PROMPT.md, skrip, ringkasan: folder ini (repo laravel-tiga-bahasa\uji-gratis).
- Installer: D:\ollama-installer\ ; model: D:\ollama-models (OLLAMA_MODELS, variabel pengguna).
- Salinan kerja: D:\Projects\uji-claude-gratis\_bersih (baseline, 2 test lulus) dan run-<peserta>.

## Selesai
- Langkah 0, 1 (log\01_spek.txt), 3 pemilihan (log\03_model.txt), 5 persiapan (PROMPT.md, log\05_persiapan.txt).

## Sedang berjalan
- skrip\pasang_ollama.ps1 (unduh installer 2 GB dengan resume, verifikasi tanda tangan, pasang senyap) lalu skrip\tarik_model.ps1 qwen3.5:4b.

## Urutan berikutnya
1. qwen3.5:4b selesai -> Langkah 4 (kecepatan), lalu skrip\jalankan_peserta.ps1 -Peserta qwen35-4b -Model qwen3.5:4b, lalu Langkah 7. Sambil itu tarik qwen3.5:9b.
2. qwen3.5:9b -> peserta qwen35-9b. 3. nemotron-3.5-lightning:30b-a3b -> peserta nemotron35-30b.
4. Langkah 9: RINGKASAN.md, commit ke cabang uji-claude-code-gratis, push.

## Melanjutkan bila terputus (PowerShell)
cd "D:\Documents\OneDrive - SMK Negeri 12 Malang\Documents\video informatika\doc\laravel-tiga-bahasa\uji-gratis\skrip"
.\pasang_ollama.ps1            # aman diulang; melanjutkan unduhan installer
.\tarik_model.ps1 qwen3.5:4b   # aman diulang; ollama pull melanjutkan

## Pembaruan 2026-12-09 23:25 WIB
- Sesi sempat terputus; curl installer tetap jalan (1.200 MB / 1.934 MB). Rantai lanjutan disambung lagi: tunggu curl -> pasang_ollama.ps1 -> tarik_model.ps1 qwen3.5:4b.
- Usulan pembanding (menunggu persetujuan Bu Dewi langsung di thread):
  (A) Claude asli: .\jalankan_peserta.ps1 -Peserta claude -Model <opus terbaru> -Mode claude
  (B1/B2) OpenRouter: perlu Bu Dewi menyimpan OPENROUTER_API_KEY (variabel pengguna); batas biaya 2 dolar.
      .\jalankan_peserta.ps1 -Peserta openrouter-gratis -Model <model:free> -Mode openrouter
      .\jalankan_peserta.ps1 -Peserta openrouter-murah -Model <model> -Mode openrouter

## Pembaruan 2026-12-10 00:52 WIB
- Selesai: B1 openrouter-gratis, B2 openrouter-murah, A claude (claude-opus-5-5); log\07_*.md.
- Model lokal terunduh: qwen3.5:4b 3,3 GB, qwen3.5:9b 6,6 GB, nemotron-3.5-lightning:30b-a3b 25 GB.
- Berjalan: skrip\jalankan_lokal_semua.ps1 (aman diulang; melewati peserta yang sudah punya 07_*.md).
- Tugas kedua Remotion: PROMPT_REMOTION.md ditulis. Persiapan remotion-dasar dan semua peserta Remotion dimulai SETELAH tugas Laravel lokal selesai.
- Menunggu balasan langsung Bu Dewi untuk peserta berbayar/kuota: Claude Haiku (Laravel + Remotion), Opus dan OpenRouter di tugas Remotion.

## Pembaruan 2026-12-10 01:35 WIB
- Selesai: haiku (claude-haiku-5-5) dan qwen35-4b (tidak selesai 45 menit, suite test rusak).
- Catatan: rangkaian jalankan_lokal_semua.ps1 melewatkan Langkah 4 untuk qwen3.5:9b (dan akan melewatkan nemotron) karena Select-String pada berkas yang belum ada menggagalkan kondisi if. Skrip sudah diperbaiki untuk pemakaian berikutnya; ukur kecepatan 9b dan nemotron dijalankan terpisah SETELAH rangkaian selesai:
  .\ukur_kecepatan.ps1 qwen3.5:9b ; .\ukur_kecepatan.ps1 nemotron-3.5-lightning:30b-a3b  (server dengan OLLAMA_CONTEXT_LENGTH=65536)

## Pembaruan 2026-12-10 05:20 WIB
- Tugas Remotion selesai untuk ketujuh peserta (log\R06_*, log\R07_*; frame\, video\, hasil-remotion\).
  Opus 5/5 (5,3 menit), Haiku 5/5 (2 menit), GLM 4,5/5 (1 menit, batang sama tinggi), nemotron :free 0/5 (video hitam, klaim sukses palsu),
  qwen3.5:4b 0/5 (tidak bisa di-bundle), qwen3.5:9b 0/5 (tidak mengubah berkas), nemotron 30B 0/5 (kehabisan memori).
- Total biaya OpenRouter seluruh uji: 0,05 USD.
- hasil-laravel\: kode hasil tiap peserta Laravel (tanpa vendor, node_modules, .env, .git, storage).
- RINGKASAN.md ditulis. Langkah 9: commit ke cabang uji-claude-code-gratis dan push.

## Pembaruan 2026-12-10 12:55 WIB: tugas 3 dan 4 SELESAI
- Atas permintaan Bu Dewi ditambahkan tugas 3 (kartun lucu, PROMPT_REMOTION_2.md, awalan W) dan tugas 4 (animasi informatif, PROMPT_REMOTION_2B.md, awalan M). Rantai: skrip\jalankan_tugas34_semua.ps1.
- Run Opus tugas 3 pertama (prompt masih mewajibkan stickman) dibatalkan; lognya di log\batal-20261210-0633\.
- Semua 14 run selesai dan dinilai (log\W07_*.md, log\M07_*.md). Hasil di RINGKASAN.md.
- Kode keluar 1 di rantai hanya berasal dari Remove-Item pada folder yang sudah tidak ada saat pembersihan; semua run sudah tercatat lengkap.
- Total pemakaian OpenRouter seluruh uji: sekitar 0,22 USD (batas 2 USD).
- Tidak ada lagi yang berjalan.

## Pembaruan 2026-12-10 21:45 WIB: tugas 5 (animasi 3D, modal 3 USD) SELESAI
- Peserta: Gemini 4 Carbon dan GPT-6.2 Astra (OpenRouter), Claude Fable 5.2 (ANTHROPIC_API_KEY, kredit API organisasi). Model lokal tidak diikutkan atas keputusan Bu Dewi.
- Proyek dasar 3D: D:\Projects\uji-claude-gratis\remotion-dasar-3d (@remotion/three 4.0.549, three 0.187.0, @react-three/fiber 9.8.2, @types/three). Rantai: skrip\jalankan_3d_semua.ps1; skrip\jalankan_remotion.ps1 kini punya -Modal, -Dasar, dan mode anthropic.
- Hasil: Carbon 5/5 (2,69 USD), Astra 4,5/5 (2,21 USD, setelah run pertama gagal 402 karena saldo), Fable 4,5/5 (2,99 USD). Rincian di RINGKASAN.md.
- Naskah dan video YouTube dikerjakan di cloud, bukan di laptop (keputusan Bu Dewi).
- Tidak ada yang berjalan.
