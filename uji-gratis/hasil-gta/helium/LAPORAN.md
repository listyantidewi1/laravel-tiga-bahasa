# Laporan Proyek: Kota Surya

**Kota Surya** adalah prototipe orisinal game dunia terbuka (open world) mini berbasis browser yang dibangun dengan Vite dan Three.js. Seluruh objek 3D, tekstur kanvas, antarmuka, dan efek suara dibuat sepenuhnya dengan kode di dalam folder `src/` tanpa berkas model, gambar, font, maupun audio eksternal.

## Status Fitur (1–10)

### Fitur yang Selesai
1. **Kota (`src/world.js`, `src/textures.js`)** — Tata letak kisi **4x4 blok** (5x5 jaringan jalan, melebihi syarat minimal 3x3), gedung dengan tinggi dan palet warna beragam beserta variasi atap (parapet, ruang mesin/AC, antena dengan lampu suar), tekstur fasad berjendela prosedural (dengan peta *emissive* untuk malam hari), 2 blok taman kota dengan pohon & air mancur, perbukitan latar, trotoar berkerb, marka jalan putus-putus, zebra cross, garis henti, dan lampu jalan.
2. **Kontrol Pemain & Interaksi Mobil (`src/entities.js`, `src/main.js`)** — Pemain berjalan kaki menggunakan `W, A, S, D` (atau tombol panah) dengan animasi ayunan tangan & kaki, serta dapat masuk dan keluar mobil menggunakan tombol `E`.
3. **Fisika & Tabrakan Mobil (`src/vehicles.js`)** — Percepatan, pengereman, rem tangan (`Space`), gigi mundur, tahanan udara/gulir, sudut kemudi yang bergantung pada kecepatan (halus di kecepatan rendah maupun tinggi), *body roll/pitch* ringan, putaran roda + belok roda depan, dan resolusi tabrakan lingkaran-vs-AABB terhadap seluruh gedung serta batas kota sehingga mobil tidak dapat menembus gedung.
4. **Kamera Orang Ketiga (`src/main.js`)** — Kamera mengikuti pemain saat berjalan kaki dan mengikuti mobil saat mengemudi secara mulus (*lerp* posisi, arah pandang, dan sudut FOV dinamis saat ngebut).
5. **Lalu Lintas AI (`src/traffic.js`)** — **12 mobil** yang dikendalikan komputer (melebihi syarat minimal 5) mengikuti lajur kanan jaringan jalan raya, menjaga jarak aman dari mobil di depan, berbelok acak di persimpangan/putar arah di tepi kota, dan berhenti saat lampu lalu lintas berwarna merah atau kuning. Terdapat 9 persimpangan lampu lalu lintas 4-arah yang berganti warna otomatis.
6. **Pejalan Kaki (`src/entities.js`)** — **24 pejalan kaki** (melebihi syarat minimal 10) berjalan mengelilingi trotoar tiap blok dan langsung panik berlari menjauh bila mobil pemain mendekat.
7. **Status Buronan & Polisi (`src/police.js`)** — Menabrak pejalan kaki atau mobil lain dengan cukup keras menaikkan level buronan (1–3 bintang, dengan pembatas jeda agar satu tabrakan tidak langsung melompat ke 3 bintang). Mobil polisi (1 hingga 3 unit sesuai bintang) muncul di jalan terdekat, menyalakan lampu sirene merah-biru berkedip, dan mengejar pemain dengan penghindaran gedung sederhana. Jika pemain berhasil menjaga jarak aman (`>= 52m`) selama **30 detik**, status buronan hilang otomatis.
8. **Misi, Penunjuk Arah, HUD & Peta Mini (`src/mission.js`, `src/hud.js`)** — Misi pengambilan paket di Titik A (cincin/pilar kuning + kotak paket berputar) lalu pengantaran ke Titik B (hijau) dalam batas waktu dengan hadiah uang (Rupiah). Dilengkapi panah penunjuk arah 3D di atas pemain/mobil, HUD (uang, sisa waktu, jam kota, level buronan & hitung mundur lepas, speedometer saat mengemudi), serta peta mini 2D kanvas yang menampilkan jalan, gedung, taman, pemain, mobil parkir, lalu lintas, pejalan kaki, target misi, dan polisi berkedip.
9. **Siklus Siang & Malam (`src/main.js`, `src/world.js`, `src/vehicles.js`)** — 1 hari penuh = **60 detik waktu nyata** dengan orbit matahari & bulan, perubahan warna langit/kabut/awan (pagi, siang, senja, malam), bintang di langit malam, jendela gedung bercahaya, lampu jalan dengan pendar cahaya di aspal, serta lampu depan (*beam* + `SpotLight` pada mobil pemain) dan lampu belakang mobil yang menyala saat malam hari.
10. **Suara Web Audio API (`src/audio.js`)** — Sintesis audio murni tanpa berkas suara: mesin mobil (frekuensi & filter mengikuti kecepatan dan gas), klakson (`H`), sirene polisi 2-nada (volume mengikuti jarak mobil polisi terdekat), efek benturan tabrakan, suara pintu mobil (`E`), dan nada chime misi/status buronan. Tombol `M` untuk bisukan/aktifkan suara.

