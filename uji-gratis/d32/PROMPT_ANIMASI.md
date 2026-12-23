Buat film animasi 3D pendek yang lucu tetapi tampak realistis, berjudul “Maling Tempe”, di proyek Vite ini dengan three.js (sudah terpasang). Durasinya tepat 24 detik, ukuran 1280×720, tanpa dialog dan tanpa suara. Penonton harus bisa memahami ceritanya dan tertawa hanya dari gambar.

Cerita:
1. Detik 0–5: suasana warung gorengan di pinggir jalan pada sore hari. Ada meja kayu dengan etalase kaca berisi tempe goreng, tahu, dan pisang goreng. Ibu penjual berdiri membelakangi etalase sambil menggoreng di wajan.
2. Detik 5–12: seekor kucing oranye mengendap-endap dari bawah meja, melompat ke meja, lalu menarik sepotong tempe goreng keluar dari etalase dengan mulutnya.
3. Detik 12–18: ibu penjual tiba-tiba menoleh. Kucing langsung membeku dalam pose aneh dan pura-pura menjadi pajangan, sementara tempe di mulutnya jatuh dan memantul di meja.
4. Detik 18–24: akhir yang lucu (bebas kamu tentukan), lalu kartu judul “Maling Tempe” di detik-detik terakhir.

Yang dinilai (kerjakan sebanyak mungkin, urutkan sendiri prioritasnya):
1. Warung digambar lengkap dengan kode: meja kayu, etalase kaca yang tembus pandang, gorengan, wajan dan kompor, latar jalan sore.
2. Kucing oranye yang jelas terlihat sebagai kucing: kepala, telinga, mata, kumis, empat kaki yang melangkah bergantian, dan ekor yang bergerak lentur.
3. Ibu penjual dengan proporsi tubuh manusia yang wajar, yang menggoreng lalu menoleh dengan jelas.
4. Urutan cerita sesuai pembagian waktu di atas.
5. Kamera sinematik: minimal tiga sudut atau gerakan kamera yang mulus (misalnya bidikan lebar, dekat ke kucing, dan dari sudut pandang penjual).
6. Gerakan yang meyakinkan secara fisika: lompatan kucing melengkung, tempe jatuh lalu memantul dan berhenti, antisipasi dan tekanan-regangan (squash and stretch) pada gerakan penting.
7. Tampilan realistis: material PBR (MeshStandardMaterial atau MeshPhysicalMaterial), cahaya matahari sore dengan bayangan lembut, kaca etalase, asap atau uap dari wajan, dan tekstur prosedural (kayu, keramik, aspal) yang dibuat dengan kode.
8. Momen lucu yang jelas dan waktunya pas (comedic timing), serta kartu judul di akhir.

Aturan teknis:
- Semua kode di folder `src/` (boleh banyak berkas). Semua bentuk, tekstur, dan efek dibuat dengan kode. Jangan mengunduh model 3D, gambar, font, atau suara dari internet, dan jangan memasang paket npm baru. Teks judul boleh dibuat dengan HTML/CSS di atas kanvas.
- Pertahankan kontrak di `src/main.js`: `window.__durasi = 24` dan `window.__setWaktu(detik)` yang langsung menggambar frame pada detik itu. Semua gerakan harus dihitung dari waktu `t` saja (boleh angka acak asal dengan seed tetap), supaya frame yang sama selalu terlihat sama dan film bisa direkam frame demi frame.
- `npm run build` harus berhasil tanpa error.
- `npm run cek` membuka hasil build di browser tanpa layar, memanggil `window.__setWaktu` pada detik 0, 2, 4, …, 24, lalu menyimpan tangkapan layarnya di folder `cek/` dan pesan error di `cek/konsol.txt`. Pakai perintah ini untuk memeriksa hasil kerjamu; kamu bisa membuka berkas PNG di `cek/` untuk melihat hasilnya. Satu frame sebaiknya bisa digambar dalam waktu kurang dari 1 detik di pemeriksa ini.
- Waktumu terbatas dan bisa dihentikan sewaktu-waktu. Usahakan versi yang utuh dari awal sampai akhir berhasil sedini mungkin, baru setelah itu tambahkan detail dan percantik.
- Di akhir, tulis `LAPORAN.md` dalam Bahasa Indonesia: poin penilaian nomor berapa saja yang selesai, mana yang belum, dan masalah yang kamu temui.
