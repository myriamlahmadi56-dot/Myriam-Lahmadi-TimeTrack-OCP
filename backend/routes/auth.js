const express = require('express');
const router = express.Router();
const { User } = require('../models');
const { protect } = require('../middleware/auth');

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { nom, email, password, role, departement } = req.body;
    if (!nom || !email || !password || !departement) {
      return res.status(400).json({ success: false, message: 'Tous les champs sont requis' });
    }
    const existing = await User.findOne({ where: { email } });
    if (existing) return res.status(400).json({ success: false, message: 'Email déjà utilisé' });

    const user = await User.create({ nom, email, password, role: role || 'employe', departement });
    const token = user.getSignedJwtToken();
    res.status(201).json({
      success: true,
      token,
      user: { id: user.id, nom: user.nom, email: user.email, role: user.role, departement: user.departement, avatar: user.avatar }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    console.log(`[AUTH] Tentative de connexion pour : ${email}`);

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email et mot de passe requis' });
    }

    // Rechercher l'utilisateur
    const user = await User.findOne({ where: { email } });
    
    if (!user) {
      console.log(`[AUTH] Utilisateur introuvable : ${email}`);
      return res.status(401).json({ success: false, message: 'Email ou mot de passe incorrect' });
    }

    // Vérifier le mot de passe
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      console.log(`[AUTH] Mot de passe incorrect pour : ${email}`);
      return res.status(401).json({ success: false, message: 'Email ou mot de passe incorrect' });
    }

    // Vérifier si le compte est actif
    if (!user.actif) {
      console.log(`[AUTH] Compte désactivé : ${email}`);
      return res.status(403).json({ success: false, message: 'Compte désactivé' });
    }

    // Générer le token
    const token = user.getSignedJwtToken();
    
    console.log(`[AUTH] Connexion réussie : ${email} (Role: ${user.role})`);

    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        nom: user.nom,
        email: user.email,
        role: user.role,
        departement: user.departement,
        avatar: user.avatar
      }
    });
  } catch (err) {
    console.error(`[AUTH ERROR] ${err.stack}`);
    res.status(500).json({ 
      success: false, 
      message: 'Erreur serveur lors de la connexion',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
});

// GET /api/auth/me
router.get('/me', protect, async (req, res) => {
  res.json({ success: true, user: req.user });
});

module.exports = router;
