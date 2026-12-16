# Laporan Pengerjaan — Kota Surya

**Kota Surya** adalah potongan kecil game dunia terbuka (*open world*) 3D orisinal berbasis browser menggunakan Vite, Three.js, HTML Canvas 2D, dan Web Audio API. Seluruh objek 3D, tekstur, antarmuka, dan efek suara dibuat sepenuhnya dengan kode di dalam folder `src/` tanpa mengunduh aset eksternal maupun menambah paket npm baru.

---

## 1. Daftar Fitur yang Selesai

Seluruh 10 fitur yang diminta berhasil diimplementasikan dan diverifikasi melalui `npm run build` dan `npm run cek` (dengan **0 error dan 0 peringatan** di `cek/konsol.txt`):

1. **Kota (`src/city.js`, `src/textures.js`, `src/config.js`) — Selesai**
   - Jalan berpola kisi **4×4 blok** (16 blok kota, 5×5 persimpangan) lengkap dengan aspal bertekstur prosedural, garis marka jalan kuning, garis tepi, dan *zebra cross* di persimpangan.
   - Gedung dengan tinggi (9–48 m) dan warna beragam (10 palet warna, 3 gaya fasad jendela, detail atap/antena), ditambah satu blok taman kota terbuka (*Alun-Alun Surya*) berpohon dan bermonumen.
   - Trotoar beton berubin di sekeliling setiap blok dan perimeter luar kota.
   - 64 lampu jalan beserta kerucut cahaya lembut dan kolam cahaya di aspal saat malam.

2. **Pemain Jalan Kaki & Masuk/Keluar Mobil (`src/player.js`, `src/main.js`) — Selesai**
   - Karakter 3D artikulasi orisinal dengan animasi ayunan kaki dan tangan, bergerak dengan `W, A, S, D` (serta tombol panah) dan tidak menembus gedung maupun mobil.
   - Masuk dan keluar mobil terdekat menggunakan tombol `E` (disertai petunjuk `[E] Masuk Mobil` di layar), termasuk dapat mengambil alih mobil parkir maupun mobil lalu lintas yang berhenti/pelan.

3. **Fisika Mobil & Tumbukan (`src/vehicles.js`) — Selesai**
   - Kurva percepatan, pengereman (`S`) lengkap dengan lampu rem merah terang, gigi mundur saat berhenti, rem tangan (`Spasi`), dan hambatan gelinding alami.
   - Belokan bergantung pada kecepatan (tidak bisa berputar di tempat saat diam, halus pada kecepatan rendah, stabil pada kecepatan tinggi, serta terbalik saat mundur), disertai animasi putaran roda, belokan roda depan, dan kemiringan bodi (*pitch* & *roll*).
   - Tumbukan anti-tembus terhadap gedung menggunakan sub-langkah (*sub-stepping*) dengan 3 lingkaran pembatas sepanjang bodi melawan AABB setiap gedung, plus tumbukan antar kendaraan.

4. **Kamera Orang Ketiga (`src/main.js`) — Selesai**
   - Mengikuti pemain saat berjalan kaki dan menjauh mulus saat mengemudi, dengan efek FOV dinamis ketika mengebut serta pencegahan sederhana agar kamera tidak terhalang dinding gedung.

5. **Lalu Lintas & Lampu Lalu Lintas (`src/traffic.js`, `src/city.js`) — Selesai**
   - 12 mobil AI (sedan, hatchback, van) melaju di jalur kanan kisi jalan dan berbelok mulus di persimpangan menggunakan kurva Bezier kuadratik.
   - 9 persimpangan dalam dilengkapi lampu lalu lintas yang berganti warna (Hijau → Kuning → Merah) bergantian antara poros Utara–Selatan dan Timur–Barat; mobil AI berhenti di belakang garis henti saat kuning/merah dan menjaga jarak dari kendaraan/pemain di depan.

