const express = require('express');
const router = express.Router();
const { Pointage, User, Projet } = require('../models');
const { protect, authorize } = require('../middleware/auth');
const { Op } = require('sequelize');

// GET /api/dashboard/employe — stats pour un employé
router.get('/employe', protect, async (req, res) => {
  try {
    const now = new Date();
    const firstOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const allMine = await Pointage.findAll({ where: { UserId: req.user.id } });
    const thisMes = allMine.filter(p => new Date(p.date) >= firstOfMonth);

    const totalHeures = thisMes.reduce((s, p) => s + p.heures, 0);
    const statuts = { valide: 0, soumis: 0, rejete: 0, brouillon: 0 };
    allMine.forEach(p => { if (statuts[p.statut] !== undefined) statuts[p.statut]++; });

    // Heures par jour (7 derniers jours)
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const h = allMine.filter(p => new Date(p.date).toISOString().split('T')[0] === dateStr)
                       .reduce((s, p) => s + p.heures, 0);
      days.push({ date: dateStr, heures: h, label: d.toLocaleDateString('fr-FR', { weekday: 'short' }) });
    }

    const recent = await Pointage.findAll({
      where: { UserId: req.user.id },
      order: [['date', 'DESC']],
      limit: 5,
      include: [{ model: Projet, attributes: ['id', 'nom'] }]
    });

    res.json({ success: true, data: { totalHeures, statuts, days, recent } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/dashboard/responsable — stats globales
router.get('/responsable', protect, authorize('responsable', 'admin'), async (req, res) => {
  try {
    const allPoints = await Pointage.findAll({
      include: [
        { model: User, as: 'employe', attributes: ['id', 'nom', 'departement'] },
        { model: Projet, attributes: ['id', 'nom'] }
      ]
    });

    const totalHeures = allPoints.reduce((s, p) => s + p.heures, 0);
    const pending = allPoints.filter(p => p.statut === 'soumis').length;
    const valH = allPoints.filter(p => p.statut === 'valide').reduce((s, p) => s + p.heures, 0);
    const empCount = await User.count({ where: { role: 'employe' } });

    // Heures par projet
    const byProjet = {};
    allPoints.forEach(p => {
      const nom = p.Projet?.nom || 'Autre';
      byProjet[nom] = (byProjet[nom] || 0) + p.heures;
    });

    // Heures par employé
    const byEmploye = {};
    allPoints.forEach(p => {
      const nom = p.employe?.nom || 'Inconnu';
      byEmploye[nom] = (byEmploye[nom] || 0) + p.heures;
    });

    // Heures par semaine (4 dernières semaines)
    const weeks = [];
    for (let i = 3; i >= 0; i--) {
      const start = new Date(); start.setDate(start.getDate() - i * 7 - 6);
      const end = new Date(); end.setDate(end.getDate() - i * 7);
      const h = allPoints.filter(p => new Date(p.date) >= start && new Date(p.date) <= end)
                         .reduce((s, p) => s + p.heures, 0);
      weeks.push({ label: `S-${i === 0 ? 'actuelle' : i}`, heures: Math.round(h) });
    }

    res.json({ success: true, data: { totalHeures, pending, valH, empCount, byProjet, byEmploye, weeks } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
