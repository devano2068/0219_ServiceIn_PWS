require("dotenv").config();
const { Sequelize } = require("sequelize");

// Sequelize baru konek saat ada query, jadi aman dibuat walau env belum diisi.
const sequelize = new Sequelize(
  process.env.DB_NAME || "servisin_db",
  process.env.DB_USER || "root",
  process.env.DB_PASS || "",
  {
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT || 3306),
    dialect: "mysql",
    dialectModule: require("mysql2"), // supaya mysql2 ikut ter-bundle di Vercel
    dialectOptions: process.env.DB_SSL === "true" ? { ssl: { rejectUnauthorized: true } } : {},
    logging: false,
  }
);

module.exports = sequelize;