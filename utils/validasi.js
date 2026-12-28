// Validasi input sesuai kebutuhan fungsional SRS OperKos v1.1
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// TAMBAHAN 1: input yang bukan teks (misalnya angka) dianggap kosong
const teks = (nilai) => (typeof nilai === "string" ? nilai.trim() : "");
const KONDISI = ["Seperti Baru", "Bagus", "Layak Pakai"];

// REQ-AUTH-01: nama, email, nomor HP 10-15 digit, password minimal 8 karakter, konfirmasi sama
function validasiAkun(data, { cekPassword = true } = {}) {
    const errors = {};
    const nama = teks(data.nama);
    const email = teks(data.email);

    if (!nama) errors.nama = "Nama wajib diisi.";
    else if (nama.length > 100) errors.nama = "Nama maksimal 100 karakter.";

    if (!EMAIL.test(email)) errors.email = "Email tidak valid.";
    else if (email.length > 120) errors.email = "Email maksimal 120 karakter.";

    if (!/^\d{10,15}$/.test(String(data.no_hp || ""))) {
        errors.no_hp = "Nomor HP harus berupa angka 10-15 digit.";
    }

    if (cekPassword) {
        if (typeof data.password !== "string" || data.password.length < 8) {
            errors.password = "Password minimal 8 karakter.";
        } else if (data.konfirmasi_password !== undefined && data.konfirmasi_password !== data.password) {
            errors.konfirmasi_password = "Konfirmasi password tidak sama.";
        }
    }

    return errors;
}

// REQ-KAT-01: nama kategori 3-50 karakter
function validasiKategori(data) {
    const errors = {};
    const nama = teks(data.nama);
    if (nama.length < 3 || nama.length > 50) errors.nama = "Nama kategori 3-50 karakter.";
    return errors;
}

// REQ-BRG-01: judul 3-100, harga minimal 0, kategori wajib, kondisi pilihan, deskripsi maksimal 1000
function validasiBarang(data) {
    const errors = {};
    const judul = teks(data.judul);
    const deskripsi = teks(data.deskripsi);
    const harga = Number(data.harga);

    if (judul.length < 3 || judul.length > 100) errors.judul = "Judul 3-100 karakter.";

    if (data.harga === undefined || data.harga === null || data.harga === "" || Number.isNaN(harga) || harga < 0) {
        errors.harga = "Harga harus angka dan minimal 0.";
    } else if (harga > 9999999999.99) {
        errors.harga = "Harga terlalu besar.";
    }

    if (!/^\d{1,9}$/.test(String(data.kategori_id ?? ""))) errors.kategori_id = "Kategori wajib dipilih.";
    if (!KONDISI.includes(data.kondisi)) errors.kondisi = "Kondisi: Seperti Baru, Bagus, atau Layak Pakai.";

    if (!deskripsi) errors.deskripsi = "Deskripsi wajib diisi.";
    else if (deskripsi.length > 1000) errors.deskripsi = "Deskripsi maksimal 1000 karakter.";

    return errors;
}

const adaError = (errors) => Object.keys(errors).length > 0;

module.exports = { validasiAkun, validasiKategori, validasiBarang, adaError, KONDISI };
