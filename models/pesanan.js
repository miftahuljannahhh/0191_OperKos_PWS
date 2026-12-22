// Tabel pesanan sesuai RAT pada SRS OperKos v1.1 (Lampiran B.2)
module.exports = (sequelize, DataTypes) => {
    const Pesanan = sequelize.define("Pesanan", {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        pembeli_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        barang_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        tanggal: {
            type: DataTypes.DATE,
            allowNull: false,
            defaultValue: DataTypes.NOW
        },
        // Diajukan -> Disetujui -> Selesai, atau Dibatalkan (SRS 3.5.1)
        status: {
            type: DataTypes.STRING(30),
            allowNull: false,
            defaultValue: "Diajukan",
            validate: {
                isIn: [["Diajukan", "Disetujui", "Selesai", "Dibatalkan"]]
            }
        },
        catatan: {
            type: DataTypes.TEXT
        }
    }, {
        tableName: "pesanan",
        timestamps: false,
        indexes: [
            // REQ-PSN-01: satu pesanan aktif per pembeli untuk barang yang sama
            {
                name: "pesanan_aktif_unik",
                unique: true,
                fields: ["barang_id", "pembeli_id"],
                where: { status: ["Diajukan", "Disetujui"] }
            }
        ]
    });

    Pesanan.associate = (models) => {
        // Pesanan dibuat oleh satu pengguna (pembeli)
        Pesanan.belongsTo(models.User, {
            foreignKey: "pembeli_id",
            as: "pembeli",
            onDelete: "CASCADE"
        });
        // Pesanan untuk satu barang
        Pesanan.belongsTo(models.Barang, {
            foreignKey: "barang_id",
            as: "barang",
            onDelete: "CASCADE"
        });
    };

    return Pesanan;
};