# Dashboard Everflow - Test d'intégration API

Application web qui consomme l'API Everflow et affiche des graphiques dynamiques basés sur les statistiques de profits.

## Fonctionnalités

- ✅ Connexion à l'API Everflow avec authentification par clé API
- ✅ Interface web avec formulaire de sélection de dates
- ✅ Graphiques dynamiques :
  - Profits par offre (Top 10)
  - Profits par affilié (Top 10)
- ✅ Utilisation de Recharts pour la visualisation
- ✅ Interface responsive avec Tailwind CSS
- ✅ Gestion d'erreurs et validation des données

## Technologies utilisées

- **Frontend** : Next.js 15 + React 19
- **Backend** : API Routes Next.js
- **UI** : shadcn/ui + Tailwind CSS
- **Graphiques** : Recharts
- **API** : Everflow API v1

## Installation et lancement

1. **Cloner le projet**
```bash
git clone <repository-url>
cd everflow-dashboard
```

2. **Installer les dépendances**
```bash
npm install
```

3. **Lancer en mode développement**
```bash
npm run dev
```

4. **Accéder à l'application**
Ouvrir [http://localhost:3000](http://localhost:3000) dans votre navigateur.

## Utilisation

1. Sélectionner une date de début et une date de fin (format YYYY-MM-DD)
2. Cliquer sur "Générer les graphiques"
3. Visualiser les profits par offre et par affilié dans les graphiques interactifs

## Configuration API

La clé API Everflow est configurée directement dans le code (`GbYeyGhASJ6vbpW27nWzbA`).

**Base URL** : `https://api.eflow.team/v1`

## Structure du projet

```
├── app/
│   ├── api/
│   │   └── everflow/
│   │       └── route.ts        # API route pour Everflow
│   ├── page.tsx                # Page principale
│   ├── layout.tsx              # Layout de base
│   └── globals.css             # Styles globaux
├── components/
│   ├── profits-by-offer-chart.tsx      # Graphique profits par offre
│   ├── profits-by-affiliate-chart.tsx  # Graphique profits par affilié
│   └── ui/                     # Composants UI shadcn
└── README.md
```

## API Endpoints utilisés

- `POST /networks/reporting/entity/table` - Récupération des données de reporting
  - Avec `columns: [{ column: "offer" }]` pour les profits par offre
  - Avec `columns: [{ column: "affiliate" }]` pour les profits par affilié

## Fonctionnalités API

- **Validation des dates** : Format YYYY-MM-DD requis
- **Appels parallèles** : Optimisation des performances
- **Gestion d'erreurs** : Messages détaillés en cas de problème
- **Tri automatique** : Affichage des Top 10 par profit décroissant
- **Métadonnées** : Informations sur l'état des données (complètes/incomplètes)

## Endpoints de votre application

- `POST /api/everflow` - Récupération des statistiques avec dates
  ```json
  {
    "startDate": "2025-09-01",
    "endDate": "2025-09-08"
  }
  ```
- `GET /api/everflow` - Test de connexion et santé de l'API Everflow

## Build et déploiement

```bash
npm run build
npm start
```

## Test de l'API

Pour tester la connexion API :
```bash
curl http://localhost:3000/api/everflow
```

Pour récupérer des données :
```bash
curl -X POST http://localhost:3000/api/everflow \
  -H "Content-Type: application/json" \
  -d '{"startDate": "2025-09-01", "endDate": "2025-09-08"}'
```
