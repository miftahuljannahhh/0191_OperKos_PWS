const db = require("../models");
const { Op, fn, col, where } = require("sequelize");
const { validasiKategori, adaError } = require("../utils/validasi");

const Kategori = db.Kategori;
const Barang = db.Barang;

// Cek nama kategori kembar tanpa membedakan huruf besar/kecil
async function namaSudahAda(nama, kecualiId = null) {
    const kondisi = [where(fn("lower", col("nama")), nama.toLowerCase())];
    if (kecualiId) kondisi.push({ id: { [Op.ne]: kecualiId } });
    return (await Kategori.count({ where: { [Op.and]: kondisi } })) > 0;
}

// GET /api/kategori?search= (REQ-KAT-02, REQ-KAT-03): semua peran boleh membaca
async function getAllKategori(req, res) {
    try {
        const search = String(req.query.search || "").trim();
        const kategori = await Kategori.findAll({
            where: search ? { nama: { [Op.iLike]: `%${search}%` } } : {},
            order: [["nama", "ASC"]]
        });
        return res.status(200).json({ message: "Berhasil.", data: kategori });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
}

// POST /api/kategori (REQ-KAT-01): khusus Admin
async function createKategori(req, res) {
    try {
        const errors = validasiKategori(req.body);
        if (adaError(errors)) {
            return res.status(400).json({ message: "Data tidak valid.", errors });
        }

        const nama = req.body.nama.trim();
        if (await namaSudahAda(nama)) {
            return res.status(409).json({
                message: "Kategori sudah ada.",
                errors: { nama: "Kategori sudah ada." }
            });
        }

        const kategori = await Kategori.create({ nama });
        return res.status(201).json({ message: "Kategori ditambahkan.", data: kategori });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
}

// PUT /api/kategori/:id (REQ-KAT-04): khusus Admin
async function updateKategori(req, res) {
    try {
        const kategori = await Kategori.findByPk(req.params.id);
        if (!kategori) {
            return res.status(404).json({ message: "Kategori tidak ditemukan." });
        }

        const errors = validasiKategori(req.body);
        if (adaError(errors)) {
            return res.status(400).json({ message: "Data tidak valid.", errors });
        }

        const nama = req.body.nama.trim();
        if (await namaSudahAda(nama, kategori.id)) {
            return res.status(409).json({
                message: "Kategori sudah ada.",
                errors: { nama: "Kategori sudah ada." }
            });
        }

        await kategori.update({ nama });
        return res.status(200).json({ message: "Kategori diperbarui.", data: kategori });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
}

// DELETE /api/kategori/:id (REQ-KAT-04): kategori yang masih dipakai barang ditolak
async function deleteKategori(req, res) {
    try {
        const kategori = await Kategori.findByPk(req.params.id);
        if (!kategori) {
            return res.status(404).json({ message: "Kategori tidak ditemukan." });
        }

        const dipakai = await Barang.count({ where: { kategori_id: kategori.id } });
        if (dipakai > 0) {
            return res.status(409).json({ message: "Kategori masih dipakai barang." });
        }

        await kategori.destroy();
        return res.status(200).json({ message: "Kategori dihapus." });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
}

module.exports = { getAllKategori, createKategori, updateKategori, deleteKategori };