### Fitur yang Belum / Keterbatasan saat Ini
- Semua 10 fitur yang diminta sudah diimplementasikan dan terintegrasi. Namun, beberapa aspek masih bersifat dasar/prototipe dan **belum diuji langsung secara manual di browser interaktif**:
  - **Rute pengejaran polisi (pathfinding)**: Polisi memakai kemudi langsung menuju pemain dengan *probe* penghindaran gedung sederhana di depan, belum menggunakan algoritma pencarian jalur penuh (*A\** di graf jalan), sehingga pada sudut gedung tertentu polisi bisa sedikit terhambat sebelum memutar.
  - **Pengujian langsung fitur buronan, misi penuh, & audio**: Skrip `npm run cek` hanya menekan urutan `W, E, W, W+D, S` lalu menunggu, sehingga verifikasi otomatis secara visual mencakup jalan kaki, masuk mobil, akselerasi, belok, rem, lalu lintas, pejalan kaki, lampu lalu lintas, HUD, peta mini, dan siklus siang-malam hingga malam hari. Alur lengkap tabrakan → polisi mengejar → lepas 30 detik, penyelesaian misi A → B, serta output audio di speaker perlu dicoba langsung oleh pemain di browser.
  - **Tabrakan antar mobil lalu lintas AI**: Mobil lalu lintas saling berhenti menjaga jarak depan, namun belum memiliki simulasi kerusakan/penyok bodi maupun efek suara terpisah untuk mesin tiap mobil sekitar.

## Struktur Kode (`src/`)
- `src/config.js` — Konstanta ukuran kota, fisika, palet warna orisinal, RNG deterministik, dan utilitas matematika.
- `src/textures.js` — Generator tekstur prosedural berbasis `CanvasTexture` (aspal, paving trotoar, rumput, 8 variasi fasad gedung + peta *emissive* malam, pendar lampu).
- `src/world.js` — Generator kota 4x4 blok, taman kota, perbukitan latar, lampu jalan, dan lampu lalu lintas 4-arah.
- `src/vehicles.js` — Pembuat mesh kendaraan (sedan, SUV, van, sport, polisi), visual lampu/roda/bodi, fisika mengemudi, dan resolusi tabrakan gedung.
- `src/entities.js` — Pemain berjalan kaki dan 24 pejalan kaki AI dengan perilaku lari saat mobil mendekat.
- `src/traffic.js` — 12 mobil lalu lintas AI yang mengikuti jalur kanan dan mematuhi lampu lalu lintas.
- `src/police.js` — Sistem bintang buronan 1–3, timer pelarian 30 detik, dan pengejaran mobil polisi.
- `src/mission.js` — Misi ambil/antar paket A → B berbatas waktu dan panah penunjuk arah 3D.
- `src/audio.js` — Sintesis suara prosedural menggunakan Web Audio API.
- `src/hud.js` — Tampilan antarmuka HTML/CSS dan peta mini 2D.
- `src/main.js` — Loop utama, siklus siang-malam, pencahayaan, langit berbintang, awan, kamera orang ketiga, dan input.

## Hasil Pemeriksaan Otomatis
- `npm run build`: **berhasil** tanpa error (`dist/assets/index-*.js` ~581 KB).
- `npm run cek`: **berhasil**, menghasilkan 8 tangkapan layar di `cek/` dan **`0` error maupun peringatan** di `cek/konsol.txt`.

