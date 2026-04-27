const mongoose = require('mongoose');

const TacheSchema = new mongoose.Schema({
  nom: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
});

const ProjetSchema = new mongoose.Schema({
  nom: { type: String, required: [true, 'Le nom du projet est requis'], trim: true },
  description: { type: String, default: '' },
  statut: { type: String, enum: ['actif', 'archive', 'termine'], default: 'actif' },
  taches: [TacheSchema],
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

module.exports = mongoose.model('Projet', ProjetSchema);
