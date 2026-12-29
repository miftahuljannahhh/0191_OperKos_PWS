const db = require("../models");
const { Op } = require("sequelize");

const Pesanan = db.Pesanan;
const Barang = db.Barang;
const User = db.User;

const STATUS = ["Diajukan", "Disetujui", "Selesai", "Dibatalkan"];
const STATUS_AKTIF = ["Diajukan", "Disetujui"];

// Relasi yang ikut diambil: barang beserta penjualnya, dan pembeli
const relasi = [
    {
        model: Barang,
        as: "barang",
        attributes: ["id", "judul", "harga", "status", "penjual_id"],
        include: [{ model: User, as: "penjual", attributes: ["id", "nama", "no_hp"] }]
    },
    { model: User, as: "pembeli", attributes: ["id", "nama", "no_hp"] }
];

// Bentuk data pesanan yang dikirim ke client.
// REQ-PSN-02: nomor HP pihak lawan hanya tampil pada status Disetujui atau Selesai.
const dataPesanan = (p) => {
    const tampilHp = ["Disetujui", "Selesai"].includes(p.status);
    return {
        id: p.id,
        barang_id: p.barang_id,
        judul: p.barang.judul,
        harga: Number(p.barang.harga),
        status_barang: p.barang.status,
        pembeli_id: p.pembeli_id,
        pembeli: p.pembeli.nama,
        penjual_id: p.barang.penjual_id,
        penjual: p.barang.penjual.nama,
        tanggal: p.tanggal,
        status: p.status,
        catatan: p.catatan,
        hp_pembeli: tampilHp ? p.pembeli.no_hp : null,
        hp_penjual: tampilHp ? p.barang.penjual.no_hp : null
    };
};

