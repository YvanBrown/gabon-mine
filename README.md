# 🏔️ Plateforme d'Exploration Minière

Une plateforme web moderne et interactive pour l'exploration et la gestion des ressources minières, intégrant des technologies de cartographie avancées et la blockchain.

## 🚀 Fonctionnalités Principales

### 📍 Cartographie Interactive (WebGIS)
- Carte interactive avec localisation des gisements miniers
- Visualisation des données géologiques en temps réel
- Interface utilisateur intuitive pour l'exploration

### 📊 Tableaux de Bord
- Statistiques en temps réel des activités minières
- Indices de marché des matières premières avec défilement automatique
- Métriques de performance et analytics

### 🔗 Intégration Blockchain
- **Certificats**: Gestion des certificats d'authenticité des ressources
- **Transactions**: Suivi transparent des transactions minières
- Traçabilité complète de la chaîne d'approvisionnement

### 🏗️ Infrastructure
- Cartographie des infrastructures minières
- Gestion des équipements et installations
- Planification des opérations

### 💬 Assistant IA (LovaBot)
- Chat bot intelligent pour assistance
- Réponses automatisées aux questions fréquentes
- Support utilisateur en temps réel

## 🛠️ Technologies Utilisées

### Frontend
- **React 18** avec TypeScript
- **Vite** pour le build ultra-rapide
- **Tailwind CSS** pour le design responsive
- **Framer Motion** pour les animations fluides
- **React Router** pour la navigation

### Cartographie
- **Leaflet** pour les cartes interactives
- **React Leaflet** pour l'intégration React

### UI/UX
- **shadcn/ui** pour les composants
- **Radix UI** pour l'accessibilité
- **Lucide React** pour les icônes

### État et Données
- **TanStack Query** pour la gestion des données
- **React Hook Form** pour les formulaires
- **Zod** pour la validation

### Backend
- **Supabase** pour la base de données et l'authentification

## 🚀 Installation et Démarrage

### Prérequis
- Node.js (version 18 ou supérieure)
- npm ou yarn

### Installation
```bash
# Cloner le repository
git clone <YOUR_GIT_URL>

# Naviguer dans le dossier
cd mining-exploration-platform

# Installer les dépendances
npm install

# Démarrer le serveur de développement
npm run dev
```

### Scripts Disponibles
```bash
# Développement
npm run dev

# Build de production
npm run build

# Prévisualisation du build
npm run preview

# Linting
npm run lint
```

## 📁 Structure du Projet

```
src/
├── components/           # Composants réutilisables
│   ├── animations/      # Composants d'animation
│   ├── chatbox/         # LovaBot et chat
│   ├── layout/          # Navigation et layout
│   ├── ui/              # Composants UI (shadcn)
│   └── webgis/          # Composants cartographiques
├── pages/               # Pages de l'application
│   ├── blockchain/      # Pages blockchain
│   ├── Contact.tsx      # Page contact
│   ├── Deposits.tsx     # Gisements
│   ├── FAQ.tsx          # Questions fréquentes
│   ├── Infrastructure.tsx
│   ├── Index.tsx        # Page d'accueil
│   └── WebGISMap.tsx    # Carte principale
├── hooks/               # Hooks personnalisés
├── lib/                 # Utilitaires et données mock
└── assets/              # Images et ressources
```

## 🎯 Pages et Routes

- `/` - Page d'accueil avec présentation des fonctionnalités
- `/map` - Carte interactive WebGIS
- `/deposits` - Gestion des gisements miniers
- `/blockchain/certificates` - Certificats blockchain
- `/blockchain/transactions` - Transactions blockchain
- `/infrastructure` - Infrastructure minière
- `/contact` - Formulaire de contact
- `/faq` - Questions fréquemment posées

## 🎨 Design System

Le projet utilise un système de design cohérent basé sur :
- **Tokens de couleur** sémantiques dans `index.css`
- **Configuration Tailwind** personnalisée
- **Composants** réutilisables avec variants
- **Animations** fluides avec Framer Motion
- **Mode sombre/clair** automatique

## 🚀 Déploiement

### Via Lovable (Recommandé)
1. Ouvrir [Lovable](https://lovable.dev/projects/3cf8d0f8-bf76-44ed-b082-ea6e8561e78e)
2. Cliquer sur "Share" → "Publish"
3. Votre application sera déployée automatiquement

### Domaine Personnalisé
Pour connecter un domaine personnalisé :
1. Aller dans Project > Settings > Domains
2. Cliquer sur "Connect Domain"
3. Suivre les instructions de configuration DNS

## 📧 Support et Contact

Pour toute question ou assistance :
- Utiliser le LovaBot intégré dans l'application
- Consulter la page FAQ
- Contacter l'équipe via la page Contact

## 📄 Licence

Ce projet est développé avec Lovable - Une plateforme moderne pour créer des applications web interactives.

---

**Développé avec ❤️ par Lovable**

## API Backend Shared (Vitrine + Dashboard)

Le frontend consomme maintenant une couche API commune vers `https://api.ogoouedigital.tech`.

### Variables d'environnement

Copier `.env.example` vers `.env` puis renseigner:

```bash
VITE_API_BASE_URL=/backend
VITE_API_BASE_URL_DEV=/backend
VITE_API_PROXY_TARGET=https://api.ogoouedigital.tech
VITE_API_CONTACT_ENDPOINT=/api/contact/submit
VITE_API_OPERATORS_ENDPOINT=/operators/
VITE_API_PERMITS_ENDPOINT=/permits/
VITE_API_MOCK_FALLBACK=false
BACKEND_API_BASE_URL=https://api.ogoouedigital.tech
BACKEND_API_TOKEN=<token_serveur_vercel>
```

### Notes

- Les endpoints `/api/deposits/`, `/api/transactions/`, `/api/layers/` demandent une authentification.
- Les endpoints operateurs/permis sont configurables via `VITE_API_OPERATORS_ENDPOINT` et `VITE_API_PERMITS_ENDPOINT`.
- Le formulaire `Contact` envoie maintenant vers `VITE_API_CONTACT_ENDPOINT` (par defaut: `/api/contact/submit`).
- En production Vercel, le frontend appelle `/backend/*` et le token est injecte cote serveur via `BACKEND_API_TOKEN`.
- En local, `VITE_API_BASE_URL_DEV=/backend` permet de passer par le proxy Vite et eviter le blocage CORS.
- En production, le fallback mock est desactive par defaut pour eviter d'afficher des donnees locales obsoletes.
- Activer explicitement `VITE_API_MOCK_FALLBACK=true` uniquement pour du debug local.
