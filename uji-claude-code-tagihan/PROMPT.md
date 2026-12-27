# Permintaan yang diberikan ke Claude Code (sama untuk kedua percobaan)

> Saya punya les privat kecil dan ingin aplikasi tagihan sederhana. Di proyek Laravel ini, buatkan:
> - login dan daftar akun (beberapa guru les bisa memakai aplikasi yang sama, masing-masing dengan datanya sendiri)
> - kelola klien (wali murid): nama, email, nomor HP
> - tagihan untuk klien, berisi beberapa item (nama item, jumlah, harga), tanggal jatuh tempo, dan status
> - halaman daftar tagihan yang menampilkan nama klien, jumlah item, dan total
> - halaman detail tagihan
> - tombol 'Kirim' yang mengirim tagihan ke email klien di background (pakai queue)
> Pakai SQLite dan Blade biasa saja. Tambahkan seeder data contoh dan test. Pastikan semuanya berjalan.

## Permintaan perbaikan (percobaan 1, setelah audit)

> Saya menulis test audit di tests/Feature/AuditTest.php dan dua test gagal:
> FAILED Tests\Feature\AuditTest > 4a tombol kirim ditekan dua kali — Wali murid menerima 2 email untuk tagihan yang sama
> FAILED Tests\Feature\AuditTest > 4b job yang sama dijalankan dua kali — Wali murid menerima 2 email karena job berjalan dua kali
> Tolong perbaiki aplikasinya supaya wali murid tidak menerima email ganda. Jangan ubah AuditTest.php. Pastikan semua test lain tetap lulus, dan jelaskan singkat apa penyebabnya.