6. **Pejalan Kaki (`src/pedestrians.js`) — Selesai**
   - 26 warga dengan pakaian dan postur beragam berjalan mengelilingi trotoar blok kota.
   - Saat pemain mendekat dengan mobil, pejalan kaki panik (tangan terangkat) dan berlari menjauh sambil menghindari gedung.

7. **Status Buronan & Polisi (`src/police.js`) — Selesai**
   - Menabrak pejalan kaki, menabrak mobil lain dengan keras, atau mencuri kendaraan menaikkan level buronan dari **1 hingga 3 bintang**.
   - Mobil polisi hitam-putih dengan lampu rotator merah-biru berkedip muncul sesuai level buronan (1–3 unit) dan aktif mengejar pemain.
   - Jika pemain menjauh dari semua polisi selama **30 detik**, hitung mundur pelarian di HUD selesai dan status buronan hilang. (Jika pemain berhenti terlalu lama di dekat polisi, pemain tertangkap dengan denda `$100` dan buronan direset.)

8. **Misi Pengantaran, Panah Penunjuk Arah, HUD, & Peta Mini (`src/mission.js`, `src/hud.js`) — Selesai**
   - Misi mengambil paket di **Titik A** (suar emas + paket 3D melayang berputar) lalu mengantarnya ke **Titik B** (suar hijau) dalam batas waktu, memberikan hadiah uang dan otomatis menyiapkan misi berikutnya (atau tekan `M` untuk misi baru).
   - Panah 3D penunjuk arah melayang di atas pemain/mobil (kuning menuju A, hijau menuju B).
   - HUD menampilkan uang, sisa waktu dan jarak misi, bintang buronan + status pelarian, jam kota & fase hari, spidometer, notifikasi acara, serta **peta mini** kanvas 2D langsung (jalan, blok, taman, posisi & arah pemain, mobil, polisi berkedip, dan target misi).

9. **Siklus Siang dan Malam (`src/dayNight.js`) — Selesai**
   - 1 menit waktu nyata (60 detik) = 1 hari penuh (24 jam), dengan peralihan warna langit, kabut, arah matahari/bulan, bintang malam, dan intensitas cahaya.
   - Lampu jalan, jendela gedung, lampu depan mobil (beserta berkas cahaya & lampu sorot dinamis), dan lampu belakang mobil otomatis menyala saat senja hingga malam hari.

10. **Suara Web Audio API (`src/audio.js`) — Selesai**
    - Sintesis murni tanpa berkas audio: deru mesin mobil yang berubah mengikuti kecepatan/gigi, klakson dua nada (`H`, serta klakson singkat mobil AI bila dihalangi), sirene polisi yang volumenya menyesuaikan jarak, ditambah efek langkah kaki, pintu mobil, benturan, nada misi, dan tombol bisu (`N`).

---

## 2. Yang Belum Ada / Keterbatasan Prototipe

Meskipun seluruh 10 butir fitur utama telah berfungsi, sebagai prototipe kecil masih ada beberapa keterbatasan wajar:

- **Fisika & Kerusakan Mobil Sederhana**: Belum ada simulasi suspensi 4 roda terpisah, selip ban mendalam, asap/api mesin, maupun deformasi bodi saat tabrakan.
- **Navigasi AI & Pejalan Kaki Belum Menggunakan Graph/A\* Penuh**: Mobil polisi sudah menavigasi poros jalan kisi dan menghindar bila tersangkut, tetapi di situasi sudut rumit tidak secerdas pathfinding graf penuh; pejalan kaki berjalan mengelilingi blok trotoar masing-masing tanpa menyeberang jalan lewat *zebra cross*.
- **Kontrol Kamera**: Kamera otomatis mengikuti arah pemain/mobil dan belum memiliki orbit bebas dengan geseran mouse.
- **Keterbatasan Variasi Dunia**: Belum ada interior gedung yang dapat dimasuki, variasi misi selain pengantaran A→B, atau peta luar kota yang luas.
- **Ukuran Bundel Build**: `npm run build` sukses bersih, namun Vite memberi catatan informasi bahwa bundel tunggal termasuk pustaka `three` sedikit melebihi 500 kB (625 kB sebelum gzip / 165 kB gzip).

