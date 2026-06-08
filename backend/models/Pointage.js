const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Pointage = sequelize.define('Pointage', {
  tacheNom: {
    type: DataTypes.STRING,
    defaultValue: ''
  },
  date: {
    type: DataTypes.DATEONLY,
    allowNull: false,
    validate: {
      notNull: { msg: 'La date est requise' }
    }
  },
  heureDebut: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notNull: { msg: "L'heure de début est requise" }
    }
  },
  heureFin: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notNull: { msg: "L'heure de fin est requise" }
    }
  },
  heures: {
    type: DataTypes.FLOAT,
    allowNull: false,
    validate: {
      min: 0
    }
  },
  horaire: {
    type: DataTypes.ENUM('Administratif', 'Continu', 'Shift'),
    defaultValue: 'Administratif'
  },
  description: {
    type: DataTypes.TEXT,
    defaultValue: ''
  },
  statut: {
    type: DataTypes.ENUM('brouillon', 'soumis', 'valide', 'rejete'),
    defaultValue: 'brouillon'
  },
  commentaireRejet: {
    type: DataTypes.TEXT,
    defaultValue: ''
  },
  valideAt: {
    type: DataTypes.DATE,
    allowNull: true
  }
  // relations: UserId, ProjetId, tacheId, validePar (User) will be added in index.js
}, {
  timestamps: true,
  indexes: [
    { fields: ['UserId', 'date'] },
    { fields: ['statut'] },
    { fields: ['ProjetId'] }
  ]
});

module.exports = Pointage;
