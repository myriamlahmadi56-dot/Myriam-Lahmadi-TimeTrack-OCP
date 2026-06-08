const express = require('express');
const router = express.Router();
const { Pointage, User, Projet } = require('../models');
const { protect, authorize } = require('../middleware/auth');
const { Op } = require('sequelize');

// GET /api/pointages — mes pointages (employé) ou tous (responsable)
router.get('/', protect, async (req, res) => {
  try {
    const whereClause = req.user.role === 'employe' ? { UserId: req.user.id } : {};
    if (req.query.statut) whereClause.statut = req.query.statut;
    if (req.query.userId) whereClause.UserId = req.query.userId;
    if (req.query.projetId) whereClause.ProjetId = req.query.projetId;
    if (req.query.dateDebut || req.query.dateFin) {
      whereClause.date = {};
      if (req.query.dateDebut) whereClause.date[Op.gte] = new Date(req.query.dateDebut);
      if (req.query.dateFin) whereClause.date[Op.lte] = new Date(req.query.dateFin);
    }
    const pointages = await Pointage.findAll({
      where: whereClause,
      include: [
        { model: User, as: 'employe', attributes: ['id', 'nom', 'email', 'avatar', 'departement'] },
        { model: Projet, attributes: ['id', 'nom'] }
      ],
      order: [['date', 'DESC']]
    });
    res.json({ success: true, count: pointages.length, data: pointages });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/pointages/:id
router.get('/:id', protect, async (req, res) => {
  try {
    const p = await Pointage.findByPk(req.params.id, {
      include: [
        { model: User, as: 'employe', attributes: ['id', 'nom', 'email', 'avatar'] },
        { model: Projet, attributes: ['id', 'nom'] }
      ]
    });
    if (!p) return res.status(404).json({ success: false, message: 'Pointage non trouvé' });
    if (req.user.role === 'employe' && p.UserId !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Accès refusé' });
    }
    res.json({ success: true, data: p });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/pointages
router.post('/', protect, async (req, res) => {
  try {
    const { heureDebut, heureFin } = req.body;
    const [h1, m1] = heureDebut.split(':').map(Number);
    const [h2, m2] = heureFin.split(':').map(Number);
    const heures = parseFloat(((h2 * 60 + m2 - h1 * 60 - m1) / 60).toFixed(2));
    if (heures <= 0) return res.status(400).json({ success: false, message: 'La plage horaire est invalide' });

    const pointage = await Pointage.create({ ...req.body, UserId: req.user.id, heures });
    const populated = await Pointage.findByPk(pointage.id, {
      include: [
        { model: User, as: 'employe', attributes: ['id', 'nom', 'email', 'avatar'] },
        { model: Projet, attributes: ['id', 'nom'] }
      ]
    });
    res.status(201).json({ success: true, data: populated });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// PUT /api/pointages/:id
router.put('/:id', protect, async (req, res) => {
  try {
    let p = await Pointage.findByPk(req.params.id);
    if (!p) return res.status(404).json({ success: false, message: 'Pointage non trouvé' });
    if (req.user.role === 'employe') {
      if (p.UserId !== req.user.id)
        return res.status(403).json({ success: false, message: 'Accès refusé' });
      if (!['brouillon', 'rejete'].includes(p.statut))
        return res.status(400).json({ success: false, message: 'Impossible de modifier un pointage soumis ou validé' });
    }
    if (req.body.heureDebut && req.body.heureFin) {
      const [h1, m1] = req.body.heureDebut.split(':').map(Number);
      const [h2, m2] = req.body.heureFin.split(':').map(Number);
      req.body.heures = parseFloat(((h2 * 60 + m2 - h1 * 60 - m1) / 60).toFixed(2));
    }
    await Pointage.update(req.body, { where: { id: req.params.id } });
    
    p = await Pointage.findByPk(req.params.id, {
      include: [
        { model: User, as: 'employe', attributes: ['id', 'nom', 'email', 'avatar'] },
        { model: Projet, attributes: ['id', 'nom'] }
      ]
    });
    res.json({ success: true, data: p });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// DELETE /api/pointages/:id
router.delete('/:id', protect, async (req, res) => {
  try {
    const p = await Pointage.findByPk(req.params.id);
    if (!p) return res.status(404).json({ success: false, message: 'Pointage non trouvé' });
    if (req.user.role === 'employe' && p.UserId !== req.user.id)
      return res.status(403).json({ success: false, message: 'Accès refusé' });
    await p.destroy();
    res.json({ success: true, message: 'Pointage supprimé' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PATCH /api/pointages/:id/valider
router.patch('/:id/valider', protect, authorize('responsable', 'admin'), async (req, res) => {
  try {
    await Pointage.update(
      { statut: 'valide', validePar: req.user.id, valideAt: new Date(), commentaireRejet: '' },
      { where: { id: req.params.id } }
    );
    const p = await Pointage.findByPk(req.params.id, {
      include: [
        { model: User, as: 'employe', attributes: ['id', 'nom', 'email', 'avatar'] },
        { model: Projet, attributes: ['id', 'nom'] }
      ]
    });
    if (!p) return res.status(404).json({ success: false, message: 'Pointage non trouvé' });
    res.json({ success: true, data: p });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PATCH /api/pointages/:id/rejeter
router.patch('/:id/rejeter', protect, authorize('responsable', 'admin'), async (req, res) => {
  try {
    const { commentaire } = req.body;
    if (!commentaire || !commentaire.trim()) {
      return res.status(400).json({ success: false, message: 'Un commentaire est obligatoire pour le rejet' });
    }
    await Pointage.update(
      { statut: 'rejete', commentaireRejet: commentaire, validePar: req.user.id },
      { where: { id: req.params.id } }
    );
    const p = await Pointage.findByPk(req.params.id, {
      include: [
        { model: User, as: 'employe', attributes: ['id', 'nom', 'email', 'avatar'] },
        { model: Projet, attributes: ['id', 'nom'] }
      ]
    });
    if (!p) return res.status(404).json({ success: false, message: 'Pointage non trouvé' });
    res.json({ success: true, data: p });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
