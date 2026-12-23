require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDatabase = require("./config/db");
// TAMBAHAN 1: rute API
const apiRoutes = require("./routes/api");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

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
app.get("/", (req, res) => {
    res.json({ message: "OperKos API berjalan" });
});

// TAMBAHAN 2: semua endpoint API diawali /api
app.use("/api", apiRoutes);

// Jalankan server ketika index.js dieksekusi langsung di komputer lokal.
// Vercel tetap dapat mengimpor app tanpa membuka port tambahan.
if (require.main === module && !process.env.VERCEL) {
    const port = process.env.PORT || 3000;
    app.listen(port, () => {
        console.log(`Server running at http://localhost:${port}`);
    });
}

module.exports = app;
