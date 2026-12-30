# Nayla & Arga — A Wedding Journey (V3)

Undangan pernikahan sinematik dengan pengalaman scroll-driven wedding venue walkthrough.

## Jalankan
Tidak memerlukan npm atau build. Ekstrak ZIP terlebih dahulu. Buka terminal dari folder berisi `index.html`, lalu:

```bash
python -m http.server 8000
```

Buka http://localhost:8000. Jangan membuka langsung via file:// karena Three.js merupakan ES module.

## Deploy
- **Netlify:** upload folder hasil ekstraksi (yang memiliki index.html di root) ke Netlify Drop, atau hubungkan repositori. Build command kosong, publish directory `.`.
- **Vercel:** upload source ke repositori Git, import sebagai project dengan Framework Preset **Other**, tanpa build command, output directory root (`.`).
- Semua font, gambar, kode JS, dan Three.js disertakan lokal, tidak bergantung pada CDN.
- Google Maps berupa tautan navigasi eksternal.

## Personalisasi
1. Ganti nama, tanggal, jam, lokasi, cerita, keluarga, dan gambar contoh di index.html. Perbarui metadata judul/deskripsi dan Google Maps.
2. Ganti tanggal countdown dan acara kalender ICS di app.js (timezone WIB, UTC+7).
3. Ganti gambar di assets/ dengan foto asli. Sebaiknya pertahankan nama file atau ubah semua referensinya.
4. Tambahkan nama tamu pada URL menggunakan ?to=Nama%20Tamu.
5. RSVP sementara disimpan di localStorage perangkat masing-masing — belum dikirim ke mempelai. Hubungkan layanan backend/database atau layanan formulir sebelum digunakan sungguhan.

## Detail pengalaman
Enam adegan scroll: entrance, aisle, cincin, akad, resepsi, hari bahagia. Ada kontrol chapter, scroll bebas, transisi perspektif, countdown, galeri modal, kalender dan RSVP demo. Canvas 2D membentuk reel virtual dari gambar asli dengan camera path, zoom, pan dan crossfade; bukan video sungguhan/MP4 atau model geometri venue. Three.js menyajikan cincin geometri 3D dengan fallback foto untuk perangkat tanpa WebGL. Mode prefers-reduced-motion menampilkan adegan secara vertikal.

Foto dan venue adalah ilustrasi; seluruh nama/jadwal/cerita bersifat contoh. Peta mengarah ke area Bandung sampai alamat acara asli disediakan. Tidak ada musik latar. Lisensi library dan font tersedia di assets/.