---

## 3. Masalah yang Ditemui & Cara Mengatasinya

1. **Peringatan `PCFSoftShadowMap` di Three.js 0.187**
   - *Masalah*: Saat pemeriksaan pertama `npm run cek`, `cek/konsol.txt` mencatat satu peringatan bahwa `THREE.PCFSoftShadowMap` telah dihapus pada Three.js 0.187.
   - *Solusi*: Menggantinya ke `THREE.PCFShadowMap` di `src/main.js`, sehingga `cek/konsol.txt` menjadi bersih (0 error dan 0 peringatan).

2. **Laju Frame Rendah di SwiftShader Headless Memperlambat Waktu Simulasi**
   - *Masalah*: Pada tangkapan layar awal, browser headless SwiftShader (render perangkat lunak CPU) berjalan ~4–5 FPS dengan material PBR `MeshStandardMaterial` di seluruh gedung dan shadow map 1024×1024. Karena `dt` semula dibatasi 0,08 detik, 30 detik waktu nyata hanya memajukan jam permainan beberapa jam (belum sampai malam di tangkapan layar ke-8).
   - *Solusi*: Mengganti material gedung menjadi `MeshLambertMaterial` (tetap mendukung tekstur jendela malam `emissiveMap` dengan beban shader jauh lebih ringan), menyesuaikan shadow map ke 512×512, serta memisahkan `realDt` untuk jam siang-malam (tepat 60 detik = 1 hari) dan memecah `simDt` menjadi sub-langkah `<= 0,05` detik agar fisika tetap stabil sekaligus akurat terhadap waktu nyata.

3. **Tepi Kerucut Cahaya Malam Terlihat Tajam**
   - *Masalah*: Pada uji visual pertama, ujung terbuka kerucut lampu jalan dan lampu depan mobil di malam hari terlihat memiliki garis potong melingkar yang kaku.
   - *Solusi*: Menambahkan tekstur gradasi alfa prosedural (`getBeamFadeTexture()` di `src/textures.js`) agar kerucut cahaya memudar halus hingga transparan di ujungnya.

4. **Tumpang Tindih Ringan Antar Bodi Mobil Saat Polisi Menabrak**
   - *Masalah*: Saat mobil polisi mendorong mobil pemain yang diam, resolusi tumbukan 2 lingkaran 1 iterasi sempat menyisakan sedikit tumpang tindih visual.
   - *Solusi*: Meningkatkan resolusi tumbukan antar kendaraan menjadi 3 lingkaran × 2 iterasi dan langsung menjalankan `enforceBuildingCollision` setelahnya agar mobil tidak saling menembus maupun terdorong masuk gedung.

5. **Bentuk Panah 3D dari Belakang**
   - *Masalah*: Panah berbentuk kerucut sempat tampak seperti persegi kuning saat mengarah lurus ke depan kamera.
   - *Solusi*: Menggantinya dengan geometri panah pipih hasil `THREE.ExtrudeGeometry` yang dimiringkan halus agar arah panah selalu terbaca tegas dari sudut mana pun.

---

## 4. Perkiraan Jujur: Membuat Game Dunia Terbuka Sekelas AAA Terbaru dengan Bantuan AI

Membuat prototipe seperti **Kota Surya** dalam waktu singkat bisa memberi kesan seolah game dunia terbuka berskala AAA mudah diperbesar secara linear. Kenyataannya, jarak dari prototipe prosedural seperti ini ke game dunia terbuka AAA modern adalah **lompatan eksponensial ribuan kali lipat**, bukan sekadar memperbanyak blok gedung.

