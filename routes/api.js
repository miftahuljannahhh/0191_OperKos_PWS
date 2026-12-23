const express = require("express");
const router = express.Router();

const authController = require("../controller/authController");
// TAMBAHAN 1: controller kategori
const kategoriController = require("../controller/kategoriController");
const authMiddleware = require("../middleware/authMiddleware");
// TAMBAHAN 2: pembatas akses per peran
const roleMiddleware = require("../middleware/roleMiddleware");

// ID pada alamat harus berupa angka, misalnya /kategori/abc dibalas 404
router.param("id", (req, res, next, id) => {
    if (!/^\d+$/.test(id)) {
        return res.status(404).json({ message: "Data tidak ditemukan." });
    }
    next();
});

// ===== Autentikasi (SRS 3.1) =====
router.post("/auth/register", authController.register);
router.post("/auth/login", authController.login);
router.post("/auth/refresh", authController.refresh);
router.post("/auth/logout", authController.logout);
router.get("/auth/me", authMiddleware, authController.me);

// TAMBAHAN 3: Kategori (SRS 3.4), baca = semua peran, ubah = Admin
router.get("/kategori", authMiddleware, kategoriController.getAllKategori);
router.post("/kategori", authMiddleware, roleMiddleware("ADMIN"), kategoriController.createKategori);
router.put("/kategori/:id", authMiddleware, roleMiddleware("ADMIN"), kategoriController.updateKategori);
router.delete("/kategori/:id", authMiddleware, roleMiddleware("ADMIN"), kategoriController.deleteKategori);

module.exports = router;
