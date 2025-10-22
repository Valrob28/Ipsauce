# 🌟 **CRYPTO INFLUENCER VOTING DAPP** - Solana + Next.js 14 + X/Twitter API

Une dApp Solana complète ultra-moderne pour voter sur les meilleurs/pire influenceurs crypto avec une **UI époustouflante**, intégration **X/Twitter API gratuite**, **leaderboard live**, **index Fear & Greed custom** et **température du marché**.

## 🎯 **FONCTIONNALITÉS PRINCIPALES**

### **1. SMART CONTRACTS ANCHOR (Rust)**
- ✅ Programme: "crypto_voting"
- ✅ `initialize()` → Nouvelle période de vote (30 jours)
- ✅ `vote(username: String, category: String, is_best: bool)` → Vote + anti-sybil
- ✅ `get_leaderboard(category: String)` → Top 10 par catégorie
- ✅ `reset_period()` → Admin reset mensuel
- ✅ `emit VoteEvent` → Real-time updates

### **2. INTERFACE UTILISATEUR MODERNE**
- ✅ Design époustouflant avec Tailwind CSS
- ✅ Animations fluides avec Framer Motion
- ✅ Responsive design pour mobile/desktop
- ✅ Thème crypto avec gradients et effets visuels

### **3. INTÉGRATION SOLANA**
- ✅ Wallet Adapter (Phantom, Solflare)
- ✅ Smart contract interaction
- ✅ Transaction signing
- ✅ Real-time event listening

### **4. X/TWITTER API INTÉGRATION**
- ✅ Récupération des données d'influenceurs
- ✅ Calcul de scores d'engagement
- ✅ Métriques de popularité
- ✅ Profils vérifiés

### **5. LEADERBOARD EN TEMPS RÉEL**
- ✅ Classement des meilleurs/pires influenceurs
- ✅ Scores calculés automatiquement
- ✅ Mise à jour en temps réel
- ✅ Statistiques globales

### **6. INDEX FEAR & GREED PERSONNALISÉ**
- ✅ Calcul basé sur plusieurs facteurs
- ✅ Indicateur visuel animé
- ✅ Classification automatique
- ✅ Descriptions contextuelles

### **7. TEMPÉRATURE DU MARCHÉ**
- ✅ Indicateur de température visuel
- ✅ 4 niveaux: Froid, Neutre, Chaud, Brûlant
- ✅ Animations et icônes contextuelles
- ✅ Descriptions explicatives

## 🚀 **INSTALLATION ET DÉMARRAGE**

### **Prérequis**
- Node.js 18+ 
- Rust 1.70+
- Solana CLI 1.16+
- Anchor CLI 0.29+

### **1. Installation des dépendances**
```bash
# Cloner le repository
git clone <repository-url>
cd crypto-influencer-voting-dapp

# Installer les dépendances Node.js
npm install

# Installer Anchor
cargo install --git https://github.com/coral-xyz/anchor avm --locked --force
avm install latest
avm use latest
```

### **2. Configuration de l'environnement**
```bash
# Copier le fichier d'environnement
cp env.example .env.local

# Éditer les variables d'environnement
nano .env.local
```

**Variables d'environnement requises:**
```env
NEXT_PUBLIC_SOLANA_RPC_URL=https://api.devnet.solana.com
NEXT_PUBLIC_PROGRAM_ID=Fg6PaFpoGXkYsidMpWTK6W2BeZ7FEfcYkg476zPFsLnS
NEXT_PUBLIC_TWITTER_BEARER_TOKEN=your_twitter_bearer_token_here
```

### **3. Configuration Solana**
```bash
# Configurer Solana CLI pour devnet
solana config set --url devnet

# Créer un nouveau wallet (optionnel)
solana-keygen new --outfile ~/.config/solana/id.json

# Vérifier le solde
solana balance
```

### **4. Déploiement du smart contract**
```bash
# Construire le programme Anchor
anchor build

# Déployer sur devnet
anchor deploy

# Mettre à jour le PROGRAM_ID dans .env.local avec l'ID généré
```

### **5. Démarrage de l'application**
```bash
# Mode développement
npm run dev

# L'application sera disponible sur http://localhost:3000
```

## 🛠 **STRUCTURE DU PROJET**

