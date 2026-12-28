let sequelize = null;

if (process.env.DB_HOST) {
  const { Sequelize } = require('sequelize');

  sequelize = new Sequelize(
    process.env.DB_NAME || 'servisin_db',
    process.env.DB_USER || 'root',
    process.env.DB_PASS || '',
    {
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT || 3306),
      dialect: 'mysql',
      dialectModule: require('mysql2'),
      logging: false,
    }
  );
}

const database = sequelize || {
  define: () => ({}),
  authenticate: async () => {},
  sync: async () => {},
  query: async () => [],
  transaction: async (fn) => (typeof fn === 'function' ? fn(null) : null),
  isStub: true,
};

module.exports = database;
