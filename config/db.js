const db = require('../models');

async function connectDatabase() {
    try {
        await db.sequelize.authenticate();
        console.log('Database connected successfully');

        // UBAH 1: sinkronisasi tabel hanya di komputer lokal.
        // Di Vercel beberapa server bisa menyala bersamaan, dan sync({ alter: true }) yang berjalan
        // berbarengan saling bertabrakan ("Unknown constraint error"). Tabel di Neon sudah dibuat
        // dari lokal, jadi di Vercel cukup cek koneksi.
        if (!process.env.VERCEL) {
            await db.sequelize.sync({ alter: true });
            console.log('Database synchronized');
        }

    } catch (err) {
        console.error('Database connection failed:', err.message);
        throw err;
    }
}

module.exports = connectDatabase;