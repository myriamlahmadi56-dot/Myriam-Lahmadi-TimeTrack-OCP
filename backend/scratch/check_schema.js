const { sequelize } = require('../config/db');

async function check() {
  try {
    await sequelize.authenticate();
    const [results] = await sequelize.query('DESCRIBE Pointages');
    console.log('Pointages columns:', JSON.stringify(results, null, 2));
    process.exit(0);
  } catch (err) {
    console.error('Check failed:', err);
    process.exit(1);
  }
}

check();
