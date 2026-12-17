# Laporan: Kota Kisi

Game dunia terbuka kecil di browser, dibuat dengan Three.js. Semua objek, tekstur, dan suara dibuat dengan kode di `src/`, tanpa berkas dari internet dan tanpa paket npm baru.

Cara main: `npm run dev`, lalu buka alamat yang muncul.

| Tombol | Fungsi |
|---|---|
| W A S D atau panah | Jalan / setir |
| Shift | Lari |
| E | Masuk / keluar mobil |
| Spasi | Rem tangan |
| H | Klakson |
| Tetikus (setelah klik) | Memutar kamera |

## Status fitur

Kesepuluh fitur sudah ada dan bisa dimainkan. Kolom terakhir menjelaskan bagaimana masing-masing diperiksa.

| No | Fitur | Isi | Pemeriksaan |
|---|---|---|---|
| 1 | Kota | 4x4 blok, 2 di antaranya taman; gedung beragam, trotoar, lampu jalan, zebra cross | Tangkapan layar |
| 2 | Jalan kaki dan mobil | WASD, E untuk masuk/keluar, termasuk mobil lalu lintas yang sedang pelan | `npm run cek` (jalan dan masuk), simulasi (keluar) |
| 3 | Fisika mobil | Percepatan, rem, selip samping, belokan mengecil saat cepat, tabrakan | Simulasi 180 detik menyetir acak: 0 kali menembus gedung |
| 4 | Kamera | Mengikuti dengan mulus dan mendekat bila terhalang gedung | Tangkapan layar, belum diuji khusus di gang sempit |
| 5 | Lalu lintas | 12 mobil di lajur kiri, berhenti di lampu merah dan kuning | Simulasi 120 detik: semua terus berjalan, berhenti paling lama 12 detik |
| 6 | Pejalan kaki | 28 orang, lari menjauh dari mobil yang mendekat, bangun lagi setelah tertabrak | Simulasi: pejalan berganti ke mode lari dan menjauh |
| 7 | Buronan | 1 sampai 3 bintang, polisi sebanyak bintang, hilang setelah 30 detik menjauh | 20 percobaan kabur dengan sopir robot: 12 lolos, 5 tertangkap, 3 masih dikejar setelah 240 detik |
| 8 | Misi | Ambil dan antar paket, batas waktu, panah, HUD, peta mini | Sopir robot menyelesaikan misi dan menerima uang |
| 9 | Siang dan malam | 60 detik = 1 hari; jendela, lampu jalan, dan lampu mobil menyala | Tangkapan layar siang dan malam |
| 10 | Suara | Mesin, klakson, sirene, benturan, dan denting dari Web Audio API | Berjalan tanpa error, **belum didengar telinga manusia** |

Tambahan di luar permintaan: bayangan matahari, serta penangkapan bila pemain diam terlalu lama di dekat polisi (kena denda dan kembali ke titik awal).

`npm run build` berhasil, dan `npm run cek` mencatat 0 error dan 0 peringatan. Vite masih memberi catatan bahwa berkas JS lebih dari 500 kB karena Three.js; ini bukan error.

## Yang belum atau masih sederhana

- Mobil dan orang tersusun dari bentuk kotak. Mobil tidak bisa penyok atau rusak.
- Tiang lampu jalan dan lampu lalu lintas bisa ditembus mobil.
- Pejalan kaki hanya mengelilingi bloknya dan tidak menyeberang jalan.
- Mobil lalu lintas tidak terdorong saat ditabrak, hanya berhenti sebentar. Bila macet lebih dari 7 detik, mobil itu mengabaikan penghalang selama 3 detik agar jalan tidak buntu, jadi sesekali bisa terlihat saling tembus.
- Cahaya lampu jalan dan lampu mobil berupa pendar di tanah, bukan sumber cahaya sungguhan, supaya tetap ringan.
- Tidak ada penyimpanan permainan, dan hanya ada satu jenis misi.
- Kelancaran (FPS) di kartu grafis sungguhan dan rasa menyetir belum diuji manusia. Kamera tetikus juga belum diuji.

## Masalah yang ditemui

1. **Pekerjaan terputus.** Modal API habis setelah modul pendukung selesai tetapi sebelum `main.js` ditulis. Pekerjaan dilanjutkan dari titik itu.
2. **FPS rendah di browser tanpa layar.** Simulasi dipecah menjadi langkah kecil (1/50 detik) supaya tabrakan tetap stabil.
3. **Polisi tidak seimbang.** Awalnya pemain 1 bintang bisa lolos tanpa pernah didekati, sedangkan pemain 3 bintang tidak lolos dalam 240 detik. Polisi kini tahu posisi pemain selama 8 detik pertama, tetapi melaju lebih lambat dan jarak pandangnya lebih pendek. Pada 3 bintang, kabur tetap sulit: robot hanya lolos 4 dari 9 kali.
4. **Bayangan mobil tampak lepas dari rodanya**, karena nilai `bias` bayangan terlalu besar. Nilainya sudah dikecilkan.
5. **`npm run cek` tidak menjangkau semua fitur**, sehingga polisi, misi, dan pejalan kaki diuji dengan skrip tambahan `uji-sementara.mjs` (jalankan `npm run build`, lalu `node uji-sementara.mjs`). Skrip ini tidak dipakai game dan boleh dihapus. Pegangan ujinya ada di akhir `main.js` dan hanya aktif bila alamat diakhiri `#uji`.

Catatan: nama paket di `package.json` masih `gta-dasar` (bawaan proyek). Nama itu tidak muncul di dalam game, tetapi sebaiknya diganti bila proyek ini dipublikasikan.

## Perkiraan jujur: membuat game sebesar dan sedetail AAA terbaru

Ini perkiraan kasar, bukan hasil hitungan.

| Skenario | Orang | Waktu |
|---|---|---|
| Game AAA dunia terbuka tanpa AI | 1.000 sampai beberapa ribu, termasuk studio mitra | 5 sampai 8 tahun |
| Dengan bantuan AI seperti saya | sekitar 500 sampai 1.500 | 4 sampai 6 tahun |
| Game dunia terbuka kecil yang rapi dan layak jual, dengan AI | 5 sampai 15 | 1,5 sampai 3 tahun |
| Satu orang dengan AI, setingkat AAA | 1 | Tidak realistis |

AI sangat membantu membuat purwarupa, kode gameplay, alat bantu, dan pengujian otomatis. Potongan ini contohnya: sepuluh sistem bisa tersambung dalam sekitar 800 baris kode.

Namun, jarak dari sini ke AAA bukan sekadar menambah kode. Biaya terbesarnya ada pada hal yang belum bisa saya gantikan:

- **Konten buatan tangan:** kota besar yang tiap sudutnya dirancang, ribuan model, animasi hasil rekaman gerak, akting suara, cerita, dan musik.
- **Teknologi:** pemuatan dunia tanpa jeda, fisika dan kerusakan kendaraan, serta optimasi untuk setiap konsol.
- **Rasa dan mutu:** apakah menyetir terasa enak atau misi terasa seru hanya bisa dinilai manusia lewat uji main berulang kali.
- **Koordinasi:** menjaga ribuan bagian tetap selaras selama bertahun-tahun, ditambah urusan hukum, lokalisasi, dan pengujian.

Kesimpulannya, AI mungkin memangkas sebagian tenaga dan waktu, terutama di awal, tetapi tidak mengubah proyek AAA menjadi pekerjaan beberapa orang dalam beberapa bulan.
