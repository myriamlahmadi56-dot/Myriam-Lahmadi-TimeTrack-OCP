const mongoose = require('mongoose');

const HoraireSchema = new mongoose.Schema({
  type: { type: String, required: true, unique: true },
  plage: { type: String, required: true },
  heuresParJour: { type: Number, required: true },
  description: { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('Horaire', HoraireSchema);
