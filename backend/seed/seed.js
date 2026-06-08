const dotenv = require('dotenv');
dotenv.config({ path: '../.env' });

const { sequelize, User, Projet, Horaire, Pointage, Tache } = require('../models');

const seed = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ MySQL connecté via Sequelize');

    await sequelize.sync({ force: true });
    console.log('🗑️  Tables vidées et recréées');

    const horaires = await Horaire.bulkCreate([
      { type: 'Administratif', plage: '08:00 – 17:00', heuresParJour: 8 },
      { type: 'Continu', plage: '08:00 – 20:00', heuresParJour: 12 },
      { type: 'Shift', plage: 'Variable (6h–14h / 14h–22h / 22h–6h)', heuresParJour: 8 },
    ]);
    console.log('⏰ Horaires créés');

    const usersData = [
      { nom: 'Ahmed Benali', email: 'ahmed@ocp.ma', password: 'password123', role: 'employe', departement: 'Extraction' },
      { nom: 'Fatima Zahra', email: 'fatima@ocp.ma', password: 'password123', role: 'employe', departement: 'Chimie' },
      { nom: 'Karim Tazi', email: 'karim@ocp.ma', password: 'password123', role: 'employe', departement: 'Logistique' },
      { nom: 'Sara Amrani', email: 'sara@ocp.ma', password: 'password123', role: 'employe', departement: 'IT' },
      { nom: 'Responsable Chef', email: 'resp@ocp.ma', password: 'password123', role: 'responsable', departement: 'Direction' },
    ];
    
    // We create them one by one to trigger beforeSave (bcrypt) hook
    const users = [];
    for (const u of usersData) {
      users.push(await User.create(u));
    }
    console.log('👥 Utilisateurs créés');

    // Create Projets
    const projetsData = [
      { nom: 'Mine Khouribga', description: 'Extraction phosphate zone nord', statut: 'actif', createdBy: users[4].id },
      { nom: 'Usine Ben Guerir', description: 'Traitement et enrichissement', statut: 'actif', createdBy: users[4].id },
      { nom: 'Logistique Export', description: 'Gestion ports et transport', statut: 'actif', createdBy: users[4].id },
      { nom: 'Projet ERP', description: 'Digitalisation des processus', statut: 'actif', createdBy: users[4].id },
      { nom: 'Maintenance Équip.', description: 'Maintenance préventive et corrective', statut: 'actif', createdBy: users[4].id },
    ];
    const projets = await Projet.bulkCreate(projetsData, { validate: true, returning: true });
    
    // Fetch them back to be sure we have the IDs (bulkCreate sometimes needs specific handling for returning IDs in some dialects but returning: true works well or we find them back)
    const dbProjets = await Projet.findAll();
    
    // Create Taches
    await Tache.bulkCreate([
      { projetId: dbProjets[0].id, nom: 'Supervision extraction' },
      { projetId: dbProjets[0].id, nom: 'Contrôle qualité minerai' },
      { projetId: dbProjets[1].id, nom: 'Opération réacteurs' },
      { projetId: dbProjets[1].id, nom: 'Analyse chimique' },
      { projetId: dbProjets[2].id, nom: 'Coordination transport' },
      { projetId: dbProjets[2].id, nom: 'Suivi livraisons' },
      { projetId: dbProjets[3].id, nom: 'Développement modules' },
      { projetId: dbProjets[3].id, nom: 'Tests et validation' },
      { projetId: dbProjets[4].id, nom: 'Inspection équipements' },
      { projetId: dbProjets[4].id, nom: 'Réparations urgentes' },
    ]);
    const dbTaches = await Tache.findAll();
    console.log('📁 Projets et Tâches créés');

    const dates = ['2025-01-20', '2025-01-21', '2025-01-22', '2025-01-23'];
    await Pointage.bulkCreate([
      { UserId: users[0].id, ProjetId: dbProjets[0].id, tacheId: dbTaches.find(t=>t.nom==='Supervision extraction').id, tacheNom: 'Supervision extraction', heureDebut: '08:00', heureFin: '17:00', heures: 9, date: dates[0], horaire: 'Administratif', description: 'Supervision zone A, rapport journalier', statut: 'valide' },
      { UserId: users[0].id, ProjetId: dbProjets[1].id, tacheId: dbTaches.find(t=>t.nom==='Analyse chimique').id, tacheNom: 'Analyse chimique', heureDebut: '08:00', heureFin: '16:00', heures: 8, date: dates[1], horaire: 'Administratif', description: 'Analyses laboratoire, tests phosphates', statut: 'valide' },
      { UserId: users[1].id, ProjetId: dbProjets[2].id, tacheId: dbTaches.find(t=>t.nom==='Coordination transport').id, tacheNom: 'Coordination transport', heureDebut: '06:00', heureFin: '18:00', heures: 12, date: dates[0], horaire: 'Shift', description: 'Coordination transporteurs partenaires', statut: 'soumis' },
      { UserId: users[2].id, ProjetId: dbProjets[3].id, tacheId: dbTaches.find(t=>t.nom==='Développement modules').id, tacheNom: 'Développement modules', heureDebut: '09:00', heureFin: '18:00', heures: 9, date: dates[1], horaire: 'Continu', description: 'Développement module RH et tests', statut: 'soumis' },
      { UserId: users[0].id, ProjetId: dbProjets[4].id, tacheId: dbTaches.find(t=>t.nom==='Inspection équipements').id, tacheNom: 'Inspection équipements', heureDebut: '07:00', heureFin: '15:00', heures: 8, date: dates[2], horaire: 'Shift', description: 'Inspection convoyeurs zone B', statut: 'brouillon' },
      { UserId: users[3].id, ProjetId: dbProjets[3].id, tacheId: dbTaches.find(t=>t.nom==='Tests et validation').id, tacheNom: 'Tests et validation', heureDebut: '08:30', heureFin: '17:30', heures: 9, date: dates[2], horaire: 'Administratif', description: 'Tests recette module comptabilité', statut: 'rejete', commentaireRejet: 'Heures non conformes — corriger la plage horaire' },
      { UserId: users[1].id, ProjetId: dbProjets[0].id, tacheId: dbTaches.find(t=>t.nom==='Contrôle qualité minerai').id, tacheNom: 'Contrôle qualité minerai', heureDebut: '06:00', heureFin: '14:00', heures: 8, date: dates[3], horaire: 'Shift', description: 'Contrôle qualité échantillons lot 47', statut: 'valide' },
      { UserId: users[2].id, ProjetId: dbProjets[2].id, tacheId: dbTaches.find(t=>t.nom==='Suivi livraisons').id, tacheNom: 'Suivi livraisons', heureDebut: '08:00', heureFin: '17:00', heures: 9, date: dates[3], horaire: 'Administratif', description: 'Suivi livraisons port Casablanca', statut: 'soumis' },
    ]);
    console.log('⏱️  Pointages créés');

    console.log('\n✅ Base de données initialisée avec succès !');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Comptes de test :');
    console.log('  Employé     → ahmed@ocp.ma   / password123');
    console.log('  Responsable → resp@ocp.ma    / password123');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    process.exit(0);
  } catch (err) {
    console.error('❌ Erreur seed :', err);
    process.exit(1);
  }
};

seed();
