#!/bin/bash

# Script de déploiement pour Crypto Influencer Voting DApp
# Usage: ./scripts/deploy.sh [devnet|mainnet]

set -e

NETWORK=${1:-devnet}
PROGRAM_ID=""

echo "🚀 Déploiement de la dApp Crypto Influencer Voting sur $NETWORK"

# Vérifier les prérequis
echo "📋 Vérification des prérequis..."

if ! command -v solana &> /dev/null; then
    echo "❌ Solana CLI n'est pas installé"
    exit 1
fi

if ! command -v anchor &> /dev/null; then
    echo "❌ Anchor CLI n'est pas installé"
    exit 1
fi

if ! command -v npm &> /dev/null; then
    echo "❌ Node.js/npm n'est pas installé"
    exit 1
fi

echo "✅ Tous les prérequis sont installés"

# Configuration du réseau
echo "🔧 Configuration du réseau $NETWORK..."

if [ "$NETWORK" = "mainnet" ]; then
    solana config set --url mainnet-beta
    echo "⚠️  ATTENTION: Déploiement sur MAINNET"
    read -p "Êtes-vous sûr de vouloir continuer? (y/N): " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        echo "❌ Déploiement annulé"
        exit 1
    fi
else
    solana config set --url devnet
fi

# Vérifier le wallet
echo "🔑 Vérification du wallet..."
WALLET_PATH=$(solana config get | grep "Keypair Path" | cut -d: -f2 | xargs)
if [ ! -f "$WALLET_PATH" ]; then
    echo "❌ Wallet non trouvé à $WALLET_PATH"
    echo "💡 Créez un wallet avec: solana-keygen new"
    exit 1
fi

# Vérifier le solde
BALANCE=$(solana balance | cut -d' ' -f1)
echo "💰 Solde actuel: $BALANCE SOL"

if (( $(echo "$BALANCE < 1.0" | bc -l) )); then
    echo "⚠️  Solde faible. Airdrop recommandé pour devnet"
    if [ "$NETWORK" = "devnet" ]; then
        echo "🪂 Demande d'airdrop..."
        solana airdrop 2
    fi
fi

# Installation des dépendances
echo "📦 Installation des dépendances..."
npm install

# Build du smart contract
echo "🔨 Construction du smart contract..."
anchor build

# Déploiement
echo "🚀 Déploiement du programme..."
anchor deploy --provider.cluster $NETWORK

# Récupérer le PROGRAM_ID
PROGRAM_ID=$(solana address -k target/deploy/crypto_voting-keypair.json)
echo "📋 PROGRAM_ID: $PROGRAM_ID"

# Mise à jour du fichier .env.local
echo "📝 Mise à jour de la configuration..."
if [ -f ".env.local" ]; then
    sed -i.bak "s/NEXT_PUBLIC_PROGRAM_ID=.*/NEXT_PUBLIC_PROGRAM_ID=$PROGRAM_ID/" .env.local
else
    echo "NEXT_PUBLIC_PROGRAM_ID=$PROGRAM_ID" > .env.local
    echo "NEXT_PUBLIC_SOLANA_RPC_URL=https://api.$NETWORK.solana.com" >> .env.local
    echo "NEXT_PUBLIC_TWITTER_BEARER_TOKEN=your_twitter_bearer_token_here" >> .env.local
fi

# Build de l'application
echo "🏗️  Construction de l'application Next.js..."
npm run build

echo "✅ Déploiement terminé avec succès!"
echo ""
echo "📋 Informations de déploiement:"
echo "   - Réseau: $NETWORK"
echo "   - PROGRAM_ID: $PROGRAM_ID"
echo "   - RPC URL: https://api.$NETWORK.solana.com"
echo ""
echo "🚀 Pour démarrer l'application:"
echo "   npm run start"
echo ""
echo "🌐 Pour déployer sur Vercel:"
echo "   vercel --prod"
echo ""
echo "📝 N'oubliez pas de configurer vos variables d'environnement sur Vercel!"


