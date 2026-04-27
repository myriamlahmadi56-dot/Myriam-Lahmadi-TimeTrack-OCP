const mongoose = require('mongoose');

const PointageSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  projet: { type: mongoose.Schema.Types.ObjectId, ref: 'Projet', required: true },
  tacheId: { type: mongoose.Schema.Types.ObjectId },
  tacheNom: { type: String, default: '' },
  date: { type: Date, required: [true, 'La date est requise'] },
  heureDebut: { type: String, required: [true, "L'heure de début est requise"] },
  heureFin: { type: String, required: [true, "L'heure de fin est requise"] },
  heures: { type: Number, required: true, min: 0 },
  horaire: { type: String, enum: ['Administratif', 'Continu', 'Shift'], default: 'Administratif' },
  description: { type: String, default: '' },
  statut: { type: String, enum: ['brouillon', 'soumis', 'valide', 'rejete'], default: 'brouillon' },
  commentaireRejet: { type: String, default: '' },
  validePar: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  valideAt: { type: Date },
}, { timestamps: true });

PointageSchema.index({ user: 1, date: -1 });
PointageSchema.index({ statut: 1 });
PointageSchema.index({ projet: 1 });

module.exports = mongoose.model('Pointage', PointageSchema);
