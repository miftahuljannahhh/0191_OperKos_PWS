require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDatabase = require("./config/db");
// TAMBAHAN 1: rute API
const apiRoutes = require("./routes/api");
// TAMBAHAN 3: dokumentasi API (Swagger)
const openapi = require("./docs/openapi");
// TAMBAHAN 5: halaman chatbot
const halamanChatbot = require("./frontend/chatbot");
// TAMBAHAN 8: halaman depan
const halamanBeranda = require("./frontend/beranda");
// TAMBAHAN 9: halaman aplikasi
const halamanAplikasi = require("./frontend/aplikasi");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// TAMBAHAN 4: dokumentasi API, dipasang sebelum koneksi database
// supaya tetap bisa dibuka walaupun database sedang bermasalah
app.get("/openapi.json", (req, res) => {
    res.json(openapi);
});

app.get("/api-docs", (req, res) => {
    res.send(`<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Dokumentasi OperKos API</title>
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/swagger-ui-dist@5/swagger-ui.css">
</head>
<body>
    <div id="swagger-ui"></div>
    <script src="https://cdn.jsdelivr.net/npm/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
    <script>
        SwaggerUIBundle({ url: "/openapi.json", dom_id: "#swagger-ui", persistAuthorization: true });
    </script>
</body>
</html>`);
});

// TAMBAHAN 8: halaman depan di alamat utama
app.get("/", (req, res) => {
    res.send(halamanBeranda);
});

// TAMBAHAN 9: halaman aplikasi (katalog, barang, pesanan, favorit, dan menu Admin)
app.get("/app", (req, res) => {
    res.send(halamanAplikasi);
});

// TAMBAHAN 6: halaman chat Asisten OperKos (memanggil POST /api/chatbot)
app.get("/chatbot", (req, res) => {
    res.send(halamanChatbot);
});

// Koneksi database dibuat sekali, saat request pertama masuk
// (pola yang sama dengan praktikum, cocok untuk Vercel)
let databaseReady = false;
let databasePromise = null;

app.use(async (req, res, next) => {
    try {
        if (!databaseReady) {
            if (!databasePromise) {
                databasePromise = connectDatabase();
            }

            await databasePromise;
            databaseReady = true;
        }

        next();
    } catch (error) {
        console.error("Database initialization failed:", error.message);

        databasePromise = null;

        return res.status(500).json({
            message: "Database initialization failed."
        });
    }
});

// Cek cepat bahwa server dan database berjalan
app.get("/api", (req, res) => {
    res.json({ message: "OperKos API berjalan" });
});

// TAMBAHAN 2: semua endpoint API diawali /api
app.use("/api", apiRoutes);

// TAMBAHAN 7: alamat yang tidak ada dan JSON yang rusak dibalas JSON, bukan halaman HTML
app.use((req, res) => {
    res.status(404).json({ message: "Alamat tidak ditemukan." });
});
app.use((error, req, res, next) => {
    if (error.type === "entity.parse.failed") {
        return res.status(400).json({ message: "Format JSON tidak valid." });
    }
    console.error(error.message);
    return res.status(error.status || 500).json({ message: "Terjadi kesalahan pada server." });
});

// Jalankan server ketika index.js dieksekusi langsung di komputer lokal.
// Vercel tetap dapat mengimpor app tanpa membuka port tambahan.
if (require.main === module && !process.env.VERCEL) {
    const port = process.env.PORT || 3000;
    app.listen(port, () => {
        console.log(`Server running at http://localhost:${port}`);
    });
}

module.exports = app;