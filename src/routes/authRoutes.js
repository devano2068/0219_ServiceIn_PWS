const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { User } = require("../models");
const { authenticate } = require("../middleware/auth");

const router = express.Router();

router.post("/register", async (req, res) => {
  try {
    const { nama_lengkap, email, no_hp, password } = req.body;
    if (!nama_lengkap || !email || !password) {
      return res.status(400).json({ message: "Nama, email, dan password wajib diisi" });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: "Password minimal 6 karakter" });
    }
    const exists = await User.findOne({ where: { email } });
    if (exists) return res.status(409).json({ message: "Email sudah terdaftar" });

    const password_hash = await bcrypt.hash(password, 10);
    const user = await User.create({ nama_lengkap, email, no_hp, password_hash, role: "PELANGGAN" });
    res.status(201).json({
      message: "Registrasi berhasil",
      data: { id_user: user.id_user, nama_lengkap: user.nama_lengkap, email: user.email, role: user.role },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ message: "Email dan password wajib diisi" });
    }
    const user = await User.findOne({ where: { email } });
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ message: "Email atau password salah" });
    }
    const token = jwt.sign(
      { id_user: user.id_user, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
    );
    res.json({
      message: "Login berhasil",
      token,
      user: { id_user: user.id_user, nama_lengkap: user.nama_lengkap, email: user.email, role: user.role },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post("/logout", authenticate, (req, res) => {
  res.json({ message: "Logout berhasil" });
});

router.get("/me", authenticate, async (req, res) => {
  const user = await User.findByPk(req.user.id_user, {
    attributes: { exclude: ["password_hash"] },
  });
  res.json({ data: user });
});

module.exports = router;
