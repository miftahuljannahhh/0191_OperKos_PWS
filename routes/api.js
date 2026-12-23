const express = require("express");
const router = express.Router();

const authController = require("../controller/authController");
const authMiddleware = require("../middleware/authMiddleware");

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

module.exports = router;
