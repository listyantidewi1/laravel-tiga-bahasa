# Remotion, peserta: fable

- Model (dari init): `claude-fable-5-2`
- MP4 terender: YA (8.88 MB) -> video\T-fable.mp4
- ffprobe: stream|width=1920|height=1080|r_frame_rate=30/1|
format|duration=8.000000
- Log jalan:
```
[2026-12-10 21:13:24] awal: remotion-dasar disalin (termasuk node_modules)
[2026-12-10 21:13:24] ANTHROPIC_API_KEY ada, panjang 106 karakter
[2026-12-10 21:13:24] mode: anthropic
[2026-12-10 21:13:24] modal: 3 USD
[2026-12-10 21:13:24] mulai claude --model claude-fable-5-2
[2026-12-10 21:22:55] claude selesai, kode keluar 
[2026-12-10 21:22:55] waktu total: 9.5 menit
[2026-12-10 21:22:55] SELESAI T fable
```
- Pemanggilan tool: 7; error: 1; per tool: Bash=4, Write=2, Read=1
- Result: subtype=success, is_error=False, num_turns=8, duration_ms=554977, total_cost_usd=2.9942805999999997

## Contoh error tool
- File does not exist. Note: your current working directory is D:\Projects\uji-claude-gratis\remotion-T-fable.

## Pesan akhir model
Anggaran saya hampir habis, jadi saya berhenti di sini. Video sudah jadi, tetapi **belum saya periksa secara visual**.

## Yang sudah selesai
- Komposisi `Lucu3D` (1920x1080, 30 fps, 240 frame) ada di `src/Lucu3D.tsx` dan terdaftar di `src/Root.tsx`.
- `npx remotion render Lucu3D out/lucu3d.mp4 --gl=angle` berhasil pada percobaan pertama: 240/240 frame, 9,3 MB.
- `npx tsc --noEmit` lolos tanpa error.

## Yang belum
Saya mencoba membuat lembar kontak dari enam frame kunci untuk mengecek tampilan, tetapi perintah ffmpeg-nya gagal (salah kutip filter) dan anggaran tidak cukup untuk mengulang. Jadi posisi, ukuran, dan waktu semua objek hanya berdasarkan perhitungan di kode, belum pernah saya lihat hasilnya.

Hal yang paling mungkin perlu disetel saat Anda menonton:
- **Tangan robot ke keyboard:** robot berdiri di samping meja, bukan di depan laptop, supaya wajah dan layar sama-sama terlihat kamera. Tangannya bisa saja tidak pas di atas keyboard.
- **Titik koma saat ditempel:** titik koma terbang dari atas tangan robot ke layar; tangan robot mungkin tidak benar-benar menyentuhnya.
- **Teks "Error!"** bisa sedikit menutupi kepala robot saat melompat.

## Isi animasi
Robotnya bernama Bito (badan toska, kepala putih, mata menyala biru).

1. **Detik 0–3:** Bito mengetik, baris kode muncul di layar, ia melirik kamera sambil tersenyum; judul "Robot Kecil & Titik Koma yang Hilang" turun dari atas.
2. **Detik 3–5,5:** layar berkedip merah dengan tanda silang, laptop bergetar dan berasap, Bito melompat dan kepalanya berputar dua kali; teks "Error!" merah muncul.
3. **Detik 5,5–8:** titik koma kuning raksasa muncul, Bito menerjang dan menempelkannya, layar jadi hijau, konfeti meledak, Bito berjoget; teks "Satu titik koma bisa mengubah segalanya." muncul di bawah.

Aturan lain dipenuhi di kode: `ThreeCanvas`, semua objek dari geometri three.js, kamera bergerak sepanjang video, ada bayangan dan beberapa lampu, dan semua gerakan dihitung dari `useCurrentFrame()` tanpa `useFrame` atau waktu nyata. Teks memakai font sistem (Segoe UI, Consolas).

Semua waktu adegan diatur lewat konstanta `T_ERR`, `T_IDEA`, `T_GO`, `T_HIT`, `T_DANCE` di bagian atas `src/Lucu3D.tsx`. Perubahan belum di-commit.

## Daftar periksa (dinilai dari frame detik 1, 2.5, 4, 5, 6.5, 7.7)
1. Tokoh robot lucu, konsisten, ekspresif: YA. Robot "Bito" berkepala putih membulat dengan layar wajah, badan toska, antena yang warnanya berubah (biru, merah, hijau), ekspresi senyum (detik 1), alis marah dan mata melotot (detik 6,5), tertawa lebar (detik 7,7).
2. Adegan 1 (mengetik, judul): YA. Panggung bundar dengan bentuk-bentuk geometri melayang, meja bundar, laptop, judul "Robot Kecil & Titik Koma yang Hilang" dan subjudul "Bito lagi asyik ngoding... tik-tik-tik!". Sebagian bentuk melayang menimpa judul.
3. Adegan 2 (Error!, asap, kaget, kepala berputar): YA. Latar berubah merah, "Error!" besar 3D dengan "SyntaxError: ';' hilang di baris 5", layar merah bertanda X, asap, robot mengangkat tangan dan kepalanya berputar (detik 4 tampak dari samping).
4. Adegan 3 (titik koma raksasa, layar hijau, joget, teks penutup): SEBAGIAN. Layar hijau, konfeti, robot berjoget, teks penutup dengan "titik koma" berwarna kuning: YA. Tetapi titik koma raksasa tampak seperti dua balon kuning di layar, bentuk ";" kurang jelas, dan di detik 6,5 tertutup asap.
5. 3D sungguhan (cahaya, bayangan, gerak kamera): YA. Bayangan, pencahayaan lembut, warna latar berubah per adegan, kamera berpindah sudut.
Skor: 4,5/5. Waktu 9,5 menit, hanya 7 pemanggilan tool (1 error). Kode ditulis hampir sekaligus dan render pertama langsung berhasil. Biaya 2,99 USD dari modal 3 USD (dihitung Claude Code dengan harga API, kunci ANTHROPIC_API_KEY). Fable jujur menyatakan belum memeriksa hasil secara visual karena perintah ffmpeg-nya salah kutip dan anggaran habis, lalu menebak dengan tepat bagian yang mungkin bermasalah.

