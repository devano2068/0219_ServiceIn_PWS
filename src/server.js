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

const swaggerSpec = {
  openapi: "3.0.0",
  info: { title: "ServisIn API", version: "1.0.0" },
  servers: [{ url: "/" }],
  components: {
    securitySchemes: {
      bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
    },
  },
  paths: {
    "/api/health": {
      get: { tags: ["Health"], responses: { 200: { description: "OK" } } },
    },
    "/api/auth/register": {
      post: {
        tags: ["Auth"],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["nama_lengkap", "email", "password"],
                properties: {
                  nama_lengkap: { type: "string", example: "Budi" },
                  email: { type: "string", example: "budi@mail.com" },
                  no_hp: { type: "string", example: "08123456789" },
                  password: { type: "string", example: "123456" },
                },
              },
            },
          },
        },
        responses: { 201: { description: "OK" } },
      },
    },
    "/api/auth/login": {
      post: {
        tags: ["Auth"],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["email", "password"],
                properties: {
                  email: { type: "string", example: "admin@servisin.com" },
                  password: { type: "string", example: "admin123" },
                },
              },
            },
          },
        },
        responses: { 200: { description: "OK" } },
      },
    },
    "/api/auth/me": {
      get: { tags: ["Auth"], security: [{ bearerAuth: [] }], responses: { 200: { description: "OK" } } },
    },
    "/api/services": {
      get: {
        tags: ["Services"],
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "q", in: "query", schema: { type: "string", example: "AC" } }],
        responses: { 200: { description: "OK" } },
      },
      post: {
        tags: ["Services"],
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["nama_layanan", "harga"],
                properties: {
                  nama_layanan: { type: "string", example: "Cuci AC" },
                  deskripsi: { type: "string", example: "Servis AC split" },
                  harga: { type: "number", example: 75000 },
                  estimasi_menit: { type: "integer", example: 60 },
                },
              },
            },
          },
        },
        responses: { 201: { description: "OK" } },
      },
    },
    "/api/services/{id}": {
      put: {
        tags: ["Services"],
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer", example: 1 } }],
        requestBody: {
          content: { "application/json": { schema: { type: "object", properties: { harga: { type: "number", example: 85000 } } } } },
        },
        responses: { 200: { description: "OK" } },
      },
      delete: {
        tags: ["Services"],
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer", example: 1 } }],
        responses: { 200: { description: "OK" } },
      },
    },
    "/api/bookings": {
      get: {
        tags: ["Bookings"],
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "status", in: "query", schema: { type: "string", example: "PENDING" } }],
        responses: { 200: { description: "OK" } },
      },
      post: {
        tags: ["Bookings"],
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["id_service", "tanggal_servis", "jam_servis", "alamat_servis"],
                properties: {
                  id_service: { type: "integer", example: 1 },
                  tanggal_servis: { type: "string", example: "2026-12-30" },
                  jam_servis: { type: "string", example: "10:00:00" },
                  alamat_servis: { type: "string", example: "Kasihan, Bantul" },
                  catatan: { type: "string", example: "Cek freon" },
                },
              },
            },
          },
        },
        responses: { 201: { description: "OK" } },
      },
    },
    "/api/bookings/{id}/status": {
      patch: {
        tags: ["Bookings"],
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer", example: 1 } }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { type: "object", properties: { status_booking: { type: "string", example: "IN_PROGRESS" } } },
            },
          },
        },
        responses: { 200: { description: "OK" } },
      },
    },
    "/api/bookings/{id}/payment": {
      post: {
        tags: ["Bookings"],
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer", example: 1 } }],
        requestBody: {
          required: true,
          content: {
            "multipart/form-data": {
              schema: {
                type: "object",
                properties: {
                  metode_pembayaran: { type: "string", example: "TRANSFER" },
                  bukti: { type: "string", format: "binary" },
                },
              },
            },
          },
        },
        responses: { 201: { description: "OK" } },
      },
    },
    "/api/technicians": {
      get: { tags: ["Technicians"], security: [{ bearerAuth: [] }], responses: { 200: { description: "OK" } } },
      post: {
        tags: ["Technicians"],
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { type: "object", properties: { nama_teknisi: { type: "string", example: "Rudi" }, spesialisasi: { type: "string", example: "AC" } } },
            },
          },
        },
        responses: { 201: { description: "OK" } },
      },
    },
    "/api/transactions": {
      get: { tags: ["Transactions"], security: [{ bearerAuth: [] }], responses: { 200: { description: "OK" } } },
    },
    "/api/transactions/{id}/verify": {
      patch: {
        tags: ["Transactions"],
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer", example: 1 } }],
        requestBody: {
          required: true,
          content: { "application/json": { schema: { type: "object", properties: { valid: { type: "boolean", example: true } } } } },
        },
        responses: { 200: { description: "OK" } },
      },
    },
  },
};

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
  const status = err.status || (err.name === "MulterError" ? 400 : 500);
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