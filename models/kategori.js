// Tabel kategori sesuai RAT pada SRS OperKos v1.1 (Lampiran B.2)
module.exports = (sequelize, DataTypes) => {
    const Kategori = sequelize.define("Kategori", {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        nama: {
            type: DataTypes.STRING(80),
            allowNull: false
        }
    }, {
        tableName: "kategori",
        timestamps: false,
        // Unik lewat index bernama, supaya sync({ alter: true }) tidak membuat constraint ganda
        indexes: [
            { name: "kategori_nama_unik", unique: true, fields: ["nama"] }
        ]
    });

    // TAMBAHAN 1: relasi kategori 1 - N barang
    Kategori.associate = (models) => {
        // Satu kategori mengelompokkan banyak barang
        Kategori.hasMany(models.Barang, {
            foreignKey: "kategori_id",
            as: "barang",
            onDelete: "RESTRICT"
        });
    };

    return Kategori;
};