const { Sequelize } = require('sequelize');

let sequelize = null;

if (process.env.DB_HOST) {
  sequelize = new Sequelize(
    process.env.DB_NAME || 'servisin_db',
    process.env.DB_USER || 'root',
    process.env.DB_PASS || '',
    {
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT || 3306),
      dialect: 'mysql',
      logging: false,
    }
  );
}

module.exports = sequelize;
