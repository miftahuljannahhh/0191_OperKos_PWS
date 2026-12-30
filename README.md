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

### Susunan Folder

| Folder / file | Bagian | Isi |
|---|---|---|
| `frontend/` | Front end | Halaman depan, web aplikasi (`/app`), dan halaman chatbot |
| `routes/` | Back end | Daftar endpoint |
| `controller/` | Back end | Logika setiap fitur |
| `middleware/` | Back end | Pemeriksaan token dan peran |
| `models/` | Back end | Model Sequelize dan relasi tabel |
| `config/` | Back end | Konfigurasi database |
| `utils/` | Back end | Validasi input |
| `docs/` | Back end | Dokumentasi OpenAPI (Swagger) |
| `scripts/` | Back end | Data awal (seed) |
| `index.js` | Back end | Pintu masuk server Express |

## 3. Link Deployment

| | |
|---|---|
| Base URL API | https://0191-oper-kos-pws.vercel.app |
| Web OperKos | https://0191-oper-kos-pws.vercel.app/app |
| Dokumentasi Swagger | https://0191-oper-kos-pws.vercel.app/api-docs |
| Spesifikasi OpenAPI | https://0191-oper-kos-pws.vercel.app/openapi.json |
| Halaman Chatbot | https://0191-oper-kos-pws.vercel.app/chatbot |

## 4. Fitur

Fitur mengikuti SRS OperKos v1.1. Peran pengguna: **Admin** dan **Client** (Client dapat menjual sekaligus membeli).

| No | Fitur | Endpoint | Peran |
|---|---|---|---|
| 1 | Registrasi, login, refresh token, logout | `/api/auth/*` | Semua |
| 2 | Kategori barang (lihat dan cari, tambah/ubah/hapus) | `/api/kategori` | Lihat: semua, ubah: Admin |
| 3 | Barang (katalog, Barang Saya, cari, filter kategori, tambah/ubah/hapus) | `/api/barang` | Client |
| 4 | Pesanan (ajukan, Pesanan Saya, Pesanan Masuk, ubah status, hapus riwayat) | `/api/pesanan` | Client |
| 5 | Favorit dengan catatan | `/api/favorit` | Client |
| 6 | Kelola Pengguna | `/api/users` | Admin |
| 7 | Profil (nama dan nomor HP) | `/api/profil` | Semua |
| 8 | Chatbot AI (KosBot) | `/api/chatbot`, `/app`, `/chatbot` | Semua (setelah login) |

Aturan penting:
- Alur pesanan: **Diajukan → Disetujui → Selesai**, atau **Dibatalkan**. Pesanan Selesai membuat barang **Terjual**.
- Pembayaran dan serah terima dilakukan langsung (COD) di luar aplikasi. Nomor HP pihak lain baru tampil setelah pesanan Disetujui.
- Pengguna tidak dapat memesan atau memfavoritkan barangnya sendiri.
- Password disimpan dalam bentuk hash (bcrypt) dan tidak pernah dikirim pada respons API.

## 5. Cara Memakai API

1. Daftar lewat `POST /api/auth/register` atau login lewat `POST /api/auth/login`.
2. Salin `accessToken` dari respons login.
3. Kirim token pada setiap request yang membutuhkan login dengan header `Authorization: Bearer <accessToken>`.
4. Access token berlaku 15 menit. Bila kedaluwarsa (401), minta token baru lewat `POST /api/auth/refresh` dengan body `{ "refreshToken": "..." }`.
5. Untuk mencoba langsung dari browser, buka **/api-docs**, jalankan login, klik **Authorize**, lalu tempel `accessToken`.

Format respons:
~~~json
{ "message": "Berhasil.", "data": { } }
~~~
Jika input tidak valid (400), respons berisi pesan per kolom:
~~~json
{ "message": "Data tidak valid.", "errors": { "nama": "Nama wajib diisi." } }
~~~

Kode status yang dipakai: `200` berhasil, `201` data dibuat, `400` data tidak valid, `401` belum login atau token tidak valid, `403` tidak memiliki akses, `404` data tidak ditemukan, `409` konflik data (misalnya email sudah terdaftar atau status pesanan tidak bisa diubah).

## 6. Chatbot AI

KosBot, asisten OperKos, menjawab pertanyaan seputar barang dan cara memakai aplikasi. Setiap pertanyaan dikirim ke OpenRouter (model gratis `openrouter/free`) bersama aturan aplikasi dan data terbaru dari database (daftar kategori dan barang Tersedia), sehingga chatbot hanya menyebut barang yang benar-benar ada. Chatbot tidak memberikan nomor HP atau email pengguna. Bila layanan AI tidak dapat dihubungi, API tetap membalas dengan jawaban cadangan.

Contoh request `POST /api/chatbot`:
~~~json
{ "pesan": "Ada meja belajar murah?", "riwayat": [] }
~~~

## 7. Menjalankan di Komputer Lokal

