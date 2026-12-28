const db = require("../models");
const { Op } = require("sequelize");
const { validasiBarang, adaError } = require("../utils/validasi");

const Barang = db.Barang;
const Kategori = db.Kategori;
const User = db.User;
const Pesanan = db.Pesanan;

// Relasi yang ikut diambil: nama kategori dan nama penjual
const relasi = [
    { model: Kategori, as: "kategori", attributes: ["id", "nama"] },
    { model: User, as: "penjual", attributes: ["id", "nama"] }
];

// Bentuk data barang yang dikirim ke client. Harga DECIMAL diubah menjadi angka.
const dataBarang = (barang) => ({
    id: barang.id,
    judul: barang.judul,
    harga: Number(barang.harga),
    kondisi: barang.kondisi,
    deskripsi: barang.deskripsi,
    status: barang.status,
    dibuat: barang.dibuat,
    kategori_id: barang.kategori_id,
    kategori: barang.kategori ? barang.kategori.nama : null,
    penjual_id: barang.penjual_id,
    penjual: barang.penjual ? barang.penjual.nama : null
});

// Isi barang dari body request yang sudah lolos validasi
const isiBarang = (body) => ({
    judul: body.judul.trim(),
    harga: Number(body.harga),
    kategori_id: Number(body.kategori_id),
    kondisi: body.kondisi,
    deskripsi: body.deskripsi.trim()
});

async function cekKategori(kategoriId) {
    return (await Kategori.findByPk(kategoriId)) !== null;
}

// GET /api/barang?search=&kategori_id=&tipe=saya
// REQ-BRG-03: katalog = barang Tersedia milik pengguna lain (terbaru dulu),
//             tipe=saya = semua barang milik sendiri (Barang Saya)
// REQ-BRG-05: cari pada judul dan deskripsi, dengan filter kategori
async function getAllBarang(req, res) {
    try {
        const search = String(req.query.search || "").trim();
        const kategoriId = req.query.kategori_id;
        const barangSaya = req.query.tipe === "saya";

        const where = barangSaya
            ? { penjual_id: req.user.id }
            : { status: "Tersedia", penjual_id: { [Op.ne]: req.user.id } };

        if (search) {
            where[Op.or] = [
                { judul: { [Op.iLike]: `%${search}%` } },
                { deskripsi: { [Op.iLike]: `%${search}%` } }
            ];
        }
        if (kategoriId) {
            if (!/^\d{1,9}$/.test(String(kategoriId))) {
                return res.status(400).json({ message: "kategori_id harus berupa angka." });
            }
            where.kategori_id = Number(kategoriId);
        }

        const barang = await Barang.findAll({
            where,
            include: relasi,
            order: [["dibuat", "DESC"], ["id", "DESC"]]
        });

        return res.status(200).json({ message: "Berhasil.", data: barang.map(dataBarang) });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
}

// GET /api/barang/:id (REQ-BRG-04)
async function getBarangById(req, res) {
    try {
        const barang = await Barang.findByPk(req.params.id, { include: relasi });
        if (!barang) {
            return res.status(404).json({ message: "Barang tidak ditemukan." });
        }
        return res.status(200).json({ message: "Berhasil.", data: dataBarang(barang) });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
}

// POST /api/barang (REQ-BRG-01): penjual = pengguna yang sedang login
async function createBarang(req, res) {
    try {
        const errors = validasiBarang(req.body);
        if (adaError(errors)) {
            return res.status(400).json({ message: "Data tidak valid.", errors });
        }
        if (!(await cekKategori(req.body.kategori_id))) {
            return res.status(400).json({
                message: "Data tidak valid.",
                errors: { kategori_id: "Kategori tidak ditemukan." }
            });
        }

        const baru = await Barang.create({ ...isiBarang(req.body), penjual_id: req.user.id });
        const barang = await Barang.findByPk(baru.id, { include: relasi });

        return res.status(201).json({ message: "Barang ditambahkan.", data: dataBarang(barang) });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
}

// PUT /api/barang/:id (REQ-BRG-06): hanya pemilik, barang Terjual tidak dapat diubah
async function updateBarang(req, res) {
    try {
        const barang = await Barang.findByPk(req.params.id);
        if (!barang) {
            return res.status(404).json({ message: "Barang tidak ditemukan." });
        }
        if (barang.penjual_id !== req.user.id) {
            return res.status(403).json({ message: "Anda hanya dapat mengubah barang milik sendiri." });
        }
        if (barang.status === "Terjual") {
            return res.status(409).json({ message: "Barang yang sudah terjual tidak dapat diubah." });
        }

        const errors = validasiBarang(req.body);
        if (adaError(errors)) {
            return res.status(400).json({ message: "Data tidak valid.", errors });
        }
        if (!(await cekKategori(req.body.kategori_id))) {
            return res.status(400).json({
                message: "Data tidak valid.",
                errors: { kategori_id: "Kategori tidak ditemukan." }
            });
        }

        await barang.update(isiBarang(req.body));
        const hasil = await Barang.findByPk(barang.id, { include: relasi });

        return res.status(200).json({ message: "Barang diperbarui.", data: dataBarang(hasil) });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
}

// DELETE /api/barang/:id (REQ-BRG-06): hanya pemilik,
// barang yang masih punya pesanan Diajukan atau Disetujui tidak dapat dihapus
async function deleteBarang(req, res) {
    try {
        const barang = await Barang.findByPk(req.params.id);
        if (!barang) {
            return res.status(404).json({ message: "Barang tidak ditemukan." });
        }
        if (barang.penjual_id !== req.user.id) {
            return res.status(403).json({ message: "Anda hanya dapat menghapus barang milik sendiri." });
        }

        const pesananAktif = await Pesanan.count({
            where: { barang_id: barang.id, status: ["Diajukan", "Disetujui"] }
        });
        if (pesananAktif > 0) {
            return res.status(409).json({
                message: "Barang masih memiliki pesanan Diajukan atau Disetujui."
            });
        }

        await barang.destroy();
        return res.status(200).json({ message: "Barang dihapus." });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
}

module.exports = { getAllBarang, getBarangById, createBarang, updateBarang, deleteBarang };