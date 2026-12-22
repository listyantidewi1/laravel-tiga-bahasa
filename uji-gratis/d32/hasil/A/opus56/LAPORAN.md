# Laporan: "Maling Tempe"

Film 24 detik, 1280×720, tanpa dialog dan suara. Semua bentuk, tekstur, dan gerak dibuat dengan kode di `src/`. Tidak ada unduhan dan tidak ada paket npm baru.

## Status poin penilaian

Kedelapan poin sudah dikerjakan. Kekurangan yang masih terlihat saya tulis di tiap poin.

| No | Poin | Status | Isi | Kekurangan |
|---|---|---|---|---|
| 1 | Warung lengkap | Selesai | Meja kayu, etalase kaca dua tingkat (tempe, tahu, pisang, label harga), kompor, wajan, elpiji, tiang bambu, terpal, spanduk, bangku, jalan, ruko, motor | Ruko dan motor sederhana, disamarkan dengan buram latar |
| 2 | Kucing | Selesai | Kepala, telinga, mata dengan pupil yang berubah, kumis, bulu, empat kaki bergantian, ekor lentur | Tepi bulu berbintik jika dilihat dekat |
| 3 | Penjual | Selesai | Proporsi manusia, mengaduk wajan, berbalik (kepala, lalu dada, lalu pinggul), ekspresi wajah | Wajah dan tangan masih bergaya kartun |
| 4 | Alur dan waktu | Selesai | Lihat tabel adegan | – |
| 5 | Kamera | Selesai | 12 bidikan: lebar, dekat, rendah, ikut lompatan, sudut pandang penjual, samping, mundur di akhir | – |
| 6 | Fisika | Selesai | Ancang-ancang dan goyang pantat, lompatan melengkung, gepeng saat mendarat, tempe jatuh, memantul, lalu diam | Gerak dihitung dengan rumus dari `t`, bukan simulasi fisika umum |
| 7 | Realistis | Selesai sebagian besar | Bahan PBR, matahari sore, bayangan lembut, kaca, uap, tekstur kayu, keramik, aspal, paving, dan batik | Hasilnya setara film animasi, belum fotorealistis. Kaca hanya memantulkan langit, tidak membiaskan |
| 8 | Komedi dan judul | Selesai | Jeda diam, lirikan mata, papan "DIJUAL", judul dengan huruf terakhir tergigit | Kelucuan belum diuji ke penonton |

## Adegan

| Detik | Kejadian |
|---|---|
| 0–5 | Warung sore hari, penjual menggoreng membelakangi etalase |
| 5–12 | Kucing mengendap dari kolong meja, melompat, menarik tempe dari etalase |
| 12–18 | Penjual berbalik. Kucing membeku seperti patung kucing pemanggil rezeki. Tempe jatuh dari mulutnya dan memantul. Penjual curiga |
| 18–21,3 | Penjual tertipu dan memasang papan "DIJUAL Rp 5.000". Kucing membacanya, lalu tersinggung |
| 21,3–24 | Kucing menyambar tempe dan kabur. Penjual terlambat menoleh. Judul mulai muncul di detik 22,5 |

## Hasil pemeriksaan

- `npm run build` berhasil. Ada satu peringatan bawaan Vite: ukuran berkas JS di atas 500 kB, karena three.js.
- `npm run cek` menghasilkan 13 gambar, 0 error, dan 0 peringatan.
- `window.__durasi = 24` dan `window.__setWaktu(detik)` ada, dan frame langsung digambar.
- Tiga waktu (9, 14,2, dan 23 detik) digambar ulang dengan urutan berbeda. Hasil pikselnya sama persis.
- Waktu per frame sekitar 0,65–0,93 detik, diukur sampai tangkapan layar selesai. Angka 18 ms di `konsol.txt` hanya mengukur pengiriman perintah gambar, jadi terlalu optimistis.
- Halaman perlu sekitar 5 detik untuk dimuat. Tangkapan pertama sesudahnya juga sekitar 5–6 detik, karena shader dan tekstur disiapkan di awal.

## Masalah yang ditemui

1. **Frame terlalu lambat** (sampai sekitar 1,5 detik). Saya meringankan model, menyederhanakan pantulan untuk bahan kasar, dan mengecilkan gambar latar.
2. **Tempe berhenti di luar bingkai.** Kamera saya turunkan dan lebarkan supaya pantulan sampai diamnya terlihat.
3. **Benda menutupi aksi**: tiang etalase menutupi gigitan, sutil menutupi wajah penjual saat berbalik. Kamera dan jalur sutil saya ubah.
4. **Cacat bentuk dan bahan**: bibir terbalik, celemek berlubang, mangkuk logam hitam, kaca terlalu putih, label harga terbaca terbalik dari belakang. Semua sudah diperbaiki.
5. **Angkot kedua mengganggu adegan kabur**, jadi saya hapus.

## Yang belum diuji

- Kelancaran pemutaran langsung di browser dengan kartu grafis biasa. Saya memeriksa frame satu per satu di pemeriksa ini, bukan video yang berjalan.
- Tampilan di komputer lain. Judul dan papan memakai font sistem, jadi bentuk hurufnya bisa berbeda jika font itu tidak ada.
