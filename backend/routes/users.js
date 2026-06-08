const express = require('express');
const router = express.Router();
const { User } = require('../models');
const { protect, authorize } = require('../middleware/auth');

// GET /api/users — responsable only
router.get('/', protect, authorize('responsable', 'admin'), async (req, res) => {
  try {
    const users = await User.findAll({ 
      attributes: { exclude: ['password'] },
      order: [['createdAt', 'DESC']]
    });
    res.json({ success: true, count: users.length, data: users });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/users — responsable only
router.post('/', protect, authorize('responsable', 'admin'), async (req, res) => {
  try {
    const { nom, email, password, role, departement } = req.body;
    if (!nom || !email || !password || !departement) {
      return res.status(400).json({ success: false, message: 'Champs requis manquants' });
    }
    const existing = await User.findOne({ where: { email } });
    if (existing) return res.status(400).json({ success: false, message: 'Email déjà utilisé' });
    
    const user = await User.create({ nom, email, password, role: role || 'employe', departement });
    res.status(201).json({ success: true, data: user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/users/:id
router.put('/:id', protect, authorize('responsable', 'admin'), async (req, res) => {
  try {
    const { password, ...updateData } = req.body;
    
    const [updatedCount] = await User.update(updateData, { where: { id: req.params.id } });
    if (updatedCount === 0) return res.status(404).json({ success: false, message: 'Utilisateur non trouvé' });
    
    const user = await User.findByPk(req.params.id, { attributes: { exclude: ['password'] } });
    res.json({ success: true, data: user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/users/:id
router.delete('/:id', protect, authorize('responsable', 'admin'), async (req, res) => {
  try {
    const deletedCount = await User.destroy({ where: { id: req.params.id } });
    if (deletedCount === 0) return res.status(404).json({ success: false, message: 'Utilisateur non trouvé' });
    
    res.json({ success: true, message: 'Utilisateur supprimé' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
