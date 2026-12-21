// Tabel refresh_token sesuai RAT pada SRS OperKos v1.1 (Lampiran B.2)
module.exports = (sequelize, DataTypes) => {
    const RefreshToken = sequelize.define("RefreshToken", {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        user_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        token_hash: {
            type: DataTypes.TEXT,
            allowNull: false
        },
        kedaluwarsa: {
            type: DataTypes.DATE,
            allowNull: false
        },
        dicabut: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false
        }
    }, {
        tableName: "refresh_token",
        timestamps: false
    });

    RefreshToken.associate = (models) => {
        // Setiap refresh token milik satu pengguna
        RefreshToken.belongsTo(models.User, {
            foreignKey: "user_id",
            as: "user",
            onDelete: "CASCADE"
        });
    };

    return RefreshToken;
};