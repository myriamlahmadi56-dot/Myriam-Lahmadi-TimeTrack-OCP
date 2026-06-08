const { DataTypes } = require('sequelize');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { sequelize } = require('../config/db');

const User = sequelize.define('User', {
  nom: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notNull: { msg: 'Le nom est requis' },
      notEmpty: { msg: 'Le nom est requis' }
    }
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: {
      msg: 'Cet email est déjà utilisé'
    },
    validate: {
      notNull: { msg: "L'email est requis" },
      isEmail: { msg: "Format d'email invalide" }
    }
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notNull: { msg: 'Le mot de passe est requis' },
      len: [6, 100]
    }
  },
  role: {
    type: DataTypes.ENUM('employe', 'responsable', 'admin'),
    defaultValue: 'employe'
  },
  departement: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notNull: { msg: 'Le département est requis' }
    }
  },
  avatar: {
    type: DataTypes.STRING,
    allowNull: true
  },
  actif: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  }
}, {
  timestamps: true,
  hooks: {
    beforeSave: async (user, options) => {
      if (user.changed('password')) {
        user.password = await bcrypt.hash(user.password, 12);
      }
      if (!user.avatar && user.nom) {
        user.avatar = user.nom.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
      }
    }
  }
});

// Méthode d'instance pour comparer le mot de passe
User.prototype.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Méthode d'instance pour générer JWT
User.prototype.getSignedJwtToken = function() {
  return jwt.sign({ id: this.id, role: this.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE
  });
};

module.exports = User;
