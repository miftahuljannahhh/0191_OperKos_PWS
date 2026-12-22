// Tabel favorit sesuai RAT pada SRS OperKos v1.1 (Lampiran B.2)
module.exports = (sequelize, DataTypes) => {
    const Favorit = sequelize.define("Favorit", {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        user_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        barang_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        catatan: {
            type: DataTypes.TEXT
        }
    }, {
        tableName: "favorit",
        timestamps: false,
        indexes: [
            // Satu barang hanya bisa difavoritkan sekali oleh pengguna yang sama
            { name: "favorit_unik", unique: true, fields: ["user_id", "barang_id"] }
        ]
    });

    Favorit.associate = (models) => {
        // Favorit milik satu pengguna
        Favorit.belongsTo(models.User, {
            foreignKey: "user_id",
            as: "user",
            onDelete: "CASCADE"
        });
        // Favorit menyimpan satu barang
        Favorit.belongsTo(models.Barang, {
            foreignKey: "barang_id",
            as: "barang",
            onDelete: "CASCADE"
        });
    };

    return Favorit;
};