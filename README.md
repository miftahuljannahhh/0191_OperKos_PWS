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