# LAPORAN — Film Animasi 3D "Maling Tempe"

Film pendek 24 detik, 1280×720, tanpa dialog dan tanpa suara, dibuat dengan three.js di proyek Vite ini.
Semua bentuk, tekstur, dan efek dibuat dengan kode di folder `src/`. Tidak ada model, gambar, font, atau suara
yang diunduh, dan tidak ada paket npm baru.

## Alur cerita yang dibuat

| Waktu | Kejadian | Kamera |
|---|---|---|
| 0–5 s | Warung gorengan di pinggir jalan saat matahari terbenam. Ibu penjual (berkerudung, daster batik) membelakangi etalase sambil mengaduk wajan berasap. Sebuah motor lewat di jalan. | Bidikan lebar, dolly maju perlahan |
| 5–8,6 s | Kucing oranye merayap keluar dari bawah meja, mengintip ke kiri dan kanan, mendongak ke etalase, lalu memutar menghadap meja. | Kamera rendah setinggi kucing, mengikuti |
| 8,6–9,75 s | Ancang-ancang (badan merunduk + goyang pantat), lompatan parabola ke meja dengan badan meregang, lalu mendarat dengan squash. | Sudut samping |
| 9,75–12 s | Kucing berjalan ke pintu samping etalase yang terbuka, memasukkan kepala, menggigit tempe, lalu menariknya keluar. | Dekat, dari depan-kiri meja |
| 12–12,6 s | Ibu tiba-tiba menoleh (antisipasi kecil, lalu menoleh cepat dengan sedikit overshoot). | Medium close-up wajah ibu |
| 12,3–15 s | Kucing langsung membeku: duduk tegak dengan satu kaki terangkat seperti boneka kucing pajangan. Mulutnya terbuka dan tempe jatuh, memantul beberapa kali di meja (dengan squash saat menghantam), lalu diam. | Sudut pandang penjual (POV), zoom perlahan |
| 15–17,6 s | Adu tatap. Ibu menyipitkan mata dan mencondongkan badan dengan curiga, kucing hanya melirik. Ibu mengangkat bahu, menggeleng, lalu kembali menggoreng. | Dua tokoh dari samping |
| 17,6–19,1 s | Kucing lega (menghembuskan napas, badan melorot), turun lalu memungut tempe dari meja. | Close-up wajah kucing |
| 19,1–21,6 s | Ibu menoleh lagi tiba-tiba (tengok kedua). Kucing kembali jadi "pajangan", kali ini dengan tempe di mulut dan kaki melambai patah-patah seperti boneka kucing bertenaga baterai. Ibu mengangguk yakin lalu berbalik. Kucing langsung kabur, melompat dari meja dan lari. | Dua tokoh, lebih lebar |
| 21,6–24 s | Ibu menoleh untuk ketiga kalinya, melihat meja kosong, lalu kaget dengan tangan terangkat dan mulut menganga. Layar meredup dan muncul kartu judul **"Maling Tempe"**. | Close-up ibu + kartu judul (HTML/CSS) |

## Status poin penilaian

1. **Warung lengkap: SELESAI.** Ada meja kayu (papan bertekstur serat kayu prosedural, kaki dan palang), etalase
   kaca tembus pandang (rangka aluminium, kaca bening dengan kilau pantulan, pintu samping terbuka, tulisan
   "GORENGAN" di kaca, kartu harga), dan gorengan di nampan: tempe (tampak butir kedelai), tahu, bakwan,
   pisang goreng. Ada juga kompor gas dua tungku dengan api biru, wajan berisi minyak dan tempe yang sedang
   digoreng, gelembung minyak, saringan, baskom adonan, dan tabung gas "melon" hijau dengan selang. Latar
   jalannya berupa aspal dengan marka, kerb hitam-putih, ruko seberang jalan dengan papan nama, tiang dan kabel
   listrik, pohon, langit senja, dan motor yang lewat. Warung beratap tenda terpal bergaris, bertiang bambu,
   dipasangi spanduk dan bohlam yang menyala.
