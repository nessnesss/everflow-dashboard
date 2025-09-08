# Dashboard Everflow - Test d'intégration API

Application web qui consomme l'API Everflow et affiche des graphiques dynamiques basés sur les statistiques de profits.

## Fonctionnalités

- ✅ Connexion à l'API Everflow avec authentification par clé API
- ✅ Interface web avec formulaire de sélection de dates
- ✅ Graphiques dynamiques :
  - Profits par offre
  - Profits par affilié
- ✅ Utilisation de Recharts pour la visualisation
- ✅ Interface responsive avec Tailwind CSS

## Technologies utilisées

- **Frontend** : Next.js 15 + React 19
- **Backend** : API Routes Next.js
- **UI** : shadcn/ui + Tailwind CSS
- **Graphiques** : Recharts
- **API** : Everflow API v1

## Installation et lancement

1. **Cloner le projet**
\`\`\`bash
git clone <repository-url>
cd everflow-dashboard
\`\`\`

2. **Installer les dépendances**
\`\`\`bash
npm install
\`\`\`

3. **Lancer en mode développement**
\`\`\`bash
npm run dev
\`\`\`

4. **Accéder à l'application**
Ouvrir [http://localhost:3000](http://localhost:3000) dans votre navigateur.

## Utilisation

1. Sélectionner une date de début et une date de fin
2. Cliquer sur "Générer les graphiques"
3. Visualiser les profits par offre et par affilié

## Configuration API

La clé API Everflow est configurée directement dans le code (`GbYeyGhASJ6vbpW27nWzbA`).

## Structure du projet

\`\`\`
├── app/
│   ├── api/everflow/route.ts    # API route pour Everflow
│   ├── page.tsx                 # Page principale
│   ├── layout.tsx              # Layout de base
│   └── globals.css             # Styles globaux
├── components/
│   ├── profits-by-offer-chart.tsx      # Graphique profits par offre
│   ├── profits-by-affiliate-chart.tsx  # Graphique profits par affilié
│   └── ui/                     # Composants UI shadcn
└── README.md
\`\`\`

## API Endpoints utilisés

- `GET /affiliates/reporting?group_by=offer_id` - Profits par offre
- `GET /affiliates/reporting?group_by=affiliate_id` - Profits par affilié

## Build et déploiement

\`\`\`bash
npm run build
npm start