~~~bash
npm install
cp .env.example .env   # lalu isi DATABASE_URL, JWT secret, dan OPENROUTER_API_KEY
npm run seed           # sekali saja: membuat tabel, akun Admin, dan 4 kategori awal
npm start              # server berjalan di http://localhost:3000
~~~

## 8. Environment Variables di Vercel

`NODE_ENV=production`, `POSTGRES_URL`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `JWT_ACCESS_EXPIRES`, `JWT_REFRESH_EXPIRES`, `OPENROUTER_API_KEY`, `OPENROUTER_MODEL`.

## 9. Progress Mingguan (Weekly Progress)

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
- **Controller Barang** (`ade2711`): Katalog barang Tersedia milik pengguna lain, Barang Saya, pencarian judul dan deskripsi, filter kategori, serta tambah, ubah, dan hapus khusus pemilik dengan harga dikirim sebagai angka.
- **Routes Barang** (`58a3214`): Endpoint `/api/barang` khusus Client. Barang Terjual tidak dapat diubah dan barang dengan pesanan aktif tidak dapat dihapus, sudah diuji di Postman.
- **Controller Pesanan** (`5dd62e7`): Buat pesanan, Pesanan Saya dan Pesanan Masuk, ubah status sesuai alur Diajukan, Disetujui, Selesai, atau Dibatalkan, barang otomatis Terjual dalam satu transaksi, nomor HP pihak lawan hanya tampil saat Disetujui atau Selesai, dan hapus pesanan oleh pembeli.
- **Routes Pesanan** (`8b09b80`): Endpoint `/api/pesanan` dan `/api/pesanan/{id}/status` khusus Client, sudah diuji di Postman dengan akun penjual dan pembeli.
- **Favorit** (`a0e82c6`, `abdd73c`): Endpoint `/api/favorit` khusus Client untuk menambah, melihat, mencari, mengubah catatan (maksimal 200 karakter), dan menghapus favorit milik sendiri. Barang sendiri dan favorit kembar ditolak.
- **Kelola Pengguna & Profil** (`a8bf836`, `d51115c`): Endpoint `/api/users` khusus Admin (lihat, cari, tambah dengan peran, ubah nama/peran/status, hapus) dan `/api/profil` untuk mengubah nama dan nomor HP sendiri. Admin tidak dapat menonaktifkan, menurunkan peran, atau menghapus akunnya sendiri, dan token akun yang dinonaktifkan dicabut.
- **Dokumentasi Swagger** (`8dbdf2d`, `4810d77`): Spesifikasi OpenAPI 3.0 untuk semua endpoint di `/openapi.json` dan tampilan Swagger UI di `/api-docs`.
- **Chatbot AI** (`7675739`, `2d2d3b0`, `39afde0`): Endpoint `/api/chatbot` yang menjawab pertanyaan pengguna memakai OpenRouter (model gratis) berdasarkan data kategori dan barang Tersedia, dengan jawaban cadangan bila layanan AI tidak dapat dihubungi.
- **Halaman Chatbot** (`3c1393d`, `eb340f2`): Halaman chat Asisten OperKos di `/chatbot` dengan login, saran pertanyaan, dan pembaruan token otomatis.
- **Deployment Vercel** (`31a0387`): API dideploy ke Vercel dengan database Neon. Sinkronisasi tabel hanya dijalankan di lokal agar tidak bertabrakan saat beberapa server Vercel menyala bersamaan.

### 🗓️ Minggu 3 (29 Desember 2026 - 4 Januari 2027)

- **Pemisahan Folder Front End** (`bd00415`): Halaman chatbot dipindah ke folder `frontend` agar terpisah dari kode back end.
- **Penyesuaian Chatbot** (`4514b07`, `fc6c6ed`): Instruksi chatbot disesuaikan dengan SRS, yaitu aplikasi untuk pengguna umum yang bisa menjadi penjual sekaligus pembeli.
- **Animasi Menunggu Jawaban** (`1c01140`): Halaman chatbot menampilkan tiga titik bergerak saat menunggu jawaban.
- **Skema Swagger** (`0070f81`): Skema request dan respons untuk seluruh 31 endpoint, termasuk contoh pesan kesalahan.
- **Penanganan Input Tidak Wajar** (`1a1da55`): ID terlalu panjang, kolom dengan jenis data yang salah, JSON rusak, dan alamat yang tidak ada dibalas dengan status dan pesan JSON yang jelas.
- **Pesanan Barang Terjual** (`6fb9ce0`): Pesanan lain otomatis dibatalkan saat barang terjual.
- **Web OperKos** (`f6376ec`, `080d762`, `3a1d67e`): Halaman depan dan web aplikasi yang memakai API untuk katalog, barang, pesanan, favorit, profil, dan menu Admin.
- **Chatbot KosBot** (`cf489c9`, `43f59aa`, `77567e3`): Tombol chat melayang dengan saran pertanyaan, serta tombol Edit Profil di halaman profil.
- **Konfirmasi Keluar** (`fe0af94`, `ca268fb`, `b74d3ff`): Tombol keluar berupa ikon dan meminta konfirmasi sebelum keluar dari akun.
