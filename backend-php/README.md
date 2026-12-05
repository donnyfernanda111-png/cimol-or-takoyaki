# Backend PHP REST API & Database MySQL — CIMOL OR TAKOYAKI

Folder ini dipisahkan dari kode frontend React + Vite (`/src`) agar proyek siap dikembangkan menjadi aplikasi produksi penuh menggunakan **PHP 8+ REST API** dan **MySQL 8** (tanpa layanan berbayar).

## Struktur Folder
- `database/schema.sql` — Skema tabel MySQL (`users`, `categories`, `products`, `store_settings`, `orders`, `order_items`).
- `config/database.php` — Koneksi PDO MySQL, header CORS, serta fungsi validasi GIS server-side (`haversineDistanceKm` dan `isPointInPolygon`).
- `api/products.php` — Endpoint daftar dan tambah produk.
- `api/orders.php` — Endpoint daftar dan pembuatan pesanan beserta penolakan otomatis jika koordinat pelanggan berada di luar wilayah layanan.
- `api/store_settings.php` — Endpoint pengaturan koordinat outlet dan batas radius/poligon oleh Admin.

## Langkah Menghubungkan ke Backend Lokal (XAMPP / Laragon / PHP Built-in)
1. Impor `database/schema.sql` ke MySQL lokal Anda (`cimol_takoyaki_gis`).
2. Jalankan server PHP dari direktori ini:
   ```bash
   php -S localhost:8080 -t .
   ```
3. Pada frontend React (`/src`), ganti sumber state DEMO di `AppContext.tsx` agar melakukan `fetch` ke `http://localhost:8080/api/...`.
