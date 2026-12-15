# DitDev · Rahmat Aditya

Frontend publik baru ini berdiri sendiri di `ditdev_fe_new`. Aplikasi memakai Next.js App Router, React, TypeScript, PostCSS, Tailwind CSS, dan npm. Folder `ditdev_fe` tidak diperlukan saat instalasi, build, atau runtime.

## Menjalankan secara lokal

Gunakan Node.js 22 seperti pada lingkungan pengujian. Dari folder ini jalankan

```powershell
npm ci
npm run dev -- --port 3198
```

Buka [beranda lokal](http://localhost:3198). Untuk memakai backend lain, atur `API_URL` di `.env.local` berdasarkan `.env.example`. Nilai bawaan adalah `http://localhost:2817/api`. URL ini digunakan di server. Sesuaikan sebelum build dan saat menjalankan aplikasi. Jalankan ulang server setelah perubahan konfigurasi.

## Pengelolaan konten

- Identitas, kontak dan media sosial disimpan di `src/data/site.ts`. CV ada di `public/cv.pdf`.
- Halaman utama, detail proyek dan sitemap mengambil konten melalui `src/lib/portfolio.ts`. Interval revalidasi produksi 60 detik. Link numerik proyek tetap dialihkan ke slug judul.
- Saat daftar proyek kosong atau layanan tidak tersedia, lima proyek GitHub dari `src/data/archive.ts` tampil sebagai cadangan. Gambar di `public/covers/` adalah ilustrasi. Unggahan asli dari API diutamakan. File ilustrasi utama ada di `public/island.svg` dan `public/studio.svg`.
- Jika layanan terkait gagal, riwayat memakai data migrasi backend dan sertifikat memakai salinan dokumen asli dalam `public/archive/`. Daftar riwayat dan sertifikat yang memang dikosongkan melalui admin tetap kosong. Statistik dan XP hanya muncul bila datanya tersedia.
- Panel pengelolaan tetap berada di `/admin`. Autentikasi, pengiriman pesan, dan chat memerlukan backend. Formulir menawarkan draf email saat pengiriman tidak dapat dikonfirmasi.

## Verifikasi dan produksi

```powershell
npm run lint
npm run typecheck
npm test
npm run build
npm start -- --port 3198
```

Pengujian memakai backend tiruan dan salinan aplikasi sementara di dalam `tests/`. Hentikan server development terlebih dahulu jika memakai port yang sama untuk produksi. Deploy sebagai aplikasi server Next.js dengan akses ke backend dan rute `/api/*` serta `/uploads/*`.
