# Uji D32: Claude Opus 5.6 vs Claude Opus 5.5 vs Gemini Helium

Dua tugas, tiga peserta, prompt dan proyek awal yang sama. Semua peserta memakai **login langganan** (bukan kunci API).

| Peserta | Alat | Bayar | Batas |
|---|---|---|---|
| Claude Opus 5.6 (`opus56`) | Claude Code | langganan Claude | 45 menit per tugas |
| Claude Opus 5.5 (`opus55`) | Claude Code | langganan Claude | 45 menit per tugas |
| Gemini Helium (`helium`) | Antigravity CLI (`agy`) | langganan Gemini | 45 menit per tugas |

- Tugas G (`PROMPT_GRAFIK.md`): jawab 12 pertanyaan dari empat gambar di `grafik-dasar/gambar/` (grafik garis padat, peta warna, batang bertumpuk, denah petak). Tanpa menjalankan perintah apa pun. Penilaian: kunci jawaban (ditambahkan setelah semua peserta selesai), dengan toleransi untuk soal perkiraan.
- Tugas A (`PROMPT_ANIMASI.md`): film animasi 3D 24 detik "Maling Tempe" dengan three.js dari `animasi-dasar` (`npm run cek` memotret detik 0, 2, ..., 24). Penilaian: 8 poin di prompt, error di konsol, dan rekaman frame demi frame lewat `window.__setWaktu`.

Jalankan di PowerShell dari folder ini: `.\jalankan_d32.ps1 -Tugas G -Peserta opus56` (lalu `opus55`, `helium`; tugas `A` sama).
Log di `../log/D32_<tugas>_<peserta>*`, hasil di `hasil/<tugas>/<peserta>/`.
