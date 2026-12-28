const express = require("express");
const { Booking, Service, Technician, Transaction } = require("../models");
const { authenticate, authorize } = require("../middleware/auth");
const upload = require("../middleware/upload");

const router = express.Router();

router.get("/", authenticate, async (req, res) => {
  try {
    const where = {};
    if (req.user.role === "PELANGGAN") where.id_user = req.user.id_user;
    if (req.query.status) where.status_booking = req.query.status;
    const bookings = await Booking.findAll({
      where,
      include: [
        { model: Service, as: "service" },
        { model: Technician, as: "technician" },
        { model: Transaction, as: "transaction" },
      ],
      order: [["id_booking", "DESC"]],
    });
    res.json({ data: bookings });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post("/", authenticate, authorize("PELANGGAN"), async (req, res) => {
  try {
    const { id_service, tanggal_servis, jam_servis, alamat_servis, catatan } = req.body;
    const service = await Service.findByPk(id_service);
    if (!service) return res.status(404).json({ message: "Jasa tidak ditemukan" });

    const booking = await Booking.create({
      id_user: req.user.id_user,
      id_service,
      tanggal_servis,
      jam_servis,
      alamat_servis,
      catatan,
      total_biaya: service.harga,
      status_booking: "PENDING",
    });
    res.status(201).json({ message: "Pesanan berhasil dibuat", data: booking });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put("/:id", authenticate, authorize("PELANGGAN"), async (req, res) => {
  const booking = await Booking.findByPk(req.params.id);
  if (!booking) return res.status(404).json({ message: "Pesanan tidak ditemukan" });
  if (booking.id_user !== req.user.id_user) return res.status(403).json({ message: "Akses ditolak" });
  if (booking.status_booking !== "PENDING") {
    return res.status(400).json({ message: "Pesanan tidak dapat diubah" });
  }
  const { tanggal_servis, jam_servis, alamat_servis, catatan } = req.body;
  await booking.update({ tanggal_servis, jam_servis, alamat_servis, catatan });
  res.json({ message: "Jadwal pesanan berhasil diubah", data: booking });
});

router.patch("/:id/cancel", authenticate, authorize("PELANGGAN"), async (req, res) => {
  const booking = await Booking.findByPk(req.params.id);
  if (!booking) return res.status(404).json({ message: "Pesanan tidak ditemukan" });
  if (booking.id_user !== req.user.id_user) return res.status(403).json({ message: "Akses ditolak" });
  if (booking.status_booking !== "PENDING") {
    return res.status(400).json({ message: "Pesanan tidak dapat dibatalkan" });
  }
  await booking.update({ status_booking: "CANCELLED" });
  res.json({ message: "Pesanan dibatalkan", data: booking });
});

router.patch("/:id/technician", authenticate, authorize("ADMIN"), async (req, res) => {
  const booking = await Booking.findByPk(req.params.id);
  if (!booking) return res.status(404).json({ message: "Pesanan tidak ditemukan" });
  const tech = await Technician.findByPk(req.body.id_technician);
  if (!tech || tech.status_ketersediaan !== "AVAILABLE") {
    return res.status(400).json({ message: "Teknisi tidak tersedia" });
  }
  await booking.update({ id_technician: tech.id_technician });
  await tech.update({ status_ketersediaan: "ASSIGNED" });
  res.json({ message: "Teknisi berhasil ditugaskan", data: booking });
});

router.patch("/:id/status", authenticate, authorize("ADMIN"), async (req, res) => {
  const booking = await Booking.findByPk(req.params.id);
  if (!booking) return res.status(404).json({ message: "Pesanan tidak ditemukan" });
  const allowed = ["PENDING", "CONFIRMED", "IN_PROGRESS", "COMPLETED", "CANCELLED"];
  if (!allowed.includes(req.body.status_booking)) {
    return res.status(400).json({ message: "Status pesanan tidak valid" });
  }
  await booking.update({ status_booking: req.body.status_booking });
  res.json({ message: "Status pesanan diperbarui", data: booking });
});

router.post("/:id/payment", authenticate, authorize("PELANGGAN"), upload.single("bukti"), async (req, res) => {
  try {
    const booking = await Booking.findByPk(req.params.id);
    if (!booking) return res.status(404).json({ message: "Pesanan tidak ditemukan" });
    if (booking.id_user !== req.user.id_user) return res.status(403).json({ message: "Akses ditolak" });
    const trx = await Transaction.create({
      id_booking: booking.id_booking,
      kode_transaksi: `TRX-${Date.now()}`,
      jumlah_bayar: booking.total_biaya,
      metode_pembayaran: req.body.metode_pembayaran || "TRANSFER",
      status_pembayaran: "WAITING_VERIFICATION",
      bukti_lokal_path: req.file ? req.file.path : null,
    });
    res.status(201).json({ message: "Bukti pembayaran diunggah", data: trx });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;
