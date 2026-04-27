const express = require('express');
const router = express.Router();
const Projet = require('../models/Projet');
const { protect, authorize } = require('../middleware/auth');

// GET /api/projets
router.get('/', protect, async (req, res) => {
  try {
    const filter = req.query.statut ? { statut: req.query.statut } : {};
    const projets = await Projet.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, count: projets.length, data: projets });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/projets/:id
router.get('/:id', protect, async (req, res) => {
  try {
    const projet = await Projet.findById(req.params.id);
    if (!projet) return res.status(404).json({ success: false, message: 'Projet non trouvé' });
    res.json({ success: true, data: projet });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/projets
router.post('/', protect, authorize('responsable', 'admin'), async (req, res) => {
  try {
    const projet = await Projet.create({ ...req.body, createdBy: req.user._id });
    res.status(201).json({ success: true, data: projet });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// PUT /api/projets/:id
router.put('/:id', protect, authorize('responsable', 'admin'), async (req, res) => {
  try {
    const projet = await Projet.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!projet) return res.status(404).json({ success: false, message: 'Projet non trouvé' });
    res.json({ success: true, data: projet });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// DELETE /api/projets/:id
router.delete('/:id', protect, authorize('responsable', 'admin'), async (req, res) => {
  try {
    const projet = await Projet.findByIdAndDelete(req.params.id);
    if (!projet) return res.status(404).json({ success: false, message: 'Projet non trouvé' });
    res.json({ success: true, message: 'Projet supprimé' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/projets/:id/taches — ajouter une tâche
router.post('/:id/taches', protect, authorize('responsable', 'admin'), async (req, res) => {
  try {
    const projet = await Projet.findById(req.params.id);
    if (!projet) return res.status(404).json({ success: false, message: 'Projet non trouvé' });
    projet.taches.push(req.body);
    await projet.save();
    res.status(201).json({ success: true, data: projet });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// DELETE /api/projets/:id/taches/:tacheId
router.delete('/:id/taches/:tacheId', protect, authorize('responsable', 'admin'), async (req, res) => {
  try {
    const projet = await Projet.findById(req.params.id);
    if (!projet) return res.status(404).json({ success: false, message: 'Projet non trouvé' });
    projet.taches = projet.taches.filter(t => t._id.toString() !== req.params.tacheId);
    await projet.save();
    res.json({ success: true, data: projet });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
