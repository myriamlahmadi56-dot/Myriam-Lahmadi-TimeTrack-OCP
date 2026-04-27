const express = require('express');
const router = express.Router();
const Pointage = require('../models/Pointage');
const { protect, authorize } = require('../middleware/auth');

// GET /api/pointages — mes pointages (employé) ou tous (responsable)
router.get('/', protect, async (req, res) => {
  try {
    const filter = req.user.role === 'employe' ? { user: req.user._id } : {};
    if (req.query.statut) filter.statut = req.query.statut;
    if (req.query.userId) filter.user = req.query.userId;
    if (req.query.projetId) filter.projet = req.query.projetId;
    if (req.query.dateDebut || req.query.dateFin) {
      filter.date = {};
      if (req.query.dateDebut) filter.date.$gte = new Date(req.query.dateDebut);
      if (req.query.dateFin) filter.date.$lte = new Date(req.query.dateFin);
    }
    const pointages = await Pointage.find(filter)
      .populate('user', 'nom email avatar departement')
      .populate('projet', 'nom')
      .sort({ date: -1 });
    res.json({ success: true, count: pointages.length, data: pointages });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/pointages/:id
router.get('/:id', protect, async (req, res) => {
  try {
    const p = await Pointage.findById(req.params.id).populate('user', 'nom email avatar').populate('projet', 'nom');
    if (!p) return res.status(404).json({ success: false, message: 'Pointage non trouvé' });
    if (req.user.role === 'employe' && p.user._id.toString() !== req.user._id.toString()) {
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

    const pointage = await Pointage.create({ ...req.body, user: req.user._id, heures });
    const populated = await pointage.populate(['user', 'projet']);
    res.status(201).json({ success: true, data: populated });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// PUT /api/pointages/:id
router.put('/:id', protect, async (req, res) => {
  try {
    let p = await Pointage.findById(req.params.id);
    if (!p) return res.status(404).json({ success: false, message: 'Pointage non trouvé' });
    if (req.user.role === 'employe') {
      if (p.user.toString() !== req.user._id.toString())
        return res.status(403).json({ success: false, message: 'Accès refusé' });
      if (!['brouillon', 'rejete'].includes(p.statut))
        return res.status(400).json({ success: false, message: 'Impossible de modifier un pointage soumis ou validé' });
    }
    if (req.body.heureDebut && req.body.heureFin) {
      const [h1, m1] = req.body.heureDebut.split(':').map(Number);
      const [h2, m2] = req.body.heureFin.split(':').map(Number);
      req.body.heures = parseFloat(((h2 * 60 + m2 - h1 * 60 - m1) / 60).toFixed(2));
    }
    p = await Pointage.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
      .populate('user', 'nom email avatar').populate('projet', 'nom');
    res.json({ success: true, data: p });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// DELETE /api/pointages/:id
router.delete('/:id', protect, async (req, res) => {
  try {
    const p = await Pointage.findById(req.params.id);
    if (!p) return res.status(404).json({ success: false, message: 'Pointage non trouvé' });
    if (req.user.role === 'employe' && p.user.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: 'Accès refusé' });
    await p.deleteOne();
    res.json({ success: true, message: 'Pointage supprimé' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PATCH /api/pointages/:id/valider
router.patch('/:id/valider', protect, authorize('responsable', 'admin'), async (req, res) => {
  try {
    const p = await Pointage.findByIdAndUpdate(req.params.id,
      { statut: 'valide', validePar: req.user._id, valideAt: new Date(), commentaireRejet: '' },
      { new: true }).populate('user', 'nom email avatar').populate('projet', 'nom');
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
    const p = await Pointage.findByIdAndUpdate(req.params.id,
      { statut: 'rejete', commentaireRejet: commentaire, validePar: req.user._id },
      { new: true }).populate('user', 'nom email avatar').populate('projet', 'nom');
    if (!p) return res.status(404).json({ success: false, message: 'Pointage non trouvé' });
    res.json({ success: true, data: p });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
