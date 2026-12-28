const db = require("../models");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const { Op } = require("sequelize");
const { validasiAkun, adaError } = require("../utils/validasi");

const User = db.User;
const RefreshToken = db.RefreshToken;

// Refresh token disimpan dalam bentuk hash, bukan teks asli
const hashToken = (token) => crypto.createHash("sha256").update(token).digest("hex");

// Access token berumur pendek, refresh token berumur panjang (SRS 4.4)
function buatToken(user) {
    const payload = { id: user.id, role: user.role };
    const accessToken = jwt.sign(payload, process.env.JWT_ACCESS_SECRET, {
        expiresIn: process.env.JWT_ACCESS_EXPIRES || "15m"
    });
    const refreshToken = jwt.sign(
        { ...payload, jti: crypto.randomUUID() },
        process.env.JWT_REFRESH_SECRET,
        { expiresIn: process.env.JWT_REFRESH_EXPIRES || "7d" }
    );
    return { accessToken, refreshToken };
}

async function simpanRefreshToken(userId, refreshToken) {
    const { exp } = jwt.decode(refreshToken);
    await RefreshToken.create({
        user_id: userId,
        token_hash: hashToken(refreshToken),
        kedaluwarsa: new Date(exp * 1000)
    });
}

// Data pengguna yang aman dikirim (tanpa password_hash)
const dataUser = (user) => ({
    id: user.id,
    nama: user.nama,
    email: user.email,
    no_hp: user.no_hp,
    role: user.role
});

// POST /api/auth/register (REQ-AUTH-01)
async function register(req, res) {
    try {
        const errors = validasiAkun(req.body);
        if (adaError(errors)) {
            return res.status(400).json({ message: "Data tidak valid.", errors });
        }

        const email = req.body.email.trim().toLowerCase();
        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) {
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
            role: "CLIENT" // pendaftaran selalu sebagai Client
        });

        return res.status(201).json({
            message: "Registrasi berhasil.",
            data: dataUser(user)
        });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
}

// POST /api/auth/login (REQ-AUTH-02)
async function login(req, res) {
    try {
        const { email, password } = req.body;
        if (!email || !password || typeof password !== "string") {
            return res.status(400).json({ message: "Email dan password wajib diisi." });
        }

        const user = await User.findOne({ where: { email: String(email).trim().toLowerCase() } });
        if (!user || !(await bcrypt.compare(password, user.password_hash))) {
            return res.status(401).json({ message: "Email atau password salah." });
        }
        if (!user.aktif) {
            return res.status(403).json({ message: "Akun dinonaktifkan." });
        }

        const token = buatToken(user);
        await simpanRefreshToken(user.id, token.refreshToken);

        return res.status(200).json({
            message: "Login berhasil.",
            data: { ...token, user: dataUser(user) }
        });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
}

// POST /api/auth/refresh (REQ-AUTH-04): tukar refresh token dengan pasangan token baru
async function refresh(req, res) {
    try {
        const { refreshToken } = req.body;
        if (!refreshToken) {
            return res.status(400).json({ message: "refreshToken wajib diisi." });
        }

        let payload;
        try {
            payload = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
        } catch (error) {
            return res.status(401).json({ message: "Refresh token tidak valid." });
        }

        // Token harus tersimpan, belum dicabut, dan belum kedaluwarsa
        const tersimpan = await RefreshToken.findOne({
            where: {
                token_hash: hashToken(refreshToken),
                dicabut: false,
                kedaluwarsa: { [Op.gt]: new Date() }
            }
        });
        if (!tersimpan) {
            return res.status(401).json({ message: "Refresh token sudah tidak berlaku." });
        }

        const user = await User.findByPk(payload.id);
        if (!user || !user.aktif) {
            return res.status(401).json({ message: "Akun tidak aktif." });
        }

        // Token lama dicabut, lalu diganti pasangan token baru
        await tersimpan.update({ dicabut: true });
        const token = buatToken(user);
        await simpanRefreshToken(user.id, token.refreshToken);

        return res.status(200).json({
            message: "Token berhasil diperbarui.",
            data: token
        });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
}

// POST /api/auth/logout (REQ-AUTH-06): refresh token dicabut di server
async function logout(req, res) {
    try {
        const { refreshToken } = req.body;
        if (refreshToken) {
            await RefreshToken.update(
                { dicabut: true },
                { where: { token_hash: hashToken(refreshToken) } }
            );
        }
        return res.status(200).json({ message: "Logout berhasil." });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
}

// GET /api/auth/me: data pengguna yang sedang login
async function me(req, res) {
    try {
        const user = await User.findByPk(req.user.id);
        if (!user) {
            return res.status(404).json({ message: "Pengguna tidak ditemukan." });
        }
        return res.status(200).json({ message: "Berhasil.", data: dataUser(user) });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
}

module.exports = { register, login, refresh, logout, me };
