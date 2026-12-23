# 0191_OperKos_PWS

**REST API OperKos: Aplikasi Preloved Barang Kos Bekas**

Backend untuk aplikasi OperKos, dibuat sebagai Project Akhir mata kuliah Pengembangan Web Service 2026.
Tema project mengikuti Project Akhir Pengembangan Aplikasi Mobile.

## 1. Identitas

| | |
|---|---|
| Nama | Miftahul Jannah |
| NIM | 20240140191 |
| Kelas | C |

## 2. Teknologi

- Node.js dan Express.js
- PostgreSQL (Neon) dengan Sequelize ORM
- JWT (access token dan refresh token), bcrypt, dan middleware
- Swagger / OpenAPI untuk dokumentasi
- Deployment di Vercel

## 3. Progress Mingguan (Weekly Progress)

Berikut adalah linimasa pengembangan proyek berdasarkan riwayat git commit:

### 🗓️ Minggu 1 (15 Desember 2026 - 21 Desember 2026)

- **Inisialisasi Project** (`ddcdf7b`): Pembuatan repository dan file dasar project (`package.json`, `.gitignore`, `README.md`).
- **Konfigurasi Sequelize** (`b06b941`): Pemasangan Express, Sequelize, pg, bcrypt, jsonwebtoken, dotenv, dan cors, serta konfigurasi database untuk lokal (Neon) dan production (Vercel).
- **Inisialisasi Model & Koneksi Database** (`c90f874`): Pemuatan model otomatis, relasi antar model, dan sinkronisasi tabel dengan `sequelize.sync`.
- **Entry Point Express** (`d4ece11`): Server Express dengan koneksi database saat request pertama dan ekspor `app` untuk Vercel.
- **Model Kategori** (`480eb65`): Model Sequelize tabel `kategori` sesuai RAT dengan nama kategori unik.
- **Model User** (`019fd9e`): Model Sequelize tabel `users` sesuai RAT, termasuk peran ADMIN/CLIENT dan status aktif.
- **Model RefreshToken** (`e7a888d`): Model tabel `refresh_token` (kedaluwarsa dan dicabut) beserta relasi users 1-N refresh_token.
- **Model Barang** (`40f6f3e`): Model tabel `barang` sesuai RAT beserta relasi users 1-N barang (penjual) dan kategori 1-N barang (hapus kategori dibatasi).


### 🗓️ Minggu 2 (22 Desember 2026 - 28 Desember 2026)

- **Model Pesanan** (`87d221e`): Model tabel `pesanan` sesuai RAT beserta relasi users 1-N pesanan (pembeli) dan barang 1-N pesanan, serta index unik agar satu pembeli hanya punya satu pesanan aktif per barang.
- **Model Favorit** (`8fca97b`): Model tabel `favorit` sesuai RAT beserta relasi ke users dan barang, satu barang hanya bisa difavoritkan sekali oleh pengguna yang sama.
- **Data Awal** (`07cb1fc`): Skrip `npm run seed` untuk membuat akun Admin dan 4 kategori awal (Perabot, Elektronik, Peralatan Dapur dan Kebersihan, Lainnya).
- **Middleware Autentikasi & Peran** (`7df6d84`): Pemeriksaan access token JWT dan pembatasan akses berdasarkan peran Admin atau Client.
- **Controller Autentikasi** (`686a641`): Validasi input sesuai SRS serta logika register, login, refresh token (rotasi, token lama dicabut), logout, dan data pengguna yang sedang login.
- **Routes Autentikasi** (`d5f7219`): Endpoint `/api/auth/register`, `/login`, `/refresh`, `/logout`, dan `/me`, sudah diuji di Postman.
- **Kategori** (`1d279b3`): Endpoint `/api/kategori` untuk melihat dan mencari (semua peran) serta menambah, mengubah, dan menghapus (khusus Admin), dengan penolakan nama kembar dan kategori yang masih dipakai barang.
