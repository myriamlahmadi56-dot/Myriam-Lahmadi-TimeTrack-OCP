const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(
  process.env.DB_NAME || 'timetrack', // ✅ corrigé ici
  process.env.DB_USER || 'root',
  process.env.DB_PASSWORD || '',
  {
    host: process.env.DB_HOST || '127.0.0.1',
    port: process.env.DB_PORT || 3306, // ✅ ajouté
    dialect: 'mysql',
    logging: false,
  }
);

const connectDB = async () => {
  try {
    await sequelize.authenticate();
    console.log(`✅ MySQL connecté (via Sequelize) au serveur ${sequelize.config.host}`);
  } catch (error) {
    console.error(`❌ Erreur MySQL : ${error.message}`);
    process.exit(1);
  }
};

module.exports = { sequelize, connectDB };