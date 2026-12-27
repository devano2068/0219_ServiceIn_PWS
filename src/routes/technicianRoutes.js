const express = require("express");
const { Technician } = require("../models");
const { authenticate, authorize } = require("../middleware/auth");

const router = express.Router();

router.get("/", authenticate, authorize("ADMIN"), async (req, res) => {
  const data = await Technician.findAll({ order: [["id_technician", "DESC"]] });
  res.json({ data });
});

router.post("/", authenticate, authorize("ADMIN"), async (req, res) => {
  const data = await Technician.create(req.body);
  res.status(201).json({ message: "Teknisi ditambahkan", data });
});

router.put("/:id", authenticate, authorize("ADMIN"), async (req, res) => {
  const tech = await Technician.findByPk(req.params.id);
  if (!tech) return res.status(404).json({ message: "Teknisi tidak ditemukan" });
  await tech.update(req.body);
  res.json({ message: "Teknisi diperbarui", data: tech });
});

module.exports = router;
