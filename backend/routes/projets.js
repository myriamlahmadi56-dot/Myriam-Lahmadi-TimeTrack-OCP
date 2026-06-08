const express = require('express');
const router = express.Router();
const { Projet, Tache } = require('../models');
const { protect, authorize } = require('../middleware/auth');

// GET /api/projets
router.get('/', protect, async (req, res) => {
  try {
    const whereClause = req.query.statut ? { statut: req.query.statut } : {};
    const projets = await Projet.findAll({
      where: whereClause,
      include: [Tache],
      order: [['createdAt', 'DESC']]
    });
    res.json({ success: true, count: projets.length, data: projets });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/projets/:id
router.get('/:id', protect, async (req, res) => {
  try {
    const projet = await Projet.findByPk(req.params.id, {
      include: [Tache]
    });
    if (!projet) return res.status(404).json({ success: false, message: 'Projet non trouvé' });
    res.json({ success: true, data: projet });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/projets
router.post('/', protect, authorize('responsable', 'admin'), async (req, res) => {
  try {
    const projet = await Projet.create({ ...req.body, createdBy: req.user.id });
    res.status(201).json({ success: true, data: projet });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// PUT /api/projets/:id
router.put('/:id', protect, authorize('responsable', 'admin'), async (req, res) => {
  try {
    const [updatedCount] = await Projet.update(req.body, { where: { id: req.params.id } });
    if (updatedCount === 0) return res.status(404).json({ success: false, message: 'Projet non trouvé' });
    
    const projet = await Projet.findByPk(req.params.id, { include: [Tache] });
    res.json({ success: true, data: projet });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// DELETE /api/projets/:id
router.delete('/:id', protect, authorize('responsable', 'admin'), async (req, res) => {
  try {
    const deletedCount = await Projet.destroy({ where: { id: req.params.id } });
    if (deletedCount === 0) return res.status(404).json({ success: false, message: 'Projet non trouvé' });
    
    res.json({ success: true, message: 'Projet supprimé' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/projets/:id/taches — ajouter une tâche
router.post('/:id/taches', protect, authorize('responsable', 'admin'), async (req, res) => {
  try {
    const projet = await Projet.findByPk(req.params.id);
    if (!projet) return res.status(404).json({ success: false, message: 'Projet non trouvé' });
    
    const tache = await Tache.create({ ...req.body, projetId: req.params.id });
    const projetUpdated = await Projet.findByPk(req.params.id, { include: [Tache] });
    res.status(201).json({ success: true, data: projetUpdated });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// DELETE /api/projets/:id/taches/:tacheId
router.delete('/:id/taches/:tacheId', protect, authorize('responsable', 'admin'), async (req, res) => {
  try {
    const deletedCount = await Tache.destroy({ where: { id: req.params.tacheId, projetId: req.params.id } });
    if (deletedCount === 0) return res.status(404).json({ success: false, message: 'Tâche non trouvée ou n\'appartient pas à ce projet' });
    
    const projetUpdated = await Projet.findByPk(req.params.id, { include: [Tache] });
    res.json({ success: true, data: projetUpdated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
