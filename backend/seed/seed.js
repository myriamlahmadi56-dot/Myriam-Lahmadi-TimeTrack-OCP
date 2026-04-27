const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config({ path: '../.env' });

const User = require('../models/User');
const Projet = require('../models/Projet');
const Horaire = require('../models/Horaire');
const Pointage = require('../models/Pointage');

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ MongoDB connecté');

    await Promise.all([User.deleteMany(), Projet.deleteMany(), Horaire.deleteMany(), Pointage.deleteMany()]);
    console.log('🗑️  Collections vidées');

    const horaires = await Horaire.insertMany([
      { type: 'Administratif', plage: '08:00 – 17:00', heuresParJour: 8 },
      { type: 'Continu', plage: '08:00 – 20:00', heuresParJour: 12 },
      { type: 'Shift', plage: 'Variable (6h–14h / 14h–22h / 22h–6h)', heuresParJour: 8 },
    ]);
    console.log('⏰ Horaires créés');

    const users = [];
    const usersData = [
      { nom: 'Ahmed Benali', email: 'ahmed@ocp.ma', password: '123456', role: 'employe', departement: 'Extraction' },
      { nom: 'Fatima Zahra', email: 'fatima@ocp.ma', password: '123456', role: 'employe', departement: 'Chimie' },
      { nom: 'Karim Tazi', email: 'karim@ocp.ma', password: '123456', role: 'employe', departement: 'Logistique' },
      { nom: 'Sara Amrani', email: 'sara@ocp.ma', password: '123456', role: 'employe', departement: 'IT' },
      { nom: 'Responsable Chef', email: 'resp@ocp.ma', password: '123456', role: 'responsable', departement: 'Direction' },
    ];
    for (const u of usersData) users.push(await User.create(u));
    console.log('👥 Utilisateurs créés');

    const projets = await Projet.insertMany([
      { nom: 'Mine Khouribga', description: 'Extraction phosphate zone nord', statut: 'actif', createdBy: users[4]._id,
        taches: [{ nom: 'Supervision extraction' }, { nom: 'Contrôle qualité minerai' }] },
      { nom: 'Usine Ben Guerir', description: 'Traitement et enrichissement', statut: 'actif', createdBy: users[4]._id,
        taches: [{ nom: 'Opération réacteurs' }, { nom: 'Analyse chimique' }] },
      { nom: 'Logistique Export', description: 'Gestion ports et transport', statut: 'actif', createdBy: users[4]._id,
        taches: [{ nom: 'Coordination transport' }, { nom: 'Suivi livraisons' }] },
      { nom: 'Projet ERP', description: 'Digitalisation des processus', statut: 'actif', createdBy: users[4]._id,
        taches: [{ nom: 'Développement modules' }, { nom: 'Tests et validation' }] },
      { nom: 'Maintenance Équip.', description: 'Maintenance préventive et corrective', statut: 'actif', createdBy: users[4]._id,
        taches: [{ nom: 'Inspection équipements' }, { nom: 'Réparations urgentes' }] },
    ]);
    console.log('📁 Projets créés');

    const dates = ['2025-01-20', '2025-01-21', '2025-01-22', '2025-01-23'];
    await Pointage.insertMany([
      { user: users[0]._id, projet: projets[0]._id, tacheNom: 'Supervision extraction', heureDebut: '08:00', heureFin: '17:00', heures: 9, date: new Date(dates[0]), horaire: 'Administratif', description: 'Supervision zone A, rapport journalier', statut: 'valide' },
      { user: users[0]._id, projet: projets[1]._id, tacheNom: 'Analyse chimique', heureDebut: '08:00', heureFin: '16:00', heures: 8, date: new Date(dates[1]), horaire: 'Administratif', description: 'Analyses laboratoire, tests phosphates', statut: 'valide' },
      { user: users[1]._id, projet: projets[2]._id, tacheNom: 'Coordination transport', heureDebut: '06:00', heureFin: '18:00', heures: 12, date: new Date(dates[0]), horaire: 'Shift', description: 'Coordination transporteurs partenaires', statut: 'soumis' },
      { user: users[2]._id, projet: projets[3]._id, tacheNom: 'Développement modules', heureDebut: '09:00', heureFin: '18:00', heures: 9, date: new Date(dates[1]), horaire: 'Continu', description: 'Développement module RH et tests', statut: 'soumis' },
      { user: users[0]._id, projet: projets[4]._id, tacheNom: 'Inspection équipements', heureDebut: '07:00', heureFin: '15:00', heures: 8, date: new Date(dates[2]), horaire: 'Shift', description: 'Inspection convoyeurs zone B', statut: 'brouillon' },
      { user: users[3]._id, projet: projets[3]._id, tacheNom: 'Tests et validation', heureDebut: '08:30', heureFin: '17:30', heures: 9, date: new Date(dates[2]), horaire: 'Administratif', description: 'Tests recette module comptabilité', statut: 'rejete', commentaireRejet: 'Heures non conformes — corriger la plage horaire' },
      { user: users[1]._id, projet: projets[0]._id, tacheNom: 'Contrôle qualité minerai', heureDebut: '06:00', heureFin: '14:00', heures: 8, date: new Date(dates[3]), horaire: 'Shift', description: 'Contrôle qualité échantillons lot 47', statut: 'valide' },
      { user: users[2]._id, projet: projets[2]._id, tacheNom: 'Suivi livraisons', heureDebut: '08:00', heureFin: '17:00', heures: 9, date: new Date(dates[3]), horaire: 'Administratif', description: 'Suivi livraisons port Casablanca', statut: 'soumis' },
    ]);
    console.log('⏱️  Pointages créés');

    console.log('\n✅ Base de données initialisée avec succès !');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Comptes de test :');
    console.log('  Employé     → ahmed@ocp.ma   / 123456');
    console.log('  Responsable → resp@ocp.ma    / 123456');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    process.exit(0);
  } catch (err) {
    console.error('❌ Erreur seed :', err.message);
    process.exit(1);
  }
};

seed();