```
crypto-influencer-voting-dapp/
├── app/                          # Next.js 14 App Router
│   ├── globals.css              # Styles globaux
│   ├── layout.tsx               # Layout principal
│   └── page.tsx                 # Page d'accueil
├── components/                   # Composants React
│   ├── Header.tsx               # En-tête avec navigation
│   ├── FearGreedIndicator.tsx   # Indicateur Fear & Greed
│   ├── MarketTemperature.tsx    # Température du marché
│   ├── InfluencerCard.tsx       # Carte d'influenceur
│   ├── Leaderboard.tsx          # Classement
│   ├── VotingModal.tsx          # Modal de vote
│   ├── MarketAlerts.tsx         # Alertes du marché
│   ├── WalletProvider.tsx       # Provider Solana Wallet
│   └── QueryProvider.tsx        # Provider React Query
├── lib/                         # Services et utilitaires
│   ├── solana.ts                # Service Solana
│   ├── twitter.ts               # Service Twitter API
│   └── market.ts                # Service données de marché
├── programs/                    # Smart contracts Anchor
│   └── crypto-voting/
│       ├── Cargo.toml           # Configuration Rust
│       └── src/lib.rs           # Code du smart contract
├── Anchor.toml                  # Configuration Anchor
├── package.json                 # Dépendances Node.js
├── tailwind.config.js           # Configuration Tailwind
├── tsconfig.json                # Configuration TypeScript
└── next.config.js               # Configuration Next.js
```

## 🎨 **FONCTIONNALITÉS UI/UX**

### **Design System**
- **Couleurs**: Palette crypto avec gradients
- **Typographie**: Inter font pour la lisibilité
- **Animations**: Framer Motion pour les transitions
- **Responsive**: Mobile-first design

### **Composants Principaux**
- **Header**: Navigation et connexion wallet
- **Hero Section**: Présentation de la dApp
- **Market Overview**: Fear & Greed + Température
- **Influencer Grid**: Cartes d'influenceurs
- **Leaderboard**: Classement en temps réel
- **Voting Modal**: Interface de vote
- **Market Alerts**: Alertes du marché

## 🔧 **API ET INTÉGRATIONS**

### **Solana Blockchain**
- **RPC**: Devnet par défaut, configurable
- **Wallets**: Phantom, Solflare supportés
- **Smart Contract**: Programme Anchor déployé
- **Events**: Écoute en temps réel des votes

### **Twitter API v2**
- **Bearer Token**: Authentification OAuth 2.0
- **Endpoints**: Users, Tweets, Metrics
- **Rate Limiting**: Gestion automatique
- **Caching**: React Query pour l'optimisation

### **Market Data**
- **Fear & Greed**: Calcul personnalisé
- **Temperature**: Indicateur de marché
- **Alerts**: Système d'alertes en temps réel

## 🚀 **DÉPLOIEMENT**

### **Développement**
```bash
npm run dev
```

### **Production**
```bash
npm run build
npm run start
```

### **Déploiement Vercel**
```bash
# Installer Vercel CLI
npm i -g vercel

# Déployer
vercel

# Variables d'environnement sur Vercel
vercel env add NEXT_PUBLIC_SOLANA_RPC_URL
vercel env add NEXT_PUBLIC_PROGRAM_ID
vercel env add NEXT_PUBLIC_TWITTER_BEARER_TOKEN
```

## 🧪 **TESTING**

### **Tests du Smart Contract**
```bash
# Tests Anchor
anchor test

# Tests unitaires
cargo test
```

### **Tests Frontend**
```bash
# Tests Jest
npm test

# Tests E2E avec Playwright
npm run test:e2e
```

## 📊 **MÉTRIQUES ET ANALYTICS**

### **Données Trackées**
- Votes par influenceur
- Catégories populaires
- Engagement utilisateur
- Performance du marché

### **Dashboard Admin**
- Statistiques de vote
- Gestion des périodes
- Modération des votes

## 🔒 **SÉCURITÉ**

### **Smart Contract**
- Protection anti-sybil
- Validation des votes
- Gestion des permissions
- Événements audités

### **Frontend**
- Validation des inputs
- Gestion des erreurs
- Protection CSRF
- HTTPS obligatoire

## 🤝 **CONTRIBUTION**

1. Fork le projet
2. Créer une branche feature
3. Commiter les changements
4. Push vers la branche
5. Ouvrir une Pull Request

## 📄 **LICENCE**

MIT License - Voir le fichier LICENSE pour plus de détails.

## 🆘 **SUPPORT**

- **Documentation**: [Wiki du projet]
- **Issues**: [GitHub Issues]
- **Discord**: [Serveur communautaire]
- **Email**: support@cryptovote.app

---

**Créé avec ❤️ par l'équipe CryptoVote**


