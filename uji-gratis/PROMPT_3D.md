Buat komposisi Remotion baru bernama `Lucu3D` di proyek ini: animasi 3D lucu, 1920x1080, 30 fps, 8 detik (240 frame), untuk penonton siswa SMK. Paket @remotion/three, @react-three/fiber, dan three sudah terpasang.

Tema: "Robot kecil dan titik koma yang hilang".

Tokoh: satu robot kecil yang lucu (bentuk, warna, dan nama bebas), dibuat dari geometri three.js sederhana, dengan mata yang ekspresif.

Adegan:
1. Detik 0–3: robot mengetik di depan laptop dengan gembira; judul muncul di atas.
2. Detik 3–5,5: muncul tulisan "Error!" merah, laptop berasap, robot melompat kaget dan kepalanya berputar.
3. Detik 5,5–8: robot menempelkan titik koma raksasa ke layar, layar berubah hijau, robot berjoget, teks "Satu titik koma bisa mengubah segalanya." muncul.

Aturan:
- Gunakan `ThreeCanvas` dari @remotion/three, dengan ukuran 1920x1080.
- Semua objek dibuat dengan kode (geometri, material, cahaya). Tanpa model 3D, gambar, font, atau suara dari internet.
- Harus ada minimal satu gerakan kamera dan pencahayaan yang membuat objek tampak 3D.
- Semua gerakan dihitung dari `useCurrentFrame()` dengan `interpolate` atau `spring` dari Remotion. Jangan memakai `useFrame` dari @react-three/fiber, waktu nyata, atau `requestAnimationFrame`.
- Teks boleh dibuat dengan HTML/CSS di atas kanvas (gunakan `AbsoluteFill`).
- Render hasilnya ke `out/lucu3d.mp4` dengan perintah `npx remotion render Lucu3D out/lucu3d.mp4 --gl=angle`.
- Waktu dan biaya kerjamu terbatas dan bisa dihentikan sewaktu-waktu. Usahakan render pertama berhasil sedini mungkin, baru setelah itu perbaiki dan percantik.