// POST /api/pesanan (REQ-PSN-01)
async function createPesanan(req, res) {
    try {
        const { barang_id } = req.body;
        const catatan = String(req.body.catatan || "").trim();

        const errors = {};
        if (!/^\d{1,9}$/.test(String(barang_id ?? ""))) errors.barang_id = "Barang wajib dipilih.";
        if (catatan.length > 300) errors.catatan = "Catatan maksimal 300 karakter.";
        if (Object.keys(errors).length > 0) {
            return res.status(400).json({ message: "Data tidak valid.", errors });
        }

        const barang = await Barang.findByPk(barang_id);
        if (!barang) {
            return res.status(404).json({ message: "Barang tidak ditemukan." });
        }
        if (barang.penjual_id === req.user.id) {
            return res.status(400).json({ message: "Tidak dapat memesan barang sendiri." });
        }
        if (barang.status !== "Tersedia") {
            return res.status(409).json({ message: "Barang sudah terjual." });
        }

        const sudahAda = await Pesanan.count({
            where: { barang_id: barang.id, pembeli_id: req.user.id, status: STATUS_AKTIF }
        });
        if (sudahAda > 0) {
            return res.status(409).json({ message: "Anda sudah memiliki pesanan aktif untuk barang ini." });
        }

        const baru = await Pesanan.create({
            barang_id: barang.id,
            pembeli_id: req.user.id,
            catatan: catatan || null
        });
        const pesanan = await Pesanan.findByPk(baru.id, { include: relasi });

        return res.status(201).json({ message: "Pesanan diajukan.", data: dataPesanan(pesanan) });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
}

// GET /api/pesanan?tipe=saya|masuk&search=&status=
// REQ-PSN-02: tipe=saya (sebagai pembeli, bawaan) atau tipe=masuk (sebagai penjual)
// REQ-PSN-05: cari nama barang dan saring status
async function getAllPesanan(req, res) {
    try {
        const masuk = req.query.tipe === "masuk";
        const search = String(req.query.search || "").trim();
        const status = req.query.status;

        const where = masuk ? { "$barang.penjual_id$": req.user.id } : { pembeli_id: req.user.id };
        if (search) where["$barang.judul$"] = { [Op.iLike]: `%${search}%` };
        if (status) {
            if (!STATUS.includes(status)) {
                return res.status(400).json({ message: "Status tidak valid." });
            }
            where.status = status;
        }

        const pesanan = await Pesanan.findAll({
            where,
            include: relasi,
            order: [["tanggal", "DESC"], ["id", "DESC"]]
        });

        return res.status(200).json({ message: "Berhasil.", data: pesanan.map(dataPesanan) });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
}

// GET /api/pesanan/:id: hanya pembeli dan penjual pesanan itu
async function getPesananById(req, res) {
    try {
        const pesanan = await Pesanan.findByPk(req.params.id, { include: relasi });
        if (!pesanan) {
            return res.status(404).json({ message: "Pesanan tidak ditemukan." });
        }
        if (![pesanan.pembeli_id, pesanan.barang.penjual_id].includes(req.user.id)) {
            return res.status(403).json({ message: "Anda tidak memiliki akses ke pesanan ini." });
        }
        return res.status(200).json({ message: "Berhasil.", data: dataPesanan(pesanan) });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
}

// PATCH /api/pesanan/:id/status (REQ-PSN-03, REQ-PSN-04)
async function updateStatusPesanan(req, res) {
    const { status } = req.body;
    if (!STATUS.includes(status) || status === "Diajukan") {
        return res.status(400).json({ message: "Status tidak valid." });
    }

    const t = await db.sequelize.transaction();
    try {
        const pesanan = await Pesanan.findByPk(req.params.id, {
            include: [{ model: Barang, as: "barang" }],
            transaction: t
        });
        if (!pesanan) {
            await t.rollback();
            return res.status(404).json({ message: "Pesanan tidak ditemukan." });
        }

        const penjual = pesanan.barang.penjual_id === req.user.id;
        const pembeli = pesanan.pembeli_id === req.user.id;
        if (!penjual && !pembeli) {
            await t.rollback();
            return res.status(403).json({ message: "Anda tidak memiliki akses ke pesanan ini." });
        }

        // Penjual: Diajukan -> Disetujui/Dibatalkan, Disetujui -> Selesai/Dibatalkan
        // Pembeli: membatalkan pesanan Diajukan atau Disetujui
        const boleh =
            (penjual && pesanan.status === "Diajukan" && ["Disetujui", "Dibatalkan"].includes(status)) ||
            (penjual && pesanan.status === "Disetujui" && ["Selesai", "Dibatalkan"].includes(status)) ||
            (pembeli && STATUS_AKTIF.includes(pesanan.status) && status === "Dibatalkan");
        if (!boleh) {
            await t.rollback();
            return res.status(409).json({ message: "Perubahan status tidak diizinkan." });
        }

        await pesanan.update({ status }, { transaction: t });
        // REQ-PSN-04: pesanan Selesai membuat barang Terjual dalam transaksi yang sama
        if (status === "Selesai") {
            await pesanan.barang.update({ status: "Terjual" }, { transaction: t });
            // TAMBAHAN 1: pesanan aktif lain untuk barang ini dibatalkan, supaya barang tidak terjual dua kali
            await Pesanan.update({ status: "Dibatalkan" }, {
                where: { barang_id: pesanan.barang_id, status: STATUS_AKTIF, id: { [Op.ne]: pesanan.id } },
                transaction: t
            });
        }
        await t.commit();

        return res.status(200).json({ message: `Status pesanan menjadi ${status}.` });
    } catch (error) {
        await t.rollback();
        return res.status(500).json({ message: error.message });
    }
}

// DELETE /api/pesanan/:id (REQ-PSN-06): hanya pembeli, status Selesai atau Dibatalkan
async function deletePesanan(req, res) {
    try {
        const pesanan = await Pesanan.findByPk(req.params.id);
        if (!pesanan) {
            return res.status(404).json({ message: "Pesanan tidak ditemukan." });
        }
        if (pesanan.pembeli_id !== req.user.id) {
            return res.status(403).json({ message: "Hanya pembeli yang dapat menghapus pesanan." });
        }
        if (!["Selesai", "Dibatalkan"].includes(pesanan.status)) {
            return res.status(409).json({
                message: "Hanya pesanan Selesai atau Dibatalkan yang dapat dihapus."
            });
        }

        await pesanan.destroy();
        return res.status(200).json({ message: "Pesanan dihapus." });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
}

module.exports = { createPesanan, getAllPesanan, getPesananById, updateStatusPesanan, deletePesanan };