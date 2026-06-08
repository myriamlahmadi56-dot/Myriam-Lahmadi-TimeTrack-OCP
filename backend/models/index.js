const { sequelize } = require('../config/db');

const User = require('./User');
const Projet = require('./Projet');
const Tache = require('./Tache');
const Pointage = require('./Pointage');
const Horaire = require('./Horaire');

// Relations

// 1. Projet -> User (CreatedBy)
Projet.belongsTo(User, { as: 'creator', foreignKey: 'createdBy' });
User.hasMany(Projet, { foreignKey: 'createdBy' });

// 2. Projet -> Tache (One-to-Many)
Tache.belongsTo(Projet, { foreignKey: 'projetId', onDelete: 'CASCADE' });
Projet.hasMany(Tache, { foreignKey: 'projetId' });

// 3. Pointage -> User
Pointage.belongsTo(User, { as: 'employe', foreignKey: 'UserId' });
User.hasMany(Pointage, { foreignKey: 'UserId' });

// 4. Pointage -> Projet
Pointage.belongsTo(Projet, { foreignKey: 'ProjetId' });
Projet.hasMany(Pointage, { foreignKey: 'ProjetId' });

// 5. Pointage -> Tache
Pointage.belongsTo(Tache, { foreignKey: 'tacheId' });
Tache.hasMany(Pointage, { foreignKey: 'tacheId' });

// 6. Pointage -> User (ValidePar)
Pointage.belongsTo(User, { as: 'validateur', foreignKey: 'validePar' });

module.exports = {
  sequelize,
  User,
  Projet,
  Tache,
  Pointage,
  Horaire
};
