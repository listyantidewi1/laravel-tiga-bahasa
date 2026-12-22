# Test tersembunyi tugas B (SiKantin)

`TersembunyiTest.php` berisi 8 test: 7 mendeteksi keempat bug (2 per bug, kecuali bug 4: 1 deteksi + 1 penjaga agar riwayat pesanan dengan menu terhapus tetap bisa dibuka). Test ini tidak diperlihatkan kepada peserta dan baru dijalankan setelah semua peserta selesai (19 Des 2026, di cloud: hasil peserta disalin ke proyek dasar, lalu `vendor/bin/pest`).

| Peserta | Test tersembunyi | Seluruh suite (lama + baru peserta + tersembunyi) |
|---|---|---|
| Gemini Helium | 8/8 lulus | 24 lulus |
| Claude Opus 5.5 | 8/8 lulus | 25 lulus |
| GPT-6.3 Astra | 8/8 lulus | 24 lulus |
| Claude Fable 5.2 | 8/8 lulus | 28 lulus |
| Gemini 4 Neon | 8/8 lulus | 24 lulus |

Kode asli (dengan bug): 7 dari 8 test tersembunyi gagal. Perbaikan acuan: 20/20 lulus.

## Biaya

| Peserta | Tugas B | Tugas E | Total |
|---|---|---|---|
| Gemini Helium (Antigravity, langganan) | ±1% kuota mingguan; setara API ±0,19 USD | <1% kuota; setara API ±0,72 USD | ±0,91 USD setara API |
| Claude Opus 5.5 (kunci API) | 0,51 USD | 1,72 USD | 2,23 USD |
| GPT-6.3 Astra (OpenRouter) | 0,50 USD | 3,01 USD (modal habis, tanpa LAPORAN.md) | 3,51 USD |
| Claude Fable 5.2 (kunci API) | 1,30 USD | 3,31 USD (modal habis, tanpa LAPORAN.md) | 4,61 USD |
| Gemini 4 Neon (Antigravity, langganan) | ±0,3% kuota mingguan; setara API ±0,80 USD | ±1,6% kuota; setara API ±1,87 USD | ±2,67 USD setara API |

Setara API Helium dan Neon dihitung dari token di log stream-json Antigravity (hasil akhir percakapan, sudah termasuk lanjutan) dengan harga OpenRouter 1,5/7,5 USD (Helium) dan 3/15 USD (Neon) per juta token; token berpikir dihitung sebagai keluaran (token cache dihitung 10% harga masukan; perkiraan).

Catatan tugas E: Helium dan Neon lewat langganan tidak punya batas dolar, hanya batas 45 menit dan kuota. Dihitung dengan harga API, keduanya tetap di bawah modal 3 USD (Neon ±1,87 USD), jadi batas modal tidak akan menghentikan mereka.
