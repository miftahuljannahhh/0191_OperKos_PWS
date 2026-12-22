// Tabel barang sesuai RAT pada SRS OperKos v1.1 (Lampiran B.2)
module.exports = (sequelize, DataTypes) => {
    const Barang = sequelize.define("Barang", {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        penjual_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        kategori_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        judul: {
            type: DataTypes.STRING(150),
            allowNull: false
        },
        harga: {
            type: DataTypes.DECIMAL(12, 2),
            allowNull: false,
            validate: {
                min: 0
            }
        },
        kondisi: {
            type: DataTypes.STRING(30),
            allowNull: false
        },
        deskripsi: {
            type: DataTypes.TEXT
        },
        // Ada di RAT. Pada project PWS upload foto bersifat opsional dan tidak dipakai.
        foto_url: {
            type: DataTypes.TEXT
        },
        status: {
            type: DataTypes.STRING(30),
            allowNull: false,
            defaultValue: "Tersedia",
            validate: {
                isIn: [["Tersedia", "Terjual"]]
            }
        },
        dibuat: {
            type: DataTypes.DATE,
            allowNull: false,
            defaultValue: DataTypes.NOW
        }
    }, {
        tableName: "barang",
        timestamps: false
    });

    Barang.associate = (models) => {
        // Barang dijual oleh satu pengguna (penjual)
        Barang.belongsTo(models.User, {
            foreignKey: "penjual_id",
            as: "penjual",
            onDelete: "CASCADE"
        });
        // Barang termasuk satu kategori. Kategori yang masih dipakai tidak dapat dihapus.
        Barang.belongsTo(models.Kategori, {
            foreignKey: "kategori_id",
            as: "kategori",
            onDelete: "RESTRICT"
        });
        // TAMBAHAN 1: relasi barang 1 - N pesanan
        Barang.hasMany(models.Pesanan, {
            foreignKey: "barang_id",
            as: "pesanan",
            onDelete: "CASCADE"
        });
        // TAMBAHAN 2: relasi barang 1 - N favorit
        Barang.hasMany(models.Favorit, {
            foreignKey: "barang_id",
            as: "favorit",
            onDelete: "CASCADE"
        });
    };

    return Barang;
};