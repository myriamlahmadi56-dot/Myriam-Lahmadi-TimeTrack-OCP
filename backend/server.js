const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { connectDB, sequelize } = require('./config/db');

dotenv.config();
connectDB();

// Import models to register them with Sequelize
const models = require('./models');

// Initialize models and database tables
models.sequelize.sync({ alter: true }) // use 'alter: true' for safe sync or 'force: true' to recreate tables (Warning!)
  .then(() => console.log('✅ Tables MySQL synchronisées avec Sequelize.'))
  .catch(err => console.error('❌ Erreur synchronisation :', err));

const app = express();

app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/projets', require('./routes/projets'));
app.use('/api/pointages', require('./routes/pointages'));
app.use('/api/dashboard', require('./routes/dashboard'));
app.use('/api/horaires', require('./routes/horaires'));

app.get('/api/health', (req, res) => res.json({ status: 'OK', message: 'TimeTrack OCP API running' }));

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: 'Erreur serveur interne' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`✅ Serveur démarré sur le port ${PORT}`));