2. **Kucing oranye: SELESAI.** Kucing tabby punya kepala, pipi, moncong, hidung pink, telinga segitiga dengan
   bagian dalam pink, mata kuning dengan pupil vertikal yang bisa membesar, kelopak mata, kumis, rahang yang bisa
   membuka, dan empat kaki bersendi (bahu-siku-pergelangan, pinggul-lutut-tumit). Kaki melangkah bergantian
   dengan pola jalan kucing (lateral sequence). Ekornya berupa rantai 11 ruas yang bergerak dengan gelombang
   berjalan sehingga tampak lentur. Kaki selalu ditapakkan ke lantai atau meja secara otomatis.
3. **Ibu penjual: SELESAI.** Tingginya sekitar 1,58 m (kurang lebih 7 kepala), berkerudung dengan lipatan kain
   dan daster batik kawung prosedural. Wajahnya dipahat lewat displacement (rongga mata, hidung, tulang pipi,
   bibir, dagu). Ia punya alis, kelopak, dan mulut yang ekspresif (terkejut, curiga, kaget), lengan bersendi, dan
   memegang sutil. Ia mengaduk wajan, lalu menoleh dengan memutar pinggul, badan, dan kepala secara bertahap.
4. **Urutan cerita sesuai pembagian waktu: SELESAI** (lihat tabel di atas).
5. **Kamera sinematik: SELESAI.** Ada 10 bidikan, antara lain bidikan lebar yang bergerak (dolly), kamera rendah
   yang mengikuti kucing, sudut samping saat melompat, close-up, POV penjual dengan zoom, dan bidikan dua tokoh.
   Semua kamera diberi goyangan tangan halus yang deterministik.
6. **Gerakan yang meyakinkan secara fisika: SELESAI.** Lompatan kucing berupa parabola sungguhan dengan badan
   yang mengikuti arah kecepatan, didahului antisipasi (merunduk + goyang pantat) dan squash-stretch (tertekan
   sebelum lompat, meregang di udara, tertekan saat mendarat). Tempe jatuh dengan gravitasi, memantul dengan
   koefisien restitusi 0,42 sampai berhenti, membalik di pantulan pertama, tertekan saat menghantam meja, dan
   bergeser dengan gesekan. Saat membeku, kucing memakai gerak pegas (sedikit overshoot), dan tolehan ibu memakai
   antisipasi + easeOutBack.
7. **Tampilan realistis: SEBAGIAN BESAR SELESAI.** Material PBR dipakai di semua objek (MeshStandardMaterial dan
   MeshPhysicalMaterial dengan sheen untuk bulu dan kain, serta clearcoat untuk minyak, kaca, dan mata). Ada
   matahari sore yang rendah dengan bayangan lembut (PCF + radius), langit senja shader prosedural, environment
   map PMREM dari langit untuk pantulan, kabut jarak jauh, tone mapping ACES, kaca etalase transparan, dan uap
   dari wajan berupa sprite noise yang naik, melebar, dan memudar. Tekstur prosedural meliputi kayu, keramik
   lantai (nat + roughness), aspal (kerikil, retakan), beton, bulu tabby, batik, tempe, adonan tepung, terpal, dan
   fasad ruko. Bentuk tokoh masih tergolong "stilistik" (tersusun dari primitif yang dihaluskan), belum
   fotorealistis.
8. **Momen lucu & kartu judul: SELESAI.** Komedinya dibangun dari tiga kali tolehan dengan ritme yang makin cepat:
   kucing membeku jadi "pajangan" lalu tempenya jatuh memantul, kucing melambai seperti boneka kucing pembawa
   rezeki dengan tempe di mulut, dan ibu yang tertipu lalu kaget melihat meja kosong. Kartu judul "Maling Tempe"
   muncul di detik 22,3–24 dengan HTML/CSS di atas kanvas.

## Kontrak teknis

