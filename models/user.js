// Tabel users sesuai RAT pada SRS OperKos v1.1 (Lampiran B.2)
module.exports = (sequelize, DataTypes) => {
    const User = sequelize.define("User", {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        nama: {
            type: DataTypes.STRING(100),
            allowNull: false
        },
        email: {
            type: DataTypes.STRING(120),
            allowNull: false
        },
        no_hp: {
            type: DataTypes.STRING(20)
        },
        password_hash: {
            type: DataTypes.TEXT,
            allowNull: false
        },
        role: {
            type: DataTypes.STRING(20),
            allowNull: false,
            defaultValue: "CLIENT",
            validate: {
                isIn: [["ADMIN", "CLIENT"]]
            }
        },
        aktif: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: true
        }
    }, {
        tableName: "users",
        timestamps: false,
        // Unik lewat index bernama, supaya sync({ alter: true }) tidak membuat constraint ganda
        indexes: [
            { name: "users_email_unik", unique: true, fields: ["email"] }
        ]
    });

    // TAMBAHAN 1: relasi users 1 - N refresh_token
    User.associate = (models) => {
        // Satu pengguna memiliki banyak refresh token
        User.hasMany(models.RefreshToken, {
            foreignKey: "user_id",
            as: "refreshToken",
            onDelete: "CASCADE"
        });
        // TAMBAHAN 2: relasi users 1 - N barang (penjual)
        User.hasMany(models.Barang, {
            foreignKey: "penjual_id",
            as: "barang",
            onDelete: "CASCADE"
        });
    };

    return User;
};// Tabel users sesuai RAT pada SRS OperKos v1.1 (Lampiran B.2)
module.exports = (sequelize, DataTypes) => {
    const User = sequelize.define("User", {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        nama: {
            type: DataTypes.STRING(100),
            allowNull: false
        },
        email: {
            type: DataTypes.STRING(120),
            allowNull: false
        },
        no_hp: {
            type: DataTypes.STRING(20)
        },
        password_hash: {
            type: DataTypes.TEXT,
            allowNull: false
        },
        role: {
            type: DataTypes.STRING(20),
            allowNull: false,
            defaultValue: "CLIENT",
            validate: {
                isIn: [["ADMIN", "CLIENT"]]
            }
        },
        aktif: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: true
        }
    }, {
        tableName: "users",
        timestamps: false,
        // Unik lewat index bernama, supaya sync({ alter: true }) tidak membuat constraint ganda
        indexes: [
            { name: "users_email_unik", unique: true, fields: ["email"] }
        ]
    });

    // TAMBAHAN 1: relasi users 1 - N refresh_token
    User.associate = (models) => {
        // Satu pengguna memiliki banyak refresh token
        User.hasMany(models.RefreshToken, {
            foreignKey: "user_id",
            as: "refreshToken",
            onDelete: "CASCADE"
        });
        // TAMBAHAN 2: relasi users 1 - N barang (penjual)
        User.hasMany(models.Barang, {
            foreignKey: "penjual_id",
            as: "barang",
            onDelete: "CASCADE"
        });
        // TAMBAHAN 3: relasi users 1 - N pesanan (sebagai pembeli)
        User.hasMany(models.Pesanan, {
            foreignKey: "pembeli_id",
            as: "pesanan",
            onDelete: "CASCADE"
        });
        // TAMBAHAN 4: relasi users 1 - N favorit
        User.hasMany(models.Favorit, {
            foreignKey: "user_id",
            as: "favorit",
            onDelete: "CASCADE"
        });
    };

    return User;
};