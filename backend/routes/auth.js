const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { protect } = require('../middleware/auth');

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { nom, email, password, role, departement } = req.body;
    if (!nom || !email || !password || !departement) {
      return res.status(400).json({ success: false, message: 'Tous les champs sont requis' });
    }
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ success: false, message: 'Email déjà utilisé' });

    const user = await User.create({ nom, email, password, role: role || 'employe', departement });
    const token = user.getSignedJwtToken();
    res.status(201).json({
      success: true,
      token,
      user: { _id: user._id, nom: user.nom, email: user.email, role: user.role, departement: user.departement, avatar: user.avatar }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ success: false, message: 'Email et mot de passe requis' });

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ success: false, message: 'Email ou mot de passe incorrect' });
    }
    if (!user.actif) return res.status(403).json({ success: false, message: 'Compte désactivé' });

    const token = user.getSignedJwtToken();
    res.json({
      success: true,
      token,
      user: { _id: user._id, nom: user.nom, email: user.email, role: user.role, departement: user.departement, avatar: user.avatar }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/auth/me
router.get('/me', protect, async (req, res) => {
  res.json({ success: true, user: req.user });
});

module.exports = router;
