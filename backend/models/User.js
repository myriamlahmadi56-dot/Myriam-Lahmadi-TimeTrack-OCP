const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema({
  nom: { type: String, required: [true, 'Le nom est requis'], trim: true },
  email: { type: String, required: [true, "L'email est requis"], unique: true, lowercase: true, trim: true },
  password: { type: String, required: [true, 'Le mot de passe est requis'], minlength: 6, select: false },
  role: { type: String, enum: ['employe', 'responsable', 'admin'], default: 'employe' },
  departement: { type: String, required: [true, 'Le département est requis'] },
  avatar: { type: String },
  actif: { type: Boolean, default: true },
}, { timestamps: true });

UserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  if (!this.avatar) {
    this.avatar = this.nom.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
  }
  next();
});

UserSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

UserSchema.methods.getSignedJwtToken = function () {
  const jwt = require('jsonwebtoken');
  return jwt.sign({ id: this._id, role: this.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE });
};

module.exports = mongoose.model('User', UserSchema);
