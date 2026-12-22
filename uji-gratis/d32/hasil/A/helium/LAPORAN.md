# Laporan Proyek — Film Animasi 3D “Maling Tempe”

Proyek film animasi 3D pendek berjudul **“Maling Tempe”** (durasi tepat **24 detik**, resolusi **1280×720**, tanpa dialog dan tanpa suara) dibangun seluruhnya dengan kode di dalam folder `src/` menggunakan `three.js` yang sudah terpasang, tanpa mengunduh aset eksternal maupun menambah paket npm.

## Status Poin Penilaian

1. **Warung lengkap dengan kode — Selesai**
   - Meja kayu terbuka di bagian bawah kiri-tengah, rak khusus tabung gas LPG 3 kg hijau (*gas melon*) di kanan bawah, tiang penyangga terpal biru-putih, untaian bohlam kuning hangat, dan papan nama *“WARUNG BU SARI — TEMPE • TAHU • PISANG GORENG”*.
   - Etalase kaca tembus pandang berbingkai aluminium dengan pintu geser kanan terbuka agar kucing bisa menjulurkan kepala masuk.
   - Isi etalase beralas daun pisang: tempe goreng, tahu goreng, pisang goreng, label harga `Rp 2.000 TEMPE`, penjepit gorengan, mangkuk cabe rawit hijau, toples kerupuk, dan patung kecil porselen putih *Maneki-neko* di meja sebagai pembanding lelucon pose pajangan.
   - Kompor gas dengan api biru berkedip, selang gas ke tabung LPG, wajan besi hitam berisi minyak panas dan tempe yang digoreng, latar jalan aspal sore, kanstin trotoar hitam-putih, konblok, bangku plastik biru & merah, pot tanaman, tiang listrik dengan kabel, lampu jalan, pohon, deretan rumah senja, dan kubah langit matahari sore.

2. **Kucing oranye yang jelas terlihat sebagai kucing — Selesai**
   - Kucing belang oranye (*tabby*) bertekstur bulu prosedural dengan dada/perut/moncong krem, kepala bulat, tanda “M” tabby di dahi, hidung merah muda, kumis melengkung (3 per sisi), telinga runcing berbagian dalam merah muda yang bisa miring/menegang, mata dengan pupil celah yang melebar saat kaget & kelopak mata untuk berkedip/menyipit, rahang bawah terbuka-tutup, serta pipi yang bisa menggembung besar di akhir.
   - Empat kaki berartikulasi (paha, lutut, telapak krem) dengan siklus langkah diagonal bergantian saat mengendap.
   - Ekor lentur 7 segmen dengan ayunan gelombang sinus deterministik.

3. **Ibu penjual dengan proporsi manusia wajar — Selesai**
   - Bu Sari bertinggi ~1,58 m dengan proporsi wajar: rok gelap panjang, sandal, baju teal berlengan pendek, celemek batik prosedural dengan ikat pinggang & handuk kecil di bahu, rambut cepol/konde belakang (membedakan hadap depan dan belakang secara jelas), serta wajah ekspresif (alis, mata, mulut “O” saat kaget).
   - Memegang sodet/spatula kayu-stainless yang mengaduk wajan saat membelakangi etalase, lalu menoleh tajam dengan spatula terangkat saat memergoki kucing.

4. **Urutan cerita sesuai pembagian waktu — Selesai**
   - **0–5 detik**: Suasana warung gorengan pinggir jalan di sore hari; Bu Sari menggoreng sambil membelakangi etalase; kucing bersembunyi di bawah bayangan meja lalu mulai mengintip.
   - **5–12 detik**: Kucing mengendap keluar dari bawah meja, mengambil ancang-ancang, melompat ke meja, menjulurkan kepala ke celah kanan etalase, menggigit tempe goreng, dan menariknya keluar.
   - **12–18 detik**: Bu Sari tiba-tiba menoleh; kucing terlonjak kaget, menjatuhkan tempe yang jatuh lalu memantul dan berhenti di meja, lalu langsung membeku dalam pose *Maneki-neko* kaku persis meniru patung porselen putih di sebelahnya (termasuk melirik gugup diam-diam saat Ibu memandang curiga).
   - **18–24 detik**: Bu Sari mengangkat bahu bingung dan kembali menghadap wajan; begitu lengah, kucing langsung menyambar tempe itu dan memasukkannya ke mulut hingga pipinya menggembung lucu dengan potongan kecil tempe mengintip, lalu kembali membeku dalam pose *Maneki-neko* polos; Bu Sari menoleh lagi (*double-take*) saat kartu judul **“Maling Tempe”** muncul rapi di bagian bawah.

5. **Kamera sinematik — Selesai**
   - Minimal 3 sudut/gerakan mulus (total 7 segmen shot terpadu): *establishing wide push-in* dari tepi jalan aspal, *low-angle cat tracking* saat mengendap, *dynamic follow* saat melompat dan menarik tempe dari etalase, *reveal* dari sisi bahu Ibu saat menoleh & tempe memantul, *comedic zoom-in* dua “patung Maneki-neko”, *pull-back* saat Ibu lengah dan kucing menyambar tempe, serta *punchline close-up* di akhir bersama kartu judul.

