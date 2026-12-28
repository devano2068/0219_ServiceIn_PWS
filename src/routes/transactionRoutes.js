const express = require("express");
const { Transaction, Booking } = require("../models");
const { authenticate, authorize } = require("../middleware/auth");

const router = express.Router();

router.get("/", authenticate, async (req, res) => {
  const where = req.user.role === "PELANGGAN" ? { id_user: req.user.id_user } : undefined;
  const data = await Transaction.findAll({ include: [{ model: Booking, as: "booking", where }] });
  res.json({ data });
});

router.patch("/:id/verify", authenticate, authorize("ADMIN"), async (req, res) => {
  const trx = await Transaction.findByPk(req.params.id);
  if (!trx) return res.status(404).json({ message: "Transaksi tidak ditemukan" });
  const isValid = req.body.valid === true;
  await trx.update({
    status_pembayaran: isValid ? "PAID" : "FAILED",
    paid_at: isValid ? new Date() : null,
  });
  if (isValid) {
    await Booking.update({ status_booking: "CONFIRMED" }, { where: { id_booking: trx.id_booking } });
  }
  res.json({ message: isValid ? "Pembayaran diverifikasi" : "Pembayaran ditolak", data: trx });
});

module.exports = router;
