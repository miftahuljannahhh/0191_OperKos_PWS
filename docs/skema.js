// Skema request dan response untuk Swagger, dipasang ke setiap endpoint di openapi.js
const teks = (example, lain = {}) => ({ type: "string", example, ...lain });
const angka = (example, lain = {}) => ({ type: "integer", example, ...lain });
const pilihan = (...isi) => ({ type: "string", enum: isi, example: isi[0] });
const ref = (nama) => ({ $ref: `#/components/schemas/${nama}` });
const daftar = (nama) => ({ type: "array", items: ref(nama) });

// Objek dengan kolom wajib. Kolom yang tidak wajib disebut di parameter kedua.
const objek = (properties, opsional = []) => {
    const required = Object.keys(properties).filter((k) => !opsional.includes(k));
    return { type: "object", ...(required.length ? { required } : {}), properties };
};
// Bentuk respons sukses: { message, data }
const balasan = (message, data) => objek({ message: teks(message), ...(data ? { data } : {}) });

const email = teks("budi@gmail.com", { format: "email", maxLength: 120 });
const noHp = teks("081234567890", { pattern: "^[0-9]{10,15}$" });
const password = teks("rahasia123", { format: "password", minLength: 8 });
const nama = teks("Budi", { maxLength: 100 });
const role = pilihan("CLIENT", "ADMIN");
const kondisi = pilihan("Seperti Baru", "Bagus", "Layak Pakai");
const statusBarang = pilihan("Tersedia", "Terjual");
const waktu = teks("2026-12-29T03:00:00.000Z", { format: "date-time" });
const bolehKosong = (skema) => ({ ...skema, nullable: true });

const pengguna = { id: angka(1), nama, email, no_hp: bolehKosong(teks("081234567890")), role };
const token = { accessToken: teks("eyJhbGciOi..."), refreshToken: teks("eyJhbGciOi...") };
const isiBarang = {
    judul: teks("Meja Lipat", { minLength: 3, maxLength: 100 }),
    harga: { type: "number", minimum: 0, example: 45000 },
    kategori_id: angka(1),
    kondisi,
    deskripsi: teks("Meja kayu, masih kokoh", { maxLength: 1000 })
};

const schemas = {
    // ===== Data =====
    Pengguna: objek(pengguna),
    Akun: objek({ ...pengguna, aktif: { type: "boolean", example: true } }),
    Token: objek(token),
    Kategori: objek({ id: angka(1), nama: teks("Perabot") }),
    Barang: objek({
        id: angka(1), ...isiBarang, status: statusBarang, dibuat: waktu,
        kategori: bolehKosong(teks("Perabot")), penjual_id: angka(2), penjual: bolehKosong(teks("Budi"))
    }),
    Pesanan: objek({
        id: angka(1), barang_id: angka(1), judul: teks("Meja Lipat"), harga: { type: "number", example: 45000 },
        status_barang: statusBarang, pembeli_id: angka(3), pembeli: teks("Sari"),
        penjual_id: angka(2), penjual: teks("Budi"), tanggal: waktu,
        status: pilihan("Diajukan", "Disetujui", "Selesai", "Dibatalkan"),
        catatan: bolehKosong(teks("Bisa ambil sore?")),
        hp_pembeli: bolehKosong(teks("081211112222", { description: "Terisi saat status Disetujui atau Selesai" })),
        hp_penjual: bolehKosong(teks("081234567890", { description: "Terisi saat status Disetujui atau Selesai" }))
    }),
    Favorit: objek({
        id: angka(1), barang_id: angka(1), catatan: bolehKosong(teks("Buat belajar")),
        judul: teks("Meja Lipat"), harga: { type: "number", example: 45000 }, status: statusBarang
    }),

    // ===== Request =====
    RegisterRequest: objek({ nama, email, no_hp: noHp, password, konfirmasi_password: password }),
    LoginRequest: objek({ email, password }),
    RefreshTokenRequest: objek({ refreshToken: teks("eyJhbGciOi...") }),
    KategoriRequest: objek({ nama: teks("Alat Tulis", { minLength: 3, maxLength: 50 }) }),
    BarangRequest: objek(isiBarang),
    PesananRequest: objek({ barang_id: angka(1), catatan: teks("Bisa ambil sore?", { maxLength: 300 }) }, ["catatan"]),
    StatusPesananRequest: objek({ status: pilihan("Disetujui", "Selesai", "Dibatalkan") }),
    FavoritRequest: objek({ barang_id: angka(1), catatan: teks("Buat belajar", { maxLength: 200 }) }, ["catatan"]),
    CatatanFavoritRequest: objek({ catatan: teks("Cek ukuran dulu", { maxLength: 200 }) }, ["catatan"]),
    TambahAkunRequest: objek({ nama, email, no_hp: noHp, password, role }, ["role"]),
    UbahAkunRequest: objek({ nama, role, aktif: { type: "boolean", example: true } }, ["nama", "role", "aktif"]),
    ProfilRequest: objek({ nama, no_hp: noHp }),
    ChatbotRequest: objek({
        pesan: teks("Ada meja belajar murah?", { maxLength: 500 }),
        riwayat: { type: "array", items: objek({ role: pilihan("user", "assistant"), content: teks("Halo") }) }
    }, ["riwayat"]),

    // ===== Response =====
    PesanResponse: balasan("Berhasil."),
    ErrorResponse: objek({
        message: teks("Data tidak valid."),
        errors: { type: "object", description: "Pesan kesalahan per kolom", additionalProperties: { type: "string" } }
    }, ["errors"]),
    PenggunaResponse: balasan("Berhasil.", ref("Pengguna")),
    LoginResponse: balasan("Login berhasil.", objek({ ...token, user: ref("Pengguna") })),
    TokenResponse: balasan("Token berhasil diperbarui.", ref("Token")),
    AkunResponse: balasan("Berhasil.", ref("Akun")),
    DaftarAkunResponse: balasan("Berhasil.", daftar("Akun")),
    KategoriResponse: balasan("Berhasil.", ref("Kategori")),
    DaftarKategoriResponse: balasan("Berhasil.", daftar("Kategori")),
    BarangResponse: balasan("Berhasil.", ref("Barang")),
    DaftarBarangResponse: balasan("Berhasil.", daftar("Barang")),
    PesananResponse: balasan("Berhasil.", ref("Pesanan")),
    DaftarPesananResponse: balasan("Berhasil.", daftar("Pesanan")),
    FavoritResponse: balasan("Berhasil.", ref("Favorit")),
    DaftarFavoritResponse: balasan("Berhasil.", daftar("Favorit")),
    ChatbotResponse: balasan("Berhasil.", objek({ jawaban: teks("Ada Meja Lipat Rp45.000."), sumber: pilihan("ai", "cadangan") }))
};

