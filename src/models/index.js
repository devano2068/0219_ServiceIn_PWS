const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const User = sequelize.define("users", {
  id_user: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
  nama_lengkap: { type: DataTypes.STRING(120), allowNull: false },
  email: { type: DataTypes.STRING(120), allowNull: false, unique: true },
  no_hp: { type: DataTypes.STRING(20), allowNull: true },
  password_hash: { type: DataTypes.STRING(255), allowNull: false },
  role: { type: DataTypes.ENUM("PELANGGAN", "ADMIN"), allowNull: false, defaultValue: "PELANGGAN" },
}, { timestamps: true, createdAt: "created_at", updatedAt: "updated_at" });

const Service = sequelize.define("services", {
  id_service: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
  nama_layanan: { type: DataTypes.STRING(120), allowNull: false },
  deskripsi: { type: DataTypes.TEXT, allowNull: true },
  harga: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
  estimasi_menit: { type: DataTypes.INTEGER, allowNull: true },
  is_active: { type: DataTypes.BOOLEAN, defaultValue: true },
}, { timestamps: true, createdAt: "created_at", updatedAt: "updated_at" });

const Technician = sequelize.define("technicians", {
  id_technician: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
  nama_teknisi: { type: DataTypes.STRING(120), allowNull: false },
  spesialisasi: { type: DataTypes.STRING(100), allowNull: true },
  no_hp: { type: DataTypes.STRING(20), allowNull: true },
  status_ketersediaan: {
    type: DataTypes.ENUM("AVAILABLE", "ASSIGNED", "INACTIVE"),
    allowNull: false,
    defaultValue: "AVAILABLE",
  },
}, { timestamps: true, createdAt: "created_at", updatedAt: false });

const Booking = sequelize.define("bookings", {
  id_booking: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
  id_user: { type: DataTypes.BIGINT, allowNull: false },
  id_service: { type: DataTypes.BIGINT, allowNull: false },
  id_technician: { type: DataTypes.BIGINT, allowNull: true },
  tanggal_servis: { type: DataTypes.DATEONLY, allowNull: false },
  jam_servis: { type: DataTypes.TIME, allowNull: false },
  alamat_servis: { type: DataTypes.TEXT, allowNull: false },
  catatan: { type: DataTypes.TEXT, allowNull: true },
  total_biaya: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
  status_booking: {
    type: DataTypes.ENUM("PENDING", "CONFIRMED", "IN_PROGRESS", "COMPLETED", "CANCELLED"),
    allowNull: false,
    defaultValue: "PENDING",
  },
}, { timestamps: true, createdAt: "created_at", updatedAt: "updated_at" });

const Transaction = sequelize.define("transactions", {
  id_transaction: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
  id_booking: { type: DataTypes.BIGINT, allowNull: false, unique: true },
  kode_transaksi: { type: DataTypes.STRING(50), allowNull: false, unique: true },
  jumlah_bayar: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
  metode_pembayaran: {
    type: DataTypes.ENUM("TRANSFER", "EWALLET", "TUNAI"),
    allowNull: false,
  },
  status_pembayaran: {
    type: DataTypes.ENUM("UNPAID", "WAITING_VERIFICATION", "PAID", "FAILED"),
    allowNull: false,
    defaultValue: "UNPAID",
  },
  bukti_lokal_path: { type: DataTypes.STRING(255), allowNull: true },
  paid_at: { type: DataTypes.DATE, allowNull: true },
}, { timestamps: true, createdAt: "created_at", updatedAt: false });

User.hasMany(Booking, { foreignKey: "id_user" });
Booking.belongsTo(User, { foreignKey: "id_user", as: "user" });

Service.hasMany(Booking, { foreignKey: "id_service" });
Booking.belongsTo(Service, { foreignKey: "id_service", as: "service" });

Technician.hasMany(Booking, { foreignKey: "id_technician" });
Booking.belongsTo(Technician, { foreignKey: "id_technician", as: "technician" });

Booking.hasOne(Transaction, { foreignKey: "id_booking", as: "transaction" });
Transaction.belongsTo(Booking, { foreignKey: "id_booking", as: "booking" });

module.exports = { sequelize, User, Service, Technician, Booking, Transaction };
