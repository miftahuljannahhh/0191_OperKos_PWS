require("dotenv").config();

// Lokal: koneksi Neon dari DATABASE_URL
const development = {
  use_env_variable: "DATABASE_URL",
  dialect: "postgres",
  dialectOptions: {
    ssl: {
      require: true,
      rejectUnauthorized: false
    }
  }
};

// Vercel: koneksi dari POSTGRES_URL (diisi di Environment Variables Vercel)
const production = {
  use_env_variable: "POSTGRES_URL",
  dialect: "postgres",
  dialectOptions: {
    ssl: {
      require: true,
      rejectUnauthorized: false
    }
  }
};

module.exports = {
  development,
  production
};