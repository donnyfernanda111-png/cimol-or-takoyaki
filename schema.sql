-- Skema Database MySQL 8 untuk CIMOL OR TAKOYAKI (UMKM & GIS Balun Ijuk)
-- Jalankan di phpMyAdmin / MySQL CLI sebelum menghubungkan REST API PHP.

CREATE DATABASE IF NOT EXISTS cimol_takoyaki_gis
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE cimol_takoyaki_gis;

-- 1. Tabel Pengguna (Pelanggan & Admin)
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  role ENUM('pelanggan', 'admin') NOT NULL DEFAULT 'pelanggan',
  default_address TEXT NULL,
  area_name VARCHAR(120) NULL,
  latitude DECIMAL(10, 7) NULL,
  longitude DECIMAL(10, 7) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 2. Tabel Kategori Produk
CREATE TABLE categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  slug VARCHAR(120) NOT NULL UNIQUE,
  description TEXT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 3. Tabel Produk
CREATE TABLE products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  category_id INT NOT NULL,
  name VARCHAR(150) NOT NULL,
  slug VARCHAR(170) NOT NULL UNIQUE,
  description TEXT NULL,
  price DECIMAL(12, 2) NOT NULL,
  unit_label VARCHAR(80) NOT NULL DEFAULT '1 Porsi',
  image_url VARCHAR(255) NULL,
  spice_levels_json JSON NULL,
  toppings_json JSON NULL,
  stock INT NOT NULL DEFAULT 0,
  is_available TINYINT(1) NOT NULL DEFAULT 1,
  is_featured TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_products_category FOREIGN KEY (category_id)
    REFERENCES categories(id) ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

-- 4. Tabel Pengaturan Lokasi, Jam Operasional, Ongkir & Pembayaran
CREATE TABLE store_settings (
  id INT PRIMARY KEY DEFAULT 1,
  store_name VARCHAR(150) NOT NULL,
  address TEXT NOT NULL,
  village VARCHAR(100) NOT NULL DEFAULT 'Balun Ijuk',
  district VARCHAR(100) NOT NULL DEFAULT 'Merawang',
  regency VARCHAR(100) NOT NULL DEFAULT 'Kabupaten Bangka',
  province VARCHAR(120) NOT NULL DEFAULT 'Kepulauan Bangka Belitung',
  phone VARCHAR(30) NOT NULL,
  operating_hours VARCHAR(120) NOT NULL,
  open_time VARCHAR(10) NOT NULL DEFAULT '10:00',
  close_time VARCHAR(10) NOT NULL DEFAULT '21:30',
  open_mode ENUM('otomatis', 'buka', 'tutup') NOT NULL DEFAULT 'otomatis',
  closed_message TEXT NULL,
  allow_self_pickup TINYINT(1) NOT NULL DEFAULT 1,
  latitude DECIMAL(10, 7) NOT NULL,
  longitude DECIMAL(10, 7) NOT NULL,
  boundary_type ENUM('radius', 'polygon') NOT NULL DEFAULT 'radius',
  delivery_radius_km DECIMAL(6, 2) NOT NULL DEFAULT 4.50,
  delivery_polygon_json JSON NULL,
  shipping_fee_mode ENUM('per_km', 'flat', 'zona') NOT NULL DEFAULT 'per_km',
  base_delivery_fee DECIMAL(10, 2) NOT NULL DEFAULT 4000,
  fee_per_km DECIMAL(10, 2) NOT NULL DEFAULT 2000,
  flat_delivery_fee DECIMAL(10, 2) NOT NULL DEFAULT 5000,
  free_delivery_enabled TINYINT(1) NOT NULL DEFAULT 1,
  free_delivery_min_order DECIMAL(12, 2) NOT NULL DEFAULT 50000,
  payment_config_json JSON NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 5. Tabel Wilayah Tujuan Delivery & Tarif Zona
CREATE TABLE delivery_areas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  area_name VARCHAR(120) NOT NULL,
  sub_locations TEXT NULL,
  custom_fee DECIMAL(10, 2) NOT NULL DEFAULT 5000,
  estimated_minutes INT NOT NULL DEFAULT 15,
  is_active TINYINT(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB;

-- 6. Tabel Pesanan (Orders) dengan Koordinat, Delivery, Ongkir & Pembayaran
CREATE TABLE orders (
  id VARCHAR(40) PRIMARY KEY,
  user_id INT NULL,
  customer_name VARCHAR(120) NOT NULL,
  customer_phone VARCHAR(30) NOT NULL,
  address TEXT NOT NULL,
  area_name VARCHAR(120) NOT NULL,
  latitude DECIMAL(10, 7) NOT NULL,
  longitude DECIMAL(10, 7) NOT NULL,
  distance_km DECIMAL(6, 2) NOT NULL,
  is_within_zone TINYINT(1) NOT NULL DEFAULT 1,
  delivery_type ENUM('kurir', 'ambil_outlet') NOT NULL DEFAULT 'kurir',
  courier_name VARCHAR(100) NULL,
  subtotal DECIMAL(12, 2) NOT NULL,
  delivery_fee DECIMAL(10, 2) NOT NULL DEFAULT 0,
  total DECIMAL(12, 2) NOT NULL,
  payment_method ENUM('COD', 'QRIS', 'E-Wallet', 'Transfer Bank') NOT NULL DEFAULT 'COD',
  payment_channel_detail VARCHAR(180) NULL,
  status ENUM('menunggu', 'diproses', 'dikirim', 'selesai', 'ditolak_luar_wilayah') NOT NULL DEFAULT 'menunggu',
  notes TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_orders_user FOREIGN KEY (user_id)
    REFERENCES users(id) ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB;

-- 7. Tabel Detail Item Pesanan
CREATE TABLE order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id VARCHAR(40) NOT NULL,
  product_id INT NULL,
  product_name VARCHAR(150) NOT NULL,
  quantity INT NOT NULL,
  unit_price DECIMAL(12, 2) NOT NULL,
  spice_level VARCHAR(60) NULL,
  topping VARCHAR(80) NULL,
  CONSTRAINT fk_order_items_order FOREIGN KEY (order_id)
    REFERENCES orders(id) ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_order_items_product FOREIGN KEY (product_id)
    REFERENCES products(id) ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB;
