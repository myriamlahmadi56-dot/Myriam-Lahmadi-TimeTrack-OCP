const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Horaire = sequelize.define('Horaire', {
  type: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  plage: {
    type: DataTypes.STRING,
    allowNull: false
  },
  heuresParJour: {
    type: DataTypes.FLOAT,
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT,
    defaultValue: ''
  }
}, {
  timestamps: true
});

module.exports = Horaire;
