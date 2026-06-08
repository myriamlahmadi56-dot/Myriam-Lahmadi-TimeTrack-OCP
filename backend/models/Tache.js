const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Tache = sequelize.define('Tache', {
  nom: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notNull: { msg: 'Le nom de la tâche est requis' },
      notEmpty: { msg: 'Le nom de la tâche est requis' }
    }
  },
  description: {
    type: DataTypes.TEXT,
    defaultValue: ''
  }
  // ProjetId relation will be defined in index.js
}, {
  timestamps: true
});

module.exports = Tache;
