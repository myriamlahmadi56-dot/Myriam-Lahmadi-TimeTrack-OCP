const { User } = require('../models');
const { sequelize } = require('../config/db');

async function check() {
  try {
    await sequelize.authenticate();
    const count = await User.count();
    console.log(`User count: ${count}`);
    const users = await User.findAll({ limit: 5 });
    console.log('First 5 users:', JSON.stringify(users, null, 2));
    process.exit(0);
  } catch (err) {
    console.error('Check failed:', err);
    process.exit(1);
  }
}

check();