6. **Gerakan meyakinkan secara fisika — Selesai**
   - Antisipasi jongkok & goyang pinggul sebelum melompat, lintasan lompatan parabola (`4 * h * u * (1 - u)`), *squash and stretch* saat lepas landas, di udara, mendarat, dan terkejut.
   - Simulasi jatuh & pantulan deterministik untuk tempe goreng (`simulateBounce`: gravitasi 9,8 m/s², koefisien restitusi 0,48, gesekan geser mendatar, dan putaran mereda hingga berhenti rata di meja).

7. **Tampilan realistis — Selesai**
   - Material PBR (`MeshStandardMaterial` & `MeshPhysicalMaterial` untuk kaca etalase dengan kilau *clearcoat*, minyak panas, porselen patung, dan kornea mata).
   - Pencahayaan matahari sore hangat dengan bayangan lembut (`PCFShadowMap` 1024×1024), *rim light* sejuk, bohlam warung hangat, cahaya biru api kompor, dan peta lingkungan prosedural ringan (`PMREMGenerator`).
   - Efek uap/asap wajan melayang tertiup angin, gelembung minyak, debu cahaya senja (*golden motes*), dan semburan debu/remah kecil saat mendarat & tempe memantul.
   - Seluruh tekstur prosedural dibuat via `CanvasTexture` di `src/textures.js`: kayu meja/tiang, aspal, konblok trotoar, keramik dinding, terpal biru-putih, bulu kucing oranye tabby, batik celemek, tempe/tahu/pisang goreng, daun pisang, papan nama warung, kartu harga, langit senja, goresan kilau kaca, dan tekstur puff lembut.

8. **Momen lucu (*comedic timing*) & kartu judul — Selesai**
   - Kontras visual langsung terbaca tanpa teks: kucing oranye meniru pose *Maneki-neko* putih tepat di sebelahnya, diikuti *twist* akhir pipi menggembung penuh tempe & *double-take* Ibu penjual.
   - Kartu judul HTML/CSS **“Maling Tempe”** muncul halus mulai detik 21,35 hingga 24,0 tanpa menutupi wajah kucing maupun Bu Sari.

## Poin yang Belum Sempurna / Catatan Pengembangan
- Tidak ada poin penilaian utama yang belum dikerjakan. Sebagai peningkatan opsional bila waktu tidak terbatas, detail latar jauh seperti siluet kendaraan parkir di pinggir jalan dan animasi gerakan kecil jari tangan/bahu Ibu dapat ditambah agar semakin hidup.

## Masalah yang Ditemui dan Solusinya
1. **Kaki belakang kucing dan ekor sempat menembus meja pada pose pajangan**: diperbaiki dengan menaikkan `bodyGroup.position.y` saat duduk, menekuk pinggul/lutut ke depan agar telapak krem menapak rapi di permukaan meja, dan melengkungkan ekor ke belakang-atas.
2. **Rak bawah meja menabrak badan kucing saat bersembunyi (`t=0–4s`)**: diperbaiki dengan memperpendek rak bawah hanya di sisi kanan untuk menopang tabung gas LPG 3 kg sehingga ruang kiri-tengah bawah meja terbuka penuh.
3. **Bagian dalam rok Bu Sari tampak berlubang & spatula menembus kompor/perut kucing**: diperbaiki dengan `DoubleSide` dan penutup dasar `LatheGeometry` rok, menambah sabuk celemek tanpa celah pinggang, menyesuaikan sudut siku menggoreng, dan mengangkat spatula ke samping bahu saat Bu Sari menoleh kaget.
4. **Kepala kucing terpotong di tepi atas frame `t=22–24s` dan baris atas papan nama tertutup rumbai terpal**: diperbaiki dengan memundurkan jarak kamera *close-up* akhir serta menurunkan posisi `signBoard` agar teks *“WARUNG BU SARI”* terbaca penuh.

## Hasil Verifikasi Akhir
- `npm run build`: berhasil bersih tanpa error (`vite build`).
- `npm run cek`: selesai dengan **13 tangkapan layar** (`cek/t00.png` – `cek/t24.png`), **0 error / 0 peringatan** di `cek/konsol.txt`, dan waktu render perangkat lunak paling lama **5 ms/frame** (jauh di bawah batas 1.000 ms/frame).
- Kontrak `window.__durasi = 24` dan `window.__setWaktu(detik)` deterministik murni dari waktu `t` dipertahankan di `src/main.js`.

## Struktur Berkas `src/`
- `src/main.js` — inisialisasi renderer, pencahayaan, environment prosedural, kontrak `window.__durasi` & `window.__setWaktu`.
- `src/math.js` — fungsi easing, PRNG ber-seed (`mulberry32`), interpolasi, dan simulasi jatuh-pantul deterministik.
- `src/textures.js` — seluruh tekstur prosedural (`CanvasTexture`).
- `src/stall.js` — warung gorengan, etalase kaca, gorengan, hero tempe, patung *Maneki-neko*, kompor/wajan, dan latar jalan sore.
- `src/cat.js` — karakter kucing oranye berartikulasi penuh & ekspresif.
- `src/vendor.js` — karakter Bu Sari berartikulasi penuh & ekspresif.
- `src/effects.js` — uap wajan, gelembung minyak, api kompor, debu senja, dan burst pendaratan/pantulan.
- `src/story.js` — koreografi 24 detik, fisika hero tempe, 7 segmen kamera sinematik, dan kontrol kartu judul.
