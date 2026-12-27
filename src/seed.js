const bcrypt = require("bcryptjs");
const { sequelize, User } = require("./models");

(async () => {
  await sequelize.sync();
  const [admin, created] = await User.findOrCreate({
    where: { email: "admin@servisin.com" },
    defaults: {
      nama_lengkap: "Admin ServisIn",
      no_hp: "081234567890",
      password_hash: await bcrypt.hash("admin123", 10),
      role: "ADMIN",
    },
  });
  console.log(created ? "Admin dibuat: admin@servisin.com / admin123" : "Admin sudah ada");
  process.exit(0);
})();
