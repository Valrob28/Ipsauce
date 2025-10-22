import { TwitterApi } from 'twitter-api-v2'
import { CRYPTO_INFLUENCERS, addInfluencers, getScoreWeights } from './influencers-config'
import { fetchUserFromNitter } from './twitter-nitter'
import { twitterAPIService } from './twitter-api-io'

export interface TwitterUser {
  id: string
  username: string
  name: string
  description: string
  profile_image_url: string
  public_metrics: {
    followers_count: number
    following_count: number
    tweet_count: number
    listed_count: number
  }
  verified: boolean
}

export interface Tweet {
  id: string
  text: string
  created_at: string
  public_metrics: {
    retweet_count: number
    like_count: number
    reply_count: number
    quote_count: number
  }
  author_id: string
}

export class TwitterService {
  private client: TwitterApi
  private isDemo: boolean

  constructor() {
    const token = process.env.NEXT_PUBLIC_TWITTER_BEARER_TOKEN || ''
    this.isDemo = token === 'demo_token_for_local_development' || !token
    this.client = new TwitterApi(token)
  }

  async getUserByUsername(username: string): Promise<TwitterUser | null> {
    if (this.isDemo) {
      // Données de démonstration pour le développement local
      return {
        id: `demo_${username}`,
        username: username,
        name: username.charAt(0).toUpperCase() + username.slice(1),
        description: `Influenceur crypto populaire - ${username}`,
        profile_image_url: `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`,
        public_metrics: {
          followers_count: Math.floor(Math.random() * 1000000) + 100000,
          following_count: Math.floor(Math.random() * 1000) + 100,
          tweet_count: Math.floor(Math.random() * 10000) + 1000,
          listed_count: Math.floor(Math.random() * 100) + 10
        },
        verified: Math.random() > 0.5
      }
    }

    // Priorité 1: TwitterAPI.io (plus fiable)
    try {
      const user = await twitterAPIService.getUserWithLastTweet(username)
      if (user) {
        console.log(`✅ Récupéré via TwitterAPI.io: @${username}`)
        return user as TwitterUser
      }
    } catch (error) {
      console.warn(`TwitterAPI.io échoué pour ${username}:`, error)
    }

    // Priorité 2: API X officielle si token
    try {
      if (!this.isDemo) {
        const user = await this.client.v2.userByUsername(username, {
          'user.fields': ['public_metrics', 'verified', 'description', 'profile_image_url']
        })
        console.log(`✅ Récupéré via API X officielle: @${username}`)
        return user.data as TwitterUser
      }
    } catch (error) {
      console.warn(`API X officielle échoué pour ${username}:`, error)
    }

    // Priorité 3: Fallback Nitter
    try {
      const data = await fetchUserFromNitter(username)
      if (data?.username) {
        console.log(`✅ Récupéré via Nitter: @${username}`)
        return data as TwitterUser
      }
    } catch (e) {
      console.error('Nitter fallback failed:', e)
    }
    
    console.error(`❌ Impossible de récupérer @${username}`)
    return null
  }

