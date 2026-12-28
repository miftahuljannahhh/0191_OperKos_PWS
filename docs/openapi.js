// Dokumentasi API OperKos (OpenAPI 3.0), ditampilkan di /api-docs
const pasangSkema = require("./skema"); // TAMBAHAN 1

const bearer = [{ bearerAuth: [] }];

// Pembantu agar penulisan endpoint lebih ringkas
const json = (contoh) => ({ required: true, content: { "application/json": { example: contoh } } });
const respon = (kode) => {
    const teks = {
        200: "Berhasil", 201: "Data dibuat", 400: "Data tidak valid", 401: "Belum login / token tidak valid",
        403: "Tidak memiliki akses", 404: "Data tidak ditemukan", 409: "Konflik data"
    };
    return Object.fromEntries(kode.map((k) => [k, { description: teks[k] }]));
};
const idPath = { name: "id", in: "path", required: true, schema: { type: "integer" } };
const query = (name, description, extra = {}) => ({ name, in: "query", required: false, description, schema: { type: "string", ...extra } });

const dokumen = {
    openapi: "3.0.3",
    info: {
        title: "OperKos API",
        version: "1.0.0",
        description:
            "REST API aplikasi preloved barang kos bekas (SRS OperKos v1.1).\n\n" +
            "Cara pakai: jalankan **POST /api/auth/login**, salin `accessToken`, klik tombol **Authorize**, " +
            "lalu tempel token tersebut. Access token berlaku 15 menit, perbarui lewat **POST /api/auth/refresh**."
    },
    servers: [{ url: "/" }],
    tags: [
        { name: "Auth", description: "Registrasi, login, refresh token, logout" },
        { name: "Kategori", description: "Baca: semua peran. Tambah/ubah/hapus: Admin" },
        { name: "Barang", description: "Khusus Client. Ubah/hapus hanya pemilik" },
        { name: "Pesanan", description: "Khusus Client (pembeli dan penjual)" },
        { name: "Favorit", description: "Khusus Client, hanya milik sendiri" },
        { name: "Pengguna", description: "Kelola Pengguna, khusus Admin" },
        { name: "Profil", description: "Profil akun yang sedang login" },
        { name: "Chatbot", description: "Asisten OperKos berbasis AI (OpenRouter). Halaman chat: /chatbot" }
    ],
    components: {
        securitySchemes: { bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" } }
    },
    paths: {
        // ===== Auth =====
        "/api/auth/register": {
            post: {
                tags: ["Auth"], summary: "Daftar akun Client baru",
                requestBody: json({ nama: "Budi", email: "budi@gmail.com", no_hp: "081234567890", password: "rahasia123", konfirmasi_password: "rahasia123" }),
                responses: respon([201, 400, 409])
            }
        },
        "/api/auth/login": {
            post: {
                tags: ["Auth"], summary: "Login, mendapat accessToken dan refreshToken",
                requestBody: json({ email: "budi@gmail.com", password: "rahasia123" }),
                responses: respon([200, 400, 401, 403])
            }
        },
        "/api/auth/refresh": {
            post: {
                tags: ["Auth"], summary: "Tukar refresh token dengan token baru (rotasi)",
                requestBody: json({ refreshToken: "eyJhbGciOi..." }),
                responses: respon([200, 400, 401])
            }
        },
        "/api/auth/logout": {
            post: {
                tags: ["Auth"], summary: "Logout dan cabut refresh token",
                requestBody: json({ refreshToken: "eyJhbGciOi..." }),
                responses: respon([200, 400])
            }
        },
        "/api/auth/me": {
            get: { tags: ["Auth"], summary: "Data akun dari token", security: bearer, responses: respon([200, 401]) }
        },

        // ===== Kategori =====
        "/api/kategori": {
            get: {
                tags: ["Kategori"], summary: "Daftar dan cari kategori", security: bearer,
                parameters: [query("search", "Cari nama kategori")],
                responses: respon([200, 401])
            },
            post: {
                tags: ["Kategori"], summary: "Tambah kategori (Admin)", security: bearer,
                requestBody: json({ nama: "Alat Tulis" }),
                responses: respon([201, 400, 403, 409])
            }
        },
        "/api/kategori/{id}": {
            put: {
                tags: ["Kategori"], summary: "Ubah kategori (Admin)", security: bearer, parameters: [idPath],
                requestBody: json({ nama: "Alat Tulis Kantor" }),
                responses: respon([200, 400, 403, 404, 409])
            },
            delete: {
                tags: ["Kategori"], summary: "Hapus kategori (Admin), ditolak bila masih dipakai barang", security: bearer,
                parameters: [idPath], responses: respon([200, 403, 404, 409])
            }
        },

        // ===== Barang =====
        "/api/barang": {
            get: {
                tags: ["Barang"], summary: "Katalog barang Tersedia milik orang lain, atau Barang Saya", security: bearer,
                parameters: [
                    query("search", "Cari judul atau deskripsi"),
                    query("kategori_id", "Filter kategori", { type: "integer" }),
                    query("tipe", "Isi 'saya' untuk menampilkan barang milik sendiri", { enum: ["saya"] })
                ],
                responses: respon([200, 400, 401, 403])
            },
            post: {
                tags: ["Barang"], summary: "Jual barang baru", security: bearer,
                requestBody: json({ judul: "Meja Lipat", harga: 45000, kategori_id: 1, kondisi: "Bagus", deskripsi: "Meja kayu, masih kokoh" }),
                responses: respon([201, 400, 403])
            }
        },
        "/api/barang/{id}": {
            get: { tags: ["Barang"], summary: "Detail barang", security: bearer, parameters: [idPath], responses: respon([200, 403, 404]) },
            put: {
                tags: ["Barang"], summary: "Ubah barang milik sendiri (bukan yang Terjual)", security: bearer, parameters: [idPath],
                requestBody: json({ judul: "Meja Lipat Kayu", harga: 40000, kategori_id: 1, kondisi: "Layak Pakai", deskripsi: "Ada sedikit goresan" }),
                responses: respon([200, 400, 403, 404, 409])
            },
            delete: {
                tags: ["Barang"], summary: "Hapus barang milik sendiri, ditolak bila ada pesanan aktif", security: bearer,
                parameters: [idPath], responses: respon([200, 403, 404, 409])
            }
        },

        // ===== Pesanan =====
        "/api/pesanan": {
            get: {
                tags: ["Pesanan"], summary: "Pesanan saya (pembeli) atau pesanan masuk (penjual)", security: bearer,
                parameters: [
                    query("tipe", "Isi 'masuk' untuk pesanan atas barang milik sendiri", { enum: ["masuk"] }),
                    query("search", "Cari judul barang"),
                    query("status", "Filter status", { enum: ["Diajukan", "Disetujui", "Selesai", "Dibatalkan"] })
                ],
                responses: respon([200, 400, 401, 403])
            },
            post: {
                tags: ["Pesanan"], summary: "Ajukan pesanan barang milik orang lain", security: bearer,
                requestBody: json({ barang_id: 1, catatan: "Bisa ambil sore?" }),
                responses: respon([201, 400, 403, 404, 409])
            }
        },
        "/api/pesanan/{id}": {
            get: { tags: ["Pesanan"], summary: "Detail pesanan (hanya pembeli atau penjual)", security: bearer, parameters: [idPath], responses: respon([200, 403, 404]) },
            delete: {
                tags: ["Pesanan"], summary: "Hapus riwayat pesanan (pembeli, status Selesai atau Dibatalkan)", security: bearer,
                parameters: [idPath], responses: respon([200, 403, 404, 409])
            }
        },
        "/api/pesanan/{id}/status": {
            patch: {
                tags: ["Pesanan"], summary: "Ubah status pesanan",
                description:
                    "Penjual: Diajukan → Disetujui/Dibatalkan, Disetujui → Selesai/Dibatalkan. " +
                    "Pembeli: membatalkan pesanan Diajukan atau Disetujui. Selesai membuat barang Terjual.",
                security: bearer, parameters: [idPath],
                requestBody: json({ status: "Disetujui" }),
                responses: respon([200, 400, 403, 404, 409])
            }
        },

        // ===== Favorit =====
        "/api/favorit": {
            get: {
                tags: ["Favorit"], summary: "Daftar favorit saya", security: bearer,
                parameters: [query("search", "Cari judul barang atau catatan")],
                responses: respon([200, 401, 403])
            },
            post: {
                tags: ["Favorit"], summary: "Tambah barang ke favorit", security: bearer,
                requestBody: json({ barang_id: 1, catatan: "Buat belajar" }),
                responses: respon([201, 400, 403, 404, 409])
            }
        },
        "/api/favorit/{id}": {
            put: {
                tags: ["Favorit"], summary: "Ubah catatan favorit (maksimal 200 karakter)", security: bearer, parameters: [idPath],
                requestBody: json({ catatan: "Cek ukuran dulu" }),
                responses: respon([200, 400, 403, 404])
            },
            delete: { tags: ["Favorit"], summary: "Hapus dari favorit", security: bearer, parameters: [idPath], responses: respon([200, 403, 404]) }
        },

        // ===== Pengguna (Admin) =====
        "/api/users": {
            get: {
                tags: ["Pengguna"], summary: "Daftar dan cari akun", security: bearer,
                parameters: [query("search", "Cari nama atau email")],
                responses: respon([200, 401, 403])
            },
            post: {
                tags: ["Pengguna"], summary: "Tambah akun dengan peran", security: bearer,
                requestBody: json({ nama: "Dodi", email: "dodi@gmail.com", no_hp: "081211112222", password: "rahasia123", role: "CLIENT" }),
                responses: respon([201, 400, 403, 409])
            }
        },
        "/api/users/{id}": {
            get: { tags: ["Pengguna"], summary: "Detail akun", security: bearer, parameters: [idPath], responses: respon([200, 403, 404]) },
            put: {
                tags: ["Pengguna"], summary: "Ubah nama, peran, atau status aktif", security: bearer, parameters: [idPath],
                requestBody: json({ nama: "Dodi Saputra", role: "CLIENT", aktif: false }),
                responses: respon([200, 400, 403, 404, 409])
            },
            delete: {
                tags: ["Pengguna"], summary: "Hapus akun, ditolak bila masih ada pesanan aktif atau akun sendiri", security: bearer,
                parameters: [idPath], responses: respon([200, 403, 404, 409])
            }
        },

        // ===== Chatbot =====
        "/api/chatbot": {
            post: {
                tags: ["Chatbot"], summary: "Tanya Asisten OperKos",
                description:
                    "Jawaban dibuat AI dari data kategori dan barang Tersedia. Bila AI tidak dapat dihubungi, " +
                    "dikirim jawaban cadangan (sumber: cadangan). riwayat opsional, maksimal 6 pesan terakhir.",
                security: bearer,
                requestBody: json({ pesan: "Ada meja belajar murah?", riwayat: [] }),
                responses: respon([200, 400, 401])
            }
        },

        // ===== Profil =====
        "/api/profil": {
            get: { tags: ["Profil"], summary: "Lihat profil sendiri", security: bearer, responses: respon([200, 401]) },
            put: {
                tags: ["Profil"], summary: "Ubah nama dan nomor HP sendiri", security: bearer,
                requestBody: json({ nama: "Budi Santoso", no_hp: "081234567890" }),
                responses: respon([200, 400, 401])
            }
        }
    }
};

// TAMBAHAN 1: skema request dan response (docs/skema.js)
module.exports = pasangSkema(dokumen);
