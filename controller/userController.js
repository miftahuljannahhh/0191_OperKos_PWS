const db = require("../models");
const bcrypt = require("bcrypt");
const { Op } = require("sequelize");
const { validasiAkun, adaError } = require("../utils/validasi");

const User = db.User;
const Barang = db.Barang;
const Pesanan = db.Pesanan;
const RefreshToken = db.RefreshToken;

const ROLE = ["ADMIN", "CLIENT"];
const KOLOM = ["id", "nama", "email", "no_hp", "role", "aktif"];

// Data pengguna yang aman dikirim (tanpa password_hash)
const dataUser = (u) => ({
    id: u.id,
    nama: u.nama,
    email: u.email,
    no_hp: u.no_hp,
    role: u.role,
    aktif: u.aktif
});

// Akun yang dinonaktifkan atau diubah perannya harus login ulang
async function cabutToken(userId) {
    await RefreshToken.update({ dicabut: true }, { where: { user_id: userId, dicabut: false } });
}

// GET /api/users?search= (REQ-USR-01, REQ-USR-06): Admin melihat dan mencari akun
async function getAllUsers(req, res) {
    try {
        const search = String(req.query.search || "").trim();
        const where = search
            ? { [Op.or]: [{ nama: { [Op.iLike]: `%${search}%` } }, { email: { [Op.iLike]: `%${search}%` } }] }
            : {};
        const users = await User.findAll({ where, attributes: KOLOM, order: [["id", "ASC"]] });
        return res.status(200).json({ message: "Berhasil.", data: users.map(dataUser) });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
}

// GET /api/users/:id
async function getUserById(req, res) {
    try {
        const user = await User.findByPk(req.params.id, { attributes: KOLOM });
        if (!user) {
            return res.status(404).json({ message: "Pengguna tidak ditemukan." });
        }
        return res.status(200).json({ message: "Berhasil.", data: dataUser(user) });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
}

// POST /api/users (REQ-USR-02, validasi sama seperti REQ-AUTH-01): Admin menambah akun dengan peran tertentu
async function createUser(req, res) {
    try {
        const errors = validasiAkun(req.body);
        const role = req.body.role || "CLIENT";
        if (!ROLE.includes(role)) errors.role = "Peran harus ADMIN atau CLIENT.";
        if (adaError(errors)) {
            return res.status(400).json({ message: "Data tidak valid.", errors });
        }

        const email = req.body.email.trim().toLowerCase();
        const ada = await User.count({ where: { email } });
        if (ada > 0) {
            return res.status(409).json({
                message: "Email sudah terdaftar.",
                errors: { email: "Email sudah terdaftar." }
            });
        }

        const user = await User.create({
            nama: req.body.nama.trim(),
            email,
            no_hp: req.body.no_hp,
            password_hash: await bcrypt.hash(req.body.password, 10),
            role
        });
        return res.status(201).json({ message: "Akun berhasil ditambahkan.", data: dataUser(user) });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
}

// PUT /api/users/:id (REQ-USR-03): ubah nama, peran, dan status aktif
async function updateUser(req, res) {
    try {
        const id = Number(req.params.id);
        const { nama, role, aktif } = req.body;

        const errors = {};
        if (nama !== undefined && (!String(nama).trim() || String(nama).trim().length > 100)) {
            errors.nama = "Nama wajib diisi, maksimal 100 karakter.";
        }
        if (role !== undefined && !ROLE.includes(role)) errors.role = "Peran harus ADMIN atau CLIENT.";
        if (aktif !== undefined && typeof aktif !== "boolean") errors.aktif = "Status aktif harus true atau false.";
        if (adaError(errors)) {
            return res.status(400).json({ message: "Data tidak valid.", errors });
        }

        // Admin tidak boleh mengunci dirinya sendiri
        if (id === req.user.id && (aktif === false || (role !== undefined && role !== "ADMIN"))) {
            return res.status(409).json({
                message: "Admin tidak dapat menonaktifkan atau menurunkan peran akunnya sendiri."
            });
        }

        const user = await User.findByPk(id);
        if (!user) {
            return res.status(404).json({ message: "Pengguna tidak ditemukan." });
        }

        const roleLama = user.role;
        await user.update({
            nama: nama !== undefined ? String(nama).trim() : user.nama,
            role: role ?? user.role,
            aktif: aktif ?? user.aktif
        });

        if (aktif === false || (role !== undefined && role !== roleLama)) {
            await cabutToken(id);
        }

        return res.status(200).json({ message: "Akun berhasil diperbarui.", data: dataUser(user) });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
}

// DELETE /api/users/:id (REQ-USR-04): barang, favorit, pesanan, dan token ikut terhapus (CASCADE).
// Ditolak bila akun masih terlibat pesanan aktif atau akun milik Admin sendiri.
async function deleteUser(req, res) {
    try {
        const id = Number(req.params.id);
        if (id === req.user.id) {
            return res.status(409).json({ message: "Admin tidak dapat menghapus akunnya sendiri." });
        }

        const user = await User.findByPk(id);
        if (!user) {
            return res.status(404).json({ message: "Pengguna tidak ditemukan." });
        }

        const pesananAktif = await Pesanan.count({
            where: {
                status: { [Op.in]: ["Diajukan", "Disetujui"] },
                [Op.or]: [{ pembeli_id: id }, { "$barang.penjual_id$": id }]
            },
            include: [{ model: Barang, as: "barang", attributes: [] }]
        });
        if (pesananAktif > 0) {
            return res.status(409).json({ message: "Akun masih terlibat pesanan aktif." });
        }

        await user.destroy();
        return res.status(200).json({ message: "Akun berhasil dihapus." });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
}

// GET /api/profil: profil pengguna yang login (password tidak pernah dikirim, REQ-USR-05)
async function getProfil(req, res) {
    try {
        const user = await User.findByPk(req.user.id, { attributes: KOLOM });
        if (!user) {
            return res.status(404).json({ message: "Pengguna tidak ditemukan." });
        }
        return res.status(200).json({ message: "Berhasil.", data: dataUser(user) });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
}

// PUT /api/profil (REQ-USR-05): ubah nama dan nomor HP sendiri (email dan peran tetap)
async function updateProfil(req, res) {
    try {
        const errors = validasiAkun({ ...req.body, email: "x@x.x" }, { cekPassword: false });
        delete errors.email;
        if (adaError(errors)) {
            return res.status(400).json({ message: "Data tidak valid.", errors });
        }

        const user = await User.findByPk(req.user.id);
        if (!user) {
            return res.status(404).json({ message: "Pengguna tidak ditemukan." });
        }

        await user.update({ nama: req.body.nama.trim(), no_hp: req.body.no_hp });
        return res.status(200).json({ message: "Profil berhasil diperbarui.", data: dataUser(user) });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
}

module.exports = { getAllUsers, getUserById, createUser, updateUser, deleteUser, getProfil, updateProfil };