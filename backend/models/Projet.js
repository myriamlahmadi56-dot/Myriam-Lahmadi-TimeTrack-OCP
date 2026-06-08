const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Projet = sequelize.define('Projet', {
  nom: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notNull: { msg: 'Le nom du projet est requis' },
      notEmpty: { msg: 'Le nom du projet est requis' }
    }
  },
  description: {
    type: DataTypes.TEXT,
    defaultValue: ''
  },
  statut: {
    type: DataTypes.ENUM('actif', 'archive', 'termine'),
    defaultValue: 'actif'
  }
  // createdBy relation will be defined in index.js
}, {
  timestamps: true
});

module.exports = Projet;
