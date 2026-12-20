'use strict';

const fs = require('fs');
const path = require('path');
const Sequelize = require('sequelize');
const pg = require('pg');
const process = require('process');
const basename = path.basename(__filename);
const env = process.env.NODE_ENV || 'development';
const config = require(__dirname + '/../config/config.js')[env];
const db = {};

// Ambil URL database dari .env (lokal: DATABASE_URL, Vercel: POSTGRES_URL)
const connectionUrl = process.env[config.use_env_variable];
if (!connectionUrl) {
  throw new Error(`Environment variable ${config.use_env_variable} belum diisi`);
}

// SSL sudah diatur di dialectOptions, jadi parameter ini dibuang dari URL
const url = new URL(connectionUrl);
url.searchParams.delete('sslmode');
url.searchParams.delete('channel_binding');

const sequelize = new Sequelize(url.toString(), {
  ...config,
  dialectModule: pg,
  logging: false
});

// Memuat semua file model di folder ini secara otomatis
fs
  .readdirSync(__dirname)
  .filter(file => {
    return (
      file.indexOf('.') !== 0 &&
      file !== basename &&
      file.slice(-3) === '.js' &&
      file.indexOf('.test.js') === -1
    );
  })
  .forEach(file => {
    const model = require(path.join(__dirname, file))(sequelize, Sequelize.DataTypes);
    db[model.name] = model;
  });

// Menjalankan relasi antar model (associate)
Object.keys(db).forEach(modelName => {
  if (db[modelName].associate) {
    db[modelName].associate(db);
  }
});

db.sequelize = sequelize;
db.Sequelize = Sequelize;

module.exports = db;