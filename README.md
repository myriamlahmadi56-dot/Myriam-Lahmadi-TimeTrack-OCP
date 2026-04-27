# TimeTrack OCP

Plateforme de gestion et d'analyse des heures — Stack MERN (MongoDB · Express · React · Node.js)

---

## Structure du projet

```
timetrack-ocp/
├── server/                  ← Backend Node.js / Express
│   ├── config/
│   │   └── db.js            ← Connexion MongoDB
│   ├── middleware/
│   │   └── auth.js          ← Middleware JWT + RBAC
│   ├── models/
│   │   ├── User.js
│   │   ├── Projet.js
│   │   ├── Pointage.js
│   │   └── Horaire.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── users.js
│   │   ├── projets.js
│   │   ├── pointages.js
│   │   ├── dashboard.js
│   │   └── horaires.js
│   ├── seed/
│   │   └── seed.js          ← Données de démonstration
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
└── client/                  ← Frontend React / Vite
    ├── src/
    │   ├── components/
    │   │   ├── Icon.jsx
    │   │   ├── Layout.jsx   ← Sidebar + Topbar + Outlet
    │   │   └── Modal.jsx
    │   ├── context/
    │   │   └── AuthContext.jsx
    │   ├── pages/
    │   │   ├── Login.jsx
    │   │   ├── Dashboard.jsx
    │   │   ├── Pointage.jsx
    │   │   ├── Historique.jsx
    │   │   ├── Validation.jsx
    │   │   ├── Rapports.jsx
    │   │   └── Gestion.jsx
    │   ├── services/
    │   │   └── api.js       ← Axios + intercepteurs JWT
    │   ├── utils/
    │   │   └── helpers.jsx
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── index.html
    ├── package.json
    └── vite.config.js
```

---

## Prérequis

- **Node.js** v18+
- **MongoDB** (local ou [MongoDB Atlas](https://www.mongodb.com/cloud/atlas))
- **npm** ou **yarn**

---

## Installation

### 1 — Cloner et installer les dépendances

```bash
# Backend
cd server
cp .env.example .env          # Copier et éditer les variables d'environnement
npm install

# Frontend
cd ../client
npm install
```

### 2 — Configurer le fichier `.env`

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/timetrack_ocp
JWT_SECRET=changez_ce_secret_en_production
JWT_EXPIRE=7d
NODE_ENV=development
```

### 3 — Peupler la base de données (optionnel)

```bash
cd server
npm run seed
```

Cela crée 5 utilisateurs, 5 projets, 3 types d'horaires et 8 pointages de démonstration.

**Comptes de test :**
| Rôle | Email | Mot de passe |
|------|-------|-------------|
| Employé | ahmed@ocp.ma | 123456 |
| Responsable | resp@ocp.ma | 123456 |

### 4 — Lancer le projet

```bash
# Terminal 1 — Backend
cd server
npm run dev        # démarre sur http://localhost:5000

# Terminal 2 — Frontend
cd client
npm run dev        # démarre sur http://localhost:5173
```

Ouvrez [http://localhost:5173](http://localhost:5173) dans votre navigateur.

---

## API Endpoints

### Auth
| Méthode | Route | Description |
|---------|-------|-------------|
| POST | `/api/auth/register` | Inscription |
| POST | `/api/auth/login` | Connexion → retourne JWT |
| GET | `/api/auth/me` | Profil connecté |

### Pointages
| Méthode | Route | Description |
|---------|-------|-------------|
| GET | `/api/pointages` | Liste (filtre auto par rôle) |
| POST | `/api/pointages` | Créer un pointage |
| PUT | `/api/pointages/:id` | Modifier |
| DELETE | `/api/pointages/:id` | Supprimer |
| PATCH | `/api/pointages/:id/valider` | Valider (responsable) |
| PATCH | `/api/pointages/:id/rejeter` | Rejeter avec commentaire |

### Projets
| Méthode | Route | Description |
|---------|-------|-------------|
| GET | `/api/projets` | Liste des projets |
| POST | `/api/projets` | Créer (responsable) |
| PUT | `/api/projets/:id` | Modifier |
| DELETE | `/api/projets/:id` | Supprimer |
| POST | `/api/projets/:id/taches` | Ajouter une tâche |

### Dashboard
| Méthode | Route | Description |
|---------|-------|-------------|
| GET | `/api/dashboard/employe` | Stats personnelles |
| GET | `/api/dashboard/responsable` | Stats globales |

---

## Fonctionnalités

### Côté Employé
- ✅ Authentification (inscription / connexion JWT)
- ✅ Saisie des heures avec calcul automatique de la durée
- ✅ Sélection projet → tâche (filtrage en cascade)
- ✅ 3 types d'horaires : Administratif, Continu, Shift
- ✅ Sauvegarde en brouillon ou soumission directe
- ✅ Historique avec filtres par statut
- ✅ Dashboard personnel avec graphique hebdomadaire

### Côté Responsable
- ✅ Dashboard global avec alertes de validation
- ✅ Liste des feuilles en attente avec approbation/rejet
- ✅ Commentaire obligatoire en cas de rejet
- ✅ Rapports graphiques (donut par projet, barres par employé)
- ✅ Tendance hebdomadaire
- ✅ CRUD utilisateurs et projets

---

## Technologies

| Couche | Technologie |
|--------|-------------|
| Backend | Node.js + Express.js |
| Base de données | MongoDB + Mongoose |
| Authentification | JWT (JSON Web Tokens) |
| Frontend | React 18 + Vite |
| Routing | React Router v6 |
| HTTP Client | Axios |
| Graphiques | Chart.js + react-chartjs-2 |
| Styles | CSS custom (charte OCP) |

---

## Charte graphique OCP

- **Vert OCP** `#2ECC71` — actions principales, validations
- **Bleu Nuit** `#2C3E50` — sidebar, navigation
- **Gris Clair** `#F4F6F7` — arrière-plan des pages

---

## Développement

```bash
# Linter (si configuré)
npm run lint

# Build production (frontend)
cd client && npm run build
```

---

*Projet réalisé dans le cadre d'un stage à OCP Group — ISTA NTIC*
