// Configuration des influenceurs crypto - MISE À JOUR FACILE
// Ajoutez simplement les usernames X/Twitter ici

export const CRYPTO_INFLUENCERS = [
  // Liste vide - ajoutez vos influenceurs via l'interface ou ici :
  // 'votre_influenceur_1',
  // 'votre_influenceur_2',
  // 'votre_influenceur_3',
]

// Catégories d'influenceurs
export const INFLUENCER_CATEGORIES = {
  FOUNDERS: [
    'VitalikButerin',
    'cz_binance',
    'brian_armstrong',
    'rogerkver',
  ],
  INVESTORS: [
    'naval',
    'APompliano',
    'michael_saylor',
    'balajis',
  ],
  EDUCATORS: [
    'aantonop',
    'ErikVoorhees',
  ],
  CELEBRITIES: [
    'elonmusk',
    'justinsuntron',
  ]
}

// Configuration des scores par catégorie
export const SCORE_WEIGHTS = {
  FOUNDERS: {
    engagement: 0.3,
    influence: 0.4,
    activity: 0.2,
    credibility: 0.1
  },
  INVESTORS: {
    engagement: 0.4,
    influence: 0.3,
    activity: 0.2,
    credibility: 0.1
  },
  EDUCATORS: {
    engagement: 0.2,
    influence: 0.3,
    activity: 0.3,
    credibility: 0.2
  },
  CELEBRITIES: {
    engagement: 0.5,
    influence: 0.3,
    activity: 0.1,
    credibility: 0.1
  }
}

// Fonction pour ajouter de nouveaux influenceurs
export function addInfluencers(usernames: string[]): void {
  console.log('🎯 Ajout de nouveaux influenceurs:', usernames)
  
  // Ici vous pouvez ajouter la logique pour sauvegarder
  // les nouveaux influenceurs dans une base de données
  // ou un fichier de configuration
  
  usernames.forEach(username => {
    if (!CRYPTO_INFLUENCERS.includes(username)) {
      CRYPTO_INFLUENCERS.push(username)
      console.log(`✅ Ajouté: @${username}`)
    } else {
      console.log(`⚠️  Déjà présent: @${username}`)
    }
  })
}

// Fonction pour obtenir la catégorie d'un influenceur
export function getInfluencerCategory(username: string): string {
  for (const [category, usernames] of Object.entries(INFLUENCER_CATEGORIES)) {
    if (usernames.includes(username)) {
      return category
    }
  }
  return 'OTHER'
}

// Fonction pour obtenir les poids de score d'un influenceur
export function getScoreWeights(username: string) {
  const category = getInfluencerCategory(username)
  return SCORE_WEIGHTS[category as keyof typeof SCORE_WEIGHTS] || SCORE_WEIGHTS.FOUNDERS
}

