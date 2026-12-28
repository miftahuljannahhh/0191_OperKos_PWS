const express = require("express");
const router = express.Router();

const authController = require("../controller/authController");
// TAMBAHAN 1: controller kategori
const kategoriController = require("../controller/kategoriController");
// TAMBAHAN 4: controller barang
const barangController = require("../controller/barangController");
// TAMBAHAN 6: controller pesanan
const pesananController = require("../controller/pesananController");
// TAMBAHAN 8: controller favorit
const favoritController = require("../controller/favoritController");
// TAMBAHAN 10: controller pengguna dan profil
const userController = require("../controller/userController");
// TAMBAHAN 13: controller chatbot
const chatbotController = require("../controller/chatbotController");
const authMiddleware = require("../middleware/authMiddleware");
// TAMBAHAN 2: pembatas akses per peran
const roleMiddleware = require("../middleware/roleMiddleware");

// ID pada alamat harus berupa angka, misalnya /kategori/abc dibalas 404
router.param("id", (req, res, next, id) => {
    if (!/^\d{1,9}$/.test(id)) {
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

// TAMBAHAN 5: Barang (SRS 3.3), khusus Client. Ubah dan hapus hanya pemilik (dicek di controller).
router.get("/barang", authMiddleware, roleMiddleware("CLIENT"), barangController.getAllBarang);
router.get("/barang/:id", authMiddleware, roleMiddleware("CLIENT"), barangController.getBarangById);
router.post("/barang", authMiddleware, roleMiddleware("CLIENT"), barangController.createBarang);
router.put("/barang/:id", authMiddleware, roleMiddleware("CLIENT"), barangController.updateBarang);
router.delete("/barang/:id", authMiddleware, roleMiddleware("CLIENT"), barangController.deleteBarang);

// TAMBAHAN 7: Pesanan (SRS 3.5), khusus Client. Hak pembeli/penjual dicek di controller.
router.get("/pesanan", authMiddleware, roleMiddleware("CLIENT"), pesananController.getAllPesanan);
router.get("/pesanan/:id", authMiddleware, roleMiddleware("CLIENT"), pesananController.getPesananById);
router.post("/pesanan", authMiddleware, roleMiddleware("CLIENT"), pesananController.createPesanan);
router.patch("/pesanan/:id/status", authMiddleware, roleMiddleware("CLIENT"), pesananController.updateStatusPesanan);
router.delete("/pesanan/:id", authMiddleware, roleMiddleware("CLIENT"), pesananController.deletePesanan);

// TAMBAHAN 9: Favorit (SRS 3.6), khusus Client. Hanya pemilik yang dapat mengakses favoritnya.
router.get("/favorit", authMiddleware, roleMiddleware("CLIENT"), favoritController.getAllFavorit);
router.post("/favorit", authMiddleware, roleMiddleware("CLIENT"), favoritController.createFavorit);
router.put("/favorit/:id", authMiddleware, roleMiddleware("CLIENT"), favoritController.updateFavorit);
router.delete("/favorit/:id", authMiddleware, roleMiddleware("CLIENT"), favoritController.deleteFavorit);

// TAMBAHAN 11: Kelola Pengguna (SRS 3.7), khusus Admin
router.get("/users", authMiddleware, roleMiddleware("ADMIN"), userController.getAllUsers);
router.get("/users/:id", authMiddleware, roleMiddleware("ADMIN"), userController.getUserById);
router.post("/users", authMiddleware, roleMiddleware("ADMIN"), userController.createUser);
router.put("/users/:id", authMiddleware, roleMiddleware("ADMIN"), userController.updateUser);
router.delete("/users/:id", authMiddleware, roleMiddleware("ADMIN"), userController.deleteUser);

// TAMBAHAN 12: Profil sendiri, semua peran (REQ-USR-05)
router.get("/profil", authMiddleware, userController.getProfil);
router.put("/profil", authMiddleware, userController.updateProfil);

// TAMBAHAN 14: Chatbot AI (OpenRouter), semua peran yang sudah login
router.post("/chatbot", authMiddleware, chatbotController.tanyaChatbot);

module.exports = router;