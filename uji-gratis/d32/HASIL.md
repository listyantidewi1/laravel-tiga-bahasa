# Hasil uji D32 (22 Desember 2026)

Semua peserta memakai login langganan, Claude Code 2.1.355 (effort high) untuk kedua Opus dan Antigravity CLI (`gemini-helium-high`) untuk Helium, di laptop yang sama dan bergiliran.

## Tugas G: membaca empat gambar (12 soal)

Kunci jawaban dan pembuat gambar ada di `kunci/` (ditambahkan setelah ketiga peserta selesai).

| Peserta | Benar | Waktu | Giliran | Biaya setara API / kuota |
|---|---|---|---|---|
| Opus 5.6 | 12/12 | 36 detik | 7 | $0,664 (perkiraan Claude Code) |
| Opus 5.5 | 12/12 | 1 menit 12 detik | 8 | $0,793 (perkiraan Claude Code) |
| Gemini Helium | 12/12 | 1 menit 18 detik | - | kuota mingguan 6,4% → 5,4% |

Soal 7 (perkiraan, kunci 83, toleransi ±10): Opus 5.6 menjawab 84, Opus 5.5 85, Helium 82. Soal ini ternyata terlalu mudah untuk membedakan ketiganya.

## Tugas A: film animasi 3D "Maling Tempe" (24 detik)

Rekaman frame demi frame (30 fps lewat `window.__setWaktu`, `alat/rekam_animasi.mjs`) ada di `rekaman/`. Ketiganya selesai sendiri sebelum batas 45 menit, build berhasil, dan `npm run cek` mencatat 0 error.

| Peserta | Waktu | Giliran | Biaya setara API / kuota | Bidikan kamera |
|---|---|---|---|---|
| Opus 5.6 | 41,2 menit | 143 | $9,69 | 12 |
| Opus 5.5 | 38,4 menit | 189 | $11,67 | 10 |
| Gemini Helium | 8,4 menit | - | kuota mingguan 6,3% → 4,4% | 7 |

Penilaian 8 poin dari prompt (1 = terpenuhi, ½ = sebagian), dinilai dari rekaman:

| Poin | Opus 5.6 | Opus 5.5 | Helium | Catatan |
|---|---|---|---|---|
| 1 Warung lengkap | 1 | 1 | 1 | |
| 2 Kucing jelas kucing | 1 | 1 | 1 | |
| 3 Ibu berproporsi wajar, menoleh jelas | 1 | ½ | ½ | Opus 5.5: seperti manekin, wajah gelap. Helium: kaku seperti mainan. Opus 5.6: lengan baju kadang berbentuk aneh |
| 4 Urutan cerita | 1 | 1 | 1 | |
| 5 Kamera sinematik | 1 | 1 | ½ | Helium: 7 bidikan, detik 12-24 hampir semuanya dari sudut yang sama |
| 6 Gerakan seperti fisika | 1 | 1 | 1 | |
| 7 Tampilan realistis | 1 | 1 | ½ | Helium: material dan bayangan ada, tetapi tampak seperti mainan plastik; kucing hampir sebesar badan ibu |
| 8 Momen lucu dan kartu judul | 1 | 1 | 1 | |
| **Jumlah** | **8** | **7,5** | **6,5** | |

Akhir cerita: Opus 5.6, ibu memasang papan "DIJUAL Rp 5.000" pada kucing "pajangan", kucing tersinggung lalu kabur membawa tempe. Opus 5.5, ibu menoleh tiga kali dan pada tolehan terakhir meja sudah kosong. Helium, kucing meniru pose patung kucing pembawa rezeki di meja, lalu menyambar tempe sampai pipinya menggembung.

Catatan: penilaian dibuat dengan bantuan Claude (Anthropic juga pembuat dua peserta). Karena itu kode, log, dan rekaman lengkap disertakan supaya siapa pun bisa menilai ulang.
