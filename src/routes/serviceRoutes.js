const express = require("express");
const { Op } = require("sequelize");
const { Service } = require("../models");
const { authenticate, authorize } = require("../middleware/auth");

const router = express.Router();

router.get("/", authenticate, async (req, res) => {
  try {
    const { q, active } = req.query;
    const where = {};
    if (q) where.nama_layanan = { [Op.like]: `%${q}%` };
    if (active !== undefined) where.is_active = active === "true";
    const services = await Service.findAll({ where, order: [["id_service", "DESC"]] });
    res.json({ data: services });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get("/:id", authenticate, async (req, res) => {
  const service = await Service.findByPk(req.params.id);
  if (!service) return res.status(404).json({ message: "Jasa tidak ditemukan" });
  res.json({ data: service });
});

router.post("/", authenticate, authorize("ADMIN"), async (req, res) => {
  try {
    const service = await Service.create(req.body);
    res.status(201).json({ message: "Jasa berhasil ditambahkan", data: service });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put("/:id", authenticate, authorize("ADMIN"), async (req, res) => {
  const service = await Service.findByPk(req.params.id);
  if (!service) return res.status(404).json({ message: "Jasa tidak ditemukan" });
  await service.update(req.body);
  res.json({ message: "Jasa berhasil diperbarui", data: service });
});

router.delete("/:id", authenticate, authorize("ADMIN"), async (req, res) => {
  const service = await Service.findByPk(req.params.id);
  if (!service) return res.status(404).json({ message: "Jasa tidak ditemukan" });
  await service.destroy();
  res.json({ message: "Jasa berhasil dihapus" });
});

module.exports = router;
