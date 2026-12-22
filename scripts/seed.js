// Data awal: akun Admin dan 4 kategori awal (REQ-KAT-05)
// Jalankan sekali dengan: npm run seed
require("dotenv").config();
const bcrypt = require("bcrypt");
const db = require("../models");

async function seed() {
    // Pastikan semua tabel sudah ada sesuai model
    await db.sequelize.sync({ alter: true });

    const kategoriAwal = ["Perabot", "Elektronik", "Peralatan Dapur dan Kebersihan", "Lainnya"];
    for (const nama of kategoriAwal) {
        await db.Kategori.findOrCreate({ where: { nama } });
    }
    console.log("Kategori awal siap:", kategoriAwal.join(", "));

    const email = "admin@operkos.com";
    const password = "Admin123!";
    const [, dibuat] = await db.User.findOrCreate({
        where: { email },
        defaults: {
            nama: "Admin OperKos",
            password_hash: await bcrypt.hash(password, 10),
            role: "ADMIN"
        }
    });
    console.log(dibuat ? "Admin dibuat:" : "Admin sudah ada:", email);
}

seed()
    .then(() => db.sequelize.close())
    .catch(async (err) => {
        console.error("Seed gagal:", err.message);
        await db.sequelize.close();
        process.exit(1);
    });