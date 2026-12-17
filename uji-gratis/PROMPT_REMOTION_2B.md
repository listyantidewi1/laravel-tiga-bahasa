Di proyek Remotion ini, buat komposisi baru bernama `Muat`, ukuran 1920x1080, 30 fps, durasi 15 detik. Ini animasi penjelasan berjudul "Kenapa model AI besar tidak muat di laptopku?".

Adegan:
1. Detik 0–3: judul muncul. Di bawahnya tampil sebuah laptop sederhana yang digambar dengan kode, dengan dua "wadah": VRAM 4 GB (kecil, hijau) dan RAM 16 GB (lebih besar, biru).
2. Detik 3–7: balok "Model 4B (3,3 GB)" jatuh ke wadah VRAM, tetapi hanya sebagian yang masuk. Sisanya tumpah ke RAM. Label "29% GPU / 71% CPU" muncul, dan sebuah speedometer berhenti di "±9 token/detik".
3. Detik 7–11: balok "Model 30B (25 GB)" yang jauh lebih besar jatuh. Kedua wadah meluap, laptop bergetar, dan muncul tanda silang merah dengan teks "Kehabisan memori".
4. Detik 11–15: awan dengan tulisan "Cloud" muncul dan menampung model 30B dengan mudah. Lalu muncul teks penutup "Model besar? Jalankan di cloud, atau pilih yang kecil." dan layar memudar ke gelap.

Aturan:
- Semua digambar dengan kode (div, SVG, atau CSS). Jangan memakai gambar, font, atau berkas dari internet. Tidak perlu suara.
- Pakai `useCurrentFrame`, `interpolate`, `spring`, dan `Sequence` dari Remotion.
- Ukuran balok harus sebanding dengan angkanya: balok 25 GB jelas jauh lebih besar dari balok 3,3 GB.
- Render ke `out/muat.mp4` dengan `npx remotion render`.
