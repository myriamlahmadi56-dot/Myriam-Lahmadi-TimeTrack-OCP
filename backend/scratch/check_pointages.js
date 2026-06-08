const { Pointage } = require('../models');
const { sequelize } = require('../config/db');

async function check() {
  try {
    await sequelize.authenticate();
    const pointages = await Pointage.findAll();
    pointages.forEach(p => {
      console.log(`ID: ${p.id}, Date: ${p.date}, Type: ${typeof p.date}`);
      try {
        const d = new Date(p.date);
        console.log(`  Valid: ${!isNaN(d.getTime())}`);
      } catch (e) {
        console.log(`  Error parsing: ${e.message}`);
      }
    });
    process.exit(0);
  } catch (err) {
    console.error('Check failed:', err);
    process.exit(1);
  }
}

check();
