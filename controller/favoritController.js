const db = require("../models");
const { Op } = require("sequelize");

const Favorit = db.Favorit;
const Barang = db.Barang;

// Bentuk data favorit: foto tidak dipakai di PWS, harga dikirim sebagai angka
const dataFavorit = (f) => ({
    id: f.id,
    barang_id: f.barang_id,
    catatan: f.catatan,
    judul: f.barang.judul,
    harga: Number(f.barang.harga),
    status: f.barang.status
});

const relasiBarang = { model: Barang, as: "barang", attributes: ["id", "judul", "harga", "status"] };

// Catatan opsional, maksimal 200 karakter (REQ-FAV-03)
function cekCatatan(catatan) {
    return catatan.length > 200 ? "Catatan maksimal 200 karakter." : null;
}

// GET /api/favorit?search= (REQ-FAV-02, REQ-FAV-04): hanya milik pengguna yang login
async function getAllFavorit(req, res) {
    try {
        const search = String(req.query.search || "").trim();
        const where = { user_id: req.user.id };
        if (search) {
            where[Op.or] = [
                { "$barang.judul$": { [Op.iLike]: `%${search}%` } },
                { catatan: { [Op.iLike]: `%${search}%` } }
            ];
        }

        const favorit = await Favorit.findAll({
            where,
            include: [relasiBarang],
            order: [["id", "DESC"]]
        });

        return res.status(200).json({ message: "Berhasil.", data: favorit.map(dataFavorit) });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
}

// POST /api/favorit (REQ-FAV-01): barang milik pengguna lain, satu entri per pengguna dan barang
async function createFavorit(req, res) {
    try {
        const { barang_id } = req.body;
        const catatan = String(req.body.catatan || "").trim();

        const errors = {};
        if (!/^\d{1,9}$/.test(String(barang_id ?? ""))) errors.barang_id = "Barang wajib dipilih.";
        const errorCatatan = cekCatatan(catatan);
        if (errorCatatan) errors.catatan = errorCatatan;
        if (Object.keys(errors).length > 0) {
            return res.status(400).json({ message: "Data tidak valid.", errors });
        }

        const barang = await Barang.findByPk(barang_id);
        if (!barang) {
            return res.status(404).json({ message: "Barang tidak ditemukan." });
        }
        if (barang.penjual_id === req.user.id) {
            return res.status(400).json({ message: "Tidak dapat memfavoritkan barang sendiri." });
        }

        const sudahAda = await Favorit.count({ where: { user_id: req.user.id, barang_id: barang.id } });
        if (sudahAda > 0) {
            return res.status(409).json({ message: "Barang sudah ada di favorit." });
        }

        const baru = await Favorit.create({
            user_id: req.user.id,
            barang_id: barang.id,
            catatan: catatan || null
        });
        const favorit = await Favorit.findByPk(baru.id, { include: [relasiBarang] });

        return res.status(201).json({ message: "Ditambahkan ke favorit.", data: dataFavorit(favorit) });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
}

// PUT /api/favorit/:id (REQ-FAV-03): ubah catatan, hanya pemilik favorit
async function updateFavorit(req, res) {
    try {
        const catatan = String(req.body.catatan || "").trim();
        const errorCatatan = cekCatatan(catatan);
        if (errorCatatan) {
            return res.status(400).json({ message: "Data tidak valid.", errors: { catatan: errorCatatan } });
        }

        // REQ-FAV-05: favorit milik orang lain dianggap tidak ada
        const favorit = await Favorit.findOne({
            where: { id: req.params.id, user_id: req.user.id },
            include: [relasiBarang]
        });
        if (!favorit) {
            return res.status(404).json({ message: "Favorit tidak ditemukan." });
        }

        await favorit.update({ catatan: catatan || null });
        return res.status(200).json({ message: "Catatan diperbarui.", data: dataFavorit(favorit) });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
}

// DELETE /api/favorit/:id (REQ-FAV-05): hanya pemilik favorit
async function deleteFavorit(req, res) {
    try {
        const jumlah = await Favorit.destroy({ where: { id: req.params.id, user_id: req.user.id } });
        if (jumlah === 0) {
            return res.status(404).json({ message: "Favorit tidak ditemukan." });
        }
        return res.status(200).json({ message: "Dihapus dari favorit." });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
}

module.exports = { getAllFavorit, createFavorit, updateFavorit, deleteFavorit };