## Masalah yang Ditemui & Solusinya
1. **Peringatan `THREE.PCFSoftShadowMap has been removed`** pada Three.js 0.187.0 → diganti menjadi `THREE.PCFShadowMap` di `src/main.js` sehingga konsol bersih total.
2. **Siklus siang-malam tertinggal di headless SwiftShader** → awalnya `timeOfDay` memakai `dt` yang dibatasi `0.05s` sehingga pada laju frame rendah di browser headless, waktu nyata 30 detik hanya memajukan beberapa jam in-game. Diperbaiki dengan memakai `realDt` (dibatasi `0.5s`) khusus untuk siklus siang-malam agar **1 menit waktu nyata = 1 hari**, sementara fisika tetap memakai `dt` terbatasi agar mobil tidak menembus gedung.
3. **Bentuk panah 3D penunjuk arah tampak seperti kotak dari belakang** → dirampingkan dan dimiringkan (`rotation.x = -0.32`) serta dinaikkan posisinya agar bentuk panah selalu jelas terbaca bahkan saat mengarah lurus ke depan.
4. **Pencahayaan malam awal terlalu gelap** → warna dan intensitas *hemisphere light* serta cahaya bulan sedikit dinaikkan agar siluet jalan, trotoar, dan mobil pemain tetap mudah terbaca sambil mempertahankan atmosfer malam dengan lampu jalan dan jendela gedung bercahaya.
5. **Garis henti & label waktu HUD** → posisi garis henti dijauhkan sedikit dari zebra cross agar tidak berdempetan, tiang lampu lalu lintas digeser sedikit lebih masuk ke trotoar, dan label waktu HUD dipecah menjadi `Pagi`, `Siang`, `Senja`, dan `Malam`.

## Perkiraan Jujur: Membuat Game Dunia Terbuka Skala AAA dengan Bantuan AI

Membuat game *open world* sebesar dan sedetail game AAA modern (dengan kota raksasa yang sangat padat, interior gedung, cerita bercabang puluhan jam, *motion capture*, akting suara, fisika kendaraan dan penghancuran yang realistis, *streaming* aset tanpa jeda, AI penduduk kompleks, dan mode daring) jauh melampaui prototipe kecil seperti **Kota Surya** ini:

- **Perkiraan tim**: sekitar **150 hingga 500+ orang** lintas disiplin (insinyur *engine* & grafis, *gameplay*, AI, jaringan, *audio programmer*, seniman 3D/lingkungan/karakter, animator, penulis naskah, *quest designer*, desainer suara, dan tim QA/pengujian), ditambah kolaborasi aktor suara/*mocap*. Bahkan dengan bantuan AI modern, peran pengarah kreatif, integrasi arsitektur, penilaian rasa bermain (*game feel*), kurasi kualitas artistik, serta jaminan kualitas menyeluruh tetap memerlukan tim manusia besar.
- **Perkiraan waktu**: sekitar **4 hingga 7 tahun** (bahkan bisa lebih lama jika sekaligus mengembangkan *engine* sendiri dan standar detail sangat tinggi).
- **Peran AI seperti saya secara realistis**: AI sangat membantu mempercepat **prototyping cepat**, membuat alat bantu/skrip produksi, menghasilkan draf kode fitur terisolasi, *debugging*, dan iterasi UI/dokumentasi—yang bisa memangkas waktu kerja di tugas-tugas tertentu sekitar 15%–40%. Namun, untuk skala AAA, bagian tersulit bukanlah menulis beberapa ribu baris kode awal, melainkan **integrasi jutaan aset beresolusi tinggi, konsistensi artistik di dunia seluas puluhan kilometer persegi, performa stabil di berbagai perangkat keras, keseimbangan misi/cerita, bebas bug di jutaan kombinasi aksi pemain, serta uji coba rasa bermain (*playtesting*) ribuan jam**.
- **Sebagai perbandingan**: prototipe mini seperti *Kota Surya* ini hanya memakan waktu hitungan menit karena seluruh geometri berbentuk kotak sederhana prosedural, tekstur kanvas kecil, tidak ada animasi karakter kompleks atau cerita, dan dunianya hanya 4x4 blok. Jarak antara prototipe ini dengan game AAA penuh masih ratusan hingga ribuan kali lipat dalam hal skala, detail, dan biaya produksi.