- `window.__durasi = 24` dan `window.__setWaktu(detik)` di `src/main.js` menggambar frame secara sinkron.
- Semua gerakan dihitung murni dari `t`. Angka acak memakai seed tetap (mulberry32), sehingga frame yang sama
  selalu identik. Posisi awal tempe jatuh pun dihitung dengan mengevaluasi pose kucing pada t = 12,5 secara
  deterministik.
- Semua shader dikompilasi saat inisialisasi (frame t = 2 dan t = 13 dirender sekali) supaya frame pertama tiap
  adegan tidak lambat.
- `npm run build` berhasil. `npm run cek` menghasilkan 0 error/peringatan, dengan waktu gambar per frame (CPU)
  sekitar 4–7 ms.

## Struktur berkas

- `src/main.js`: renderer, scene, environment map, dan kontrak `__setWaktu`.
- `src/cerita.js`: linimasa cerita (pose kucing, pose ibu, tempe memantul, dan 10 bidikan kamera).
- `src/kucing.js`: model dan rangka kucing, pose dasar (berdiri, mengendap, ancang, lompat, pajangan, mematuk,
  mematukDalam),
  serta pencampuran pose.
- `src/ibu.js`: model ibu penjual, wajah pahatan, dan pose (menggoreng, menoleh, curiga, kaget).
- `src/warung.js`: warung, etalase, gorengan, kompor, wajan, dan tabung gas.
- `src/lingkungan.js`: langit, matahari, jalan, ruko, tiang listrik, pohon, dan motor.
- `src/textures.js`: semua tekstur prosedural (canvas + noise).
- `src/uap.js`: uap dari wajan. `src/judul.js`: vinyet dan kartu judul. `src/util.js`: easing, keyframe, rng,
  dan noise.

## Yang belum / keterbatasan

- Tokoh masih tersusun dari bentuk dasar (elipsoid, kapsul, lathe) sehingga belum benar-benar fotorealistis.
  Bulu kucing hanya berupa tekstur + sheen (tanpa helai bulu), dan kain tidak disimulasikan.
- Kaki kucing digerakkan dengan FK (tanpa IK), sehingga telapak bisa sedikit tergelincir saat berjalan.
- Tidak ada depth of field atau motion blur pascaproses. Ini sengaja dihindari agar render perangkat lunak
  (SwiftShader) di pemeriksa tetap cepat.
- Saat memungut tempe kembali (detik 18,6–18,8), mulut kucing masih sekitar 9 cm di atas meja. Tempe
  diinterpolasi (posisi + rotasi) ke mulut selama 0,2 detik, bukan digigit lewat IK kepala yang presisi.
- Tempe di mulut agak menonjol ke depan seperti cerutu, dan saat kucing kabur (detik ~21,4) ekornya sesaat
  menembus etalase. Belum ada deteksi tabrakan.
- Celemek ibu disembunyikan karena bentuknya mengganggu siluet daster.
- `window.__dbg`/`window.__kamDebug` di `main.js` adalah kait pengembangan yang tidak memengaruhi film.

## Masalah yang ditemui

- Kerudung awalnya berwarna mirip kulit dan berbentuk jubah besar, sehingga tokoh tampak "telanjang"/aneh.
  Masalah ini diperbaiki dengan warna hijau toska, bentuk yang lebih ringkas, lapisan dalam gelap, dan tekstur
  lipatan.
- Wajah ibu dari bola + tonjolan bulat terlihat seperti boneka. Wajahnya lalu dipahat ulang dengan displacement
  vertex.
- Ada pusaran tekstur (kutub bola UV) di ubun-ubun kucing yang terlihat saat kepala menunduk. Kutub bola lalu
  diputar ke arah moncong.
- Sudut sutil di tangan semula salah, sehingga sutil mengarah ke atas.
- Di three r187, `PCFSoftShadowMap` sudah dihapus, jadi kelembutan bayangan diatur dengan `PCFShadowMap` +
  `shadow.radius`.
- Perintah shell tertentu (misalnya mengatur variabel lingkungan) tidak diizinkan, jadi pemeriksaan sudut kamera
  dilakukan lewat argumen skrip bantu `cek-extra.mjs` (alat pengembangan, di luar `src/`).