  async getUsersByUsernames(usernames: string[]): Promise<TwitterUser[]> {
    if (this.isDemo) {
      // Données de démonstration pour le développement local
      return usernames.map(username => ({
        id: `demo_${username}`,
        username: username,
        name: username.charAt(0).toUpperCase() + username.slice(1),
        description: `Influenceur crypto populaire - ${username}`,
        profile_image_url: `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`,
        public_metrics: {
          followers_count: Math.floor(Math.random() * 1000000) + 100000,
          following_count: Math.floor(Math.random() * 1000) + 100,
          tweet_count: Math.floor(Math.random() * 10000) + 1000,
          listed_count: Math.floor(Math.random() * 100) + 10
        },
        verified: Math.random() > 0.5
      }))
    }

    // Priorité 1: TwitterAPI.io (plus fiable et économique)
    try {
      const users = await twitterAPIService.getUsersByUsernames(usernames)
      if (users.length > 0) {
        console.log(`✅ Récupéré ${users.length} utilisateurs via TwitterAPI.io`)
        return users as TwitterUser[]
      }
    } catch (error) {
      console.warn('TwitterAPI.io échoué pour plusieurs utilisateurs:', error)
    }

    // Priorité 2: API X officielle si token
    if (!this.isDemo) {
      try {
        const users = await this.client.v2.usersByUsernames(usernames, {
          'user.fields': ['public_metrics', 'verified', 'description', 'profile_image_url']
        })
        console.log(`✅ Récupéré via API X officielle: ${users.data.length} utilisateurs`)
        return users.data as TwitterUser[]
      } catch (error) {
        console.warn('API X officielle échoué:', error)
      }
    }

    // Priorité 3: Fallback Nitter en parallèle
    const results = await Promise.all(
      usernames.map(async (u) => {
        try {
          return await fetchUserFromNitter(u)
        } catch {
          return null
        }
      })
    )
    const validResults = results.filter(Boolean) as TwitterUser[]
    console.log(`✅ Récupéré via Nitter: ${validResults.length} utilisateurs`)
    return validResults
  }

  async getUserTweets(userId: string, maxResults: number = 10): Promise<Tweet[]> {
    try {
      const tweets = await this.client.v2.userTimeline(userId, {
        'tweet.fields': ['created_at', 'public_metrics'],
        max_results: maxResults
      })

      return tweets.data as Tweet[]
    } catch (error) {
      console.error(`Erreur lors de la récupération des tweets de l'utilisateur ${userId}:`, error)
      return []
    }
  }

  async searchTweets(query: string, maxResults: number = 10): Promise<Tweet[]> {
    try {
      const tweets = await this.client.v2.search(query, {
        'tweet.fields': ['created_at', 'public_metrics', 'author_id'],
        max_results: maxResults
      })

      return tweets.data as Tweet[]
    } catch (error) {
      console.error(`Erreur lors de la recherche de tweets:`, error)
      return []
    }
  }

  async getCryptoInfluencers(): Promise<TwitterUser[]> {
    // Utilise la configuration centralisée
    return this.getUsersByUsernames(CRYPTO_INFLUENCERS)
  }

  // Méthode pour ajouter facilement de nouveaux influenceurs
  async addCryptoInfluencers(usernames: string[]): Promise<TwitterUser[]> {
    console.log('🎯 Ajout de nouveaux influenceurs:', usernames)
    
    // Ajouter à la configuration
    addInfluencers(usernames)
    
    return this.getUsersByUsernames(usernames)
  }

  async getInfluencerScore(username: string): Promise<{
    engagement: number
    influence: number
    activity: number
    credibility: number
    totalScore: number
  }> {
    const user = await this.getUserByUsername(username)
    if (!user) {
      return {
        engagement: 0,
        influence: 0,
        activity: 0,
        credibility: 0,
        totalScore: 0
      }
    }

    const tweets = await this.getUserTweets(user.id, 20)
    
    // Calcul du score d'engagement
    const totalLikes = tweets.reduce((sum, tweet) => sum + tweet.public_metrics.like_count, 0)
    const totalRetweets = tweets.reduce((sum, tweet) => sum + tweet.public_metrics.retweet_count, 0)
    const engagement = (totalLikes + totalRetweets) / tweets.length

    // Calcul du score d'influence
    const influence = Math.log10(user.public_metrics.followers_count + 1) * 10

    // Calcul du score d'activité
    const activity = Math.min(user.public_metrics.tweet_count / 100, 10)

    // Calcul du score de crédibilité
    const credibility = (user.verified ? 10 : 0) + (user.public_metrics.listed_count / 10)

    // Utiliser les poids spécifiques à la catégorie
    const weights = getScoreWeights(username)
    const totalScore = (
      engagement * weights.engagement +
      influence * weights.influence +
      activity * weights.activity +
      credibility * weights.credibility
    )

    return {
      engagement,
      influence,
      activity,
      credibility,
      totalScore
    }
  }
}

export const twitterService = new TwitterService()
