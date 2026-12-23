// Validasi input sesuai kebutuhan fungsional SRS OperKos v1.1
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const KONDISI = ["Seperti Baru", "Bagus", "Layak Pakai"];

// REQ-AUTH-01: nama, email, nomor HP 10-15 digit, password minimal 8 karakter, konfirmasi sama
function validasiAkun(data, { cekPassword = true } = {}) {
    const errors = {};
    const nama = String(data.nama || "").trim();
    const email = String(data.email || "").trim();

    if (!nama) errors.nama = "Nama wajib diisi.";
    else if (nama.length > 100) errors.nama = "Nama maksimal 100 karakter.";

    if (!EMAIL.test(email)) errors.email = "Email tidak valid.";
    else if (email.length > 120) errors.email = "Email maksimal 120 karakter.";

    if (!/^\d{10,15}$/.test(String(data.no_hp || ""))) {
        errors.no_hp = "Nomor HP harus berupa angka 10-15 digit.";
    }

    if (cekPassword) {
        if (!data.password || String(data.password).length < 8) {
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
    const nama = String(data.nama || "").trim();
    if (nama.length < 3 || nama.length > 50) errors.nama = "Nama kategori 3-50 karakter.";
    return errors;
}

// REQ-BRG-01: judul 3-100, harga minimal 0, kategori wajib, kondisi pilihan, deskripsi maksimal 1000
function validasiBarang(data) {
    const errors = {};
    const judul = String(data.judul || "").trim();
    const deskripsi = String(data.deskripsi || "").trim();
    const harga = Number(data.harga);

    if (judul.length < 3 || judul.length > 100) errors.judul = "Judul 3-100 karakter.";

    if (data.harga === undefined || data.harga === "" || Number.isNaN(harga) || harga < 0) {
        errors.harga = "Harga harus angka dan minimal 0.";
    } else if (harga > 9999999999.99) {
        errors.harga = "Harga terlalu besar.";
    }

    if (!data.kategori_id) errors.kategori_id = "Kategori wajib dipilih.";
    if (!KONDISI.includes(data.kondisi)) errors.kondisi = "Kondisi: Seperti Baru, Bagus, atau Layak Pakai.";

    if (!deskripsi) errors.deskripsi = "Deskripsi wajib diisi.";
    else if (deskripsi.length > 1000) errors.deskripsi = "Deskripsi maksimal 1000 karakter.";

    return errors;
}

const adaError = (errors) => Object.keys(errors).length > 0;

module.exports = { validasiAkun, validasiKategori, validasiBarang, adaError, KONDISI };