// Pasangan endpoint: [skema request (null bila tanpa body), skema response sukses]
const OPERASI = {
    "post /api/auth/register": ["RegisterRequest", "PenggunaResponse"],
    "post /api/auth/login": ["LoginRequest", "LoginResponse"],
    "post /api/auth/refresh": ["RefreshTokenRequest", "TokenResponse"],
    "post /api/auth/logout": ["RefreshTokenRequest", "PesanResponse"],
    "get /api/auth/me": [null, "PenggunaResponse"],
    "get /api/kategori": [null, "DaftarKategoriResponse"],
    "post /api/kategori": ["KategoriRequest", "KategoriResponse"],
    "put /api/kategori/{id}": ["KategoriRequest", "KategoriResponse"],
    "delete /api/kategori/{id}": [null, "PesanResponse"],
    "get /api/barang": [null, "DaftarBarangResponse"],
    "post /api/barang": ["BarangRequest", "BarangResponse"],
    "get /api/barang/{id}": [null, "BarangResponse"],
    "put /api/barang/{id}": ["BarangRequest", "BarangResponse"],
    "delete /api/barang/{id}": [null, "PesanResponse"],
    "get /api/pesanan": [null, "DaftarPesananResponse"],
    "post /api/pesanan": ["PesananRequest", "PesananResponse"],
    "get /api/pesanan/{id}": [null, "PesananResponse"],
    "delete /api/pesanan/{id}": [null, "PesanResponse"],
    "patch /api/pesanan/{id}/status": ["StatusPesananRequest", "PesanResponse"],
    "get /api/favorit": [null, "DaftarFavoritResponse"],
    "post /api/favorit": ["FavoritRequest", "FavoritResponse"],
    "put /api/favorit/{id}": ["CatatanFavoritRequest", "FavoritResponse"],
    "delete /api/favorit/{id}": [null, "PesanResponse"],
    "get /api/users": [null, "DaftarAkunResponse"],
    "post /api/users": ["TambahAkunRequest", "AkunResponse"],
    "get /api/users/{id}": [null, "AkunResponse"],
    "put /api/users/{id}": ["UbahAkunRequest", "AkunResponse"],
    "delete /api/users/{id}": [null, "PesanResponse"],
    "post /api/chatbot": ["ChatbotRequest", "ChatbotResponse"],
    "get /api/profil": [null, "AkunResponse"],
    "put /api/profil": ["ProfilRequest", "AkunResponse"]
};

// Contoh pesan untuk setiap kode kesalahan
const CONTOH_ERROR = {
    400: "Data tidak valid.",
    401: "Token tidak valid atau telah kedaluwarsa.",
    403: "Anda tidak memiliki akses ke fitur ini.",
    404: "Data tidak ditemukan.",
    409: "Permintaan bertentangan dengan data yang ada.",
    500: "Terjadi kesalahan pada server."
};

const isiJson = (skema, message) => ({
    "application/json": { schema: ref(skema), ...(message ? { example: { message } } : {}) }
});

function pasangSkema(dokumen) {
    dokumen.components.schemas = schemas;

    for (const [kunci, [request, sukses]] of Object.entries(OPERASI)) {
        const [metode, alamat] = kunci.split(" ");
        const operasi = dokumen.paths[alamat][metode];

        if (request) operasi.requestBody.content["application/json"].schema = ref(request);

        // Endpoint bertoken selalu bisa membalas 401, dan semua endpoint bisa membalas 500
        if (operasi.security) operasi.responses[401] ??= { description: "Belum login / token tidak valid" };
        operasi.responses[500] = { description: "Kesalahan server" };

        for (const [kode, respons] of Object.entries(operasi.responses)) {
            respons.content = kode < 300 ? isiJson(sukses) : isiJson("ErrorResponse", CONTOH_ERROR[kode]);
        }
    }

    return dokumen;
}

module.exports = pasangSkema;