### Mengapa Skala AAA Jauh Lebih Berat daripada Prototipe Ini?
Game dunia terbuka AAA terbaru mencakup:
- **Dunia & Aset Masif Berkualitas Tinggi**: Peta puluhan hingga ratusan km² dengan lingkungan buatan tangan (*hand-crafted*), ribuan bangunan unik (banyak yang berinterior), ratusan model kendaraan detail luar-dalam, vegetasi padat, cuaca dinamis, dan ribuan properti yang kohesif secara artistik.
- **Animasi, Akting, & Narasi**: Ribuan animasi *motion-capture* manusia, ekspresi wajah fotorealistis, puluhan ribu baris dialog bersuara dari aktor profesional, penyutradaraan adegan sinematik, serta cerita utama dan puluhan misi sampingan yang saling terhubung.
- **Sistem Simulasi & Optimasi Tingkat Ekstrem**: Fisika kendaraan, air, kain, dan *ragdoll* yang terasa mantap; AI kerumunan & lalu lintas yang hidup dalam segala skenario; streaming dunia tanpa layar muat (*seamless streaming*), pencahayaan global/*ray tracing*, serta optimasi ketat untuk 60 FPS di berbagai konsol dan PC dengan memori terbatas.
- **Audio, QA, & Produksi**: Desain suara foley berkualitas studio, musik orisinal dan lisensi, ratusan ribu kasus pengujian (*QA*) untuk menutup celah interaksi dunia terbuka yang kombinasinya tak terhitung, lokalisasi multi-bahasa, serta (jika ada) infrastruktur *multiplayer* dan anti-cheat.

### Seberapa Besar Bantuan AI Seperti Saya Saat Ini?
- **Sangat membantu pada**: prototipe mekanik cepat, penulisan kode sistem & skrip perkakas (*tooling* editor/pipeline), pembuatan *boilerplate*, penulisan pengujian otomatis, debugging kode terisolasi, dokumentasi, dan eksplorasi ide awal. Pada sisi pemrograman umum dan alat internal, AI dapat mempercepat pekerjaan sekitar **20–40%** (bahkan lebih pada fase prototipe awal).
- **Belum dapat menggantikan manusia pada**: menjaga kohesi arah seni (*art direction*) lintas ribuan aset, merancang *game feel* yang benar-benar memuaskan lewat pengujian bermain (*playtesting*) manusia, menciptakan animasi dan akting emosional kelas atas, mengoptimalkan engine C++/GPU jutaan baris pada batas perangkat keras, menangani bug fisika/streaming yang sulit direproduksi, serta kepemimpinan kreatif dan produksi.

### Perkiraan Waktu & Jumlah Orang (Jujur dan Realistis)
- **Tanpa bantuan AI modern (pola AAA puncak tradisional)**: umumnya membutuhkan **500 hingga 1.500+ orang** (termasuk studio pendukung dan *outsource*) selama **5 sampai 8+ tahun**.
- **Dengan bantuan AI generasi sekarang (seperti saya + perangkat bantu AI di pipeline)**: perkiraan jujur saya tetap membutuhkan sekitar **250 hingga 600 orang inti** (programmer engine/gameplay, seniman 3D/lingkungan/karakter, animator, desainer level & misi, penulis, desainer suara, produser, dan tim QA — belum termasuk aktor suara/*mocap* dan mitra *outsource*) selama **4 hingga 6 tahun**.
- **Sebagai pembanding yang lebih terjangkau**: jika sasarannya bukan AAA fotorealistis terbaru, melainkan game dunia terbuka skala *indie ambisius / AA* bergaya visual sederhana (*stylized*), peta lebih padat namun ringkas, dan fokus pada beberapa mekanik inti, maka dengan bantuan AI tim kecil sekitar **15–40 orang** berpeluang menyelesaikannya dalam **2–3 tahun**.

Singkatnya, AI seperti saya sangat ampuh untuk memangkas waktu dari nol ke prototipe yang bisa dimainkan (seperti *Kota Surya* ini) dan mengurangi beban teknis berulang, tetapi membangun dunia terbuka AAA terbaru yang benar-benar hidup, stabil, indah, dan berkesan tetap merupakan karya kolaboratif ratusan manusia selama bertahun-tahun.
