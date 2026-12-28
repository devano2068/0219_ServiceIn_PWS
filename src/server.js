const express = require("express");
const cors = require("cors");
require("dotenv").config();
const { sequelize } = require("./models");

const app = express();
app.use(cors());
app.use(express.json());
app.use("/uploads", express.static("uploads"));

app.get("/", (req, res) => res.json({ message: "ServisIn API berjalan" }));
app.get("/api/health", (req, res) => res.json({ status: "ok", uptime: process.uptime() }));
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/services", require("./routes/serviceRoutes"));
app.use("/api/bookings", require("./routes/bookingRoutes"));
app.use("/api/technicians", require("./routes/technicianRoutes"));
app.use("/api/transactions", require("./routes/transactionRoutes"));

const PORT = process.env.PORT || 3000;
const swaggerUi = require("swagger-ui-express");

const swaggerSpec = require("./docs/swagger");

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customCssUrl: "https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.17.14/swagger-ui.min.css",
  customJs: [
    "https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.17.14/swagger-ui-bundle.min.js",
    "https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.17.14/swagger-ui-standalone-preset.min.js",
  ],
}));

app.use((req, res) => res.status(404).json({ message: "Endpoint tidak ditemukan" }));

app.use((err, req, res, next) => {
  console.error(err.message);
  const status = err.status || (["MulterError", "SequelizeValidationError", "SequelizeUniqueConstraintError"].includes(err.name) ? 400 : 500);
  res.status(status).json({ message: status === 500 ? "Terjadi kesalahan pada server" : err.message });
});

// Lokal (npm start / npm run dev): sync tabel lalu listen.
// Vercel: file ini di-require, jadi cukup export app.
if (require.main === module) {
  sequelize.sync().then(() => {
    app.listen(PORT, () => console.log(`Server berjalan di http://localhost:${PORT}`));
  }).catch((err) => console.error("Gagal konek DB:", err.message));
}

module.exports = app;