import axios from 'axios'

const TWITTER_API_IO_BASE = 'https://twitterapi.io/api/1.1'
const API_KEY = 'new1_8ecb178d99314f299146e0c57c03758d'
const RULES_ID = 'a30086a7bd0d4ee88832262fee90cc8c'

export interface TwitterAPIUser {
  id: string
  username: string
  name: string
  description: string
  profile_image_url: string
  verified: boolean
  public_metrics: {
    followers_count: number
    following_count: number
    tweet_count: number
    listed_count: number
  }
  last_tweet?: {
    text: string
    url: string
    date: string
  }
}

export class TwitterAPIService {
  private apiKey: string

  constructor(apiKey: string = API_KEY) {
    this.apiKey = apiKey
  }

  async getUserByUsername(username: string): Promise<TwitterAPIUser | null> {
    try {
      console.log(`🔍 Recherche @${username} via TwitterAPI.io...`)
      
      const response = await axios.get(`${TWITTER_API_IO_BASE}/user/show.json`, {
        params: {
          screen_name: username,
          key: this.apiKey,
          rules_id: RULES_ID
        },
        timeout: 15000,
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; CryptoVote/1.0)',
          'X-API-Key': this.apiKey
        }
      })

      console.log(`📊 Réponse API pour @${username}:`, response.status)
      console.log(`📋 Données reçues:`, JSON.stringify(response.data, null, 2))

      const user = response.data
      
      if (!user || !user.screen_name) {
        console.log(`❌ Profil @${username} non trouvé dans la réponse`)
        return null
      }
      
      return {
        id: user.id_str || user.id,
        username: user.screen_name,
        name: user.name || user.screen_name,
        description: user.description || '',
        profile_image_url: user.profile_image_url_https || user.profile_image_url || '',
        verified: user.verified || false,
        public_metrics: {
          followers_count: user.followers_count || 0,
          following_count: user.friends_count || 0,
          tweet_count: user.statuses_count || 0,
          listed_count: user.listed_count || 0
        }
      }
    } catch (error) {
      console.error(`❌ Erreur TwitterAPI.io pour @${username}:`, error)
      if (error.response) {
        console.error(`📊 Status: ${error.response.status}`)
        console.error(`📋 Data:`, error.response.data)
      }
      return null
    }
  }

  async getUsersByUsernames(usernames: string[]): Promise<TwitterAPIUser[]> {
    const results = await Promise.all(
      usernames.map(async (username) => {
        try {
          return await this.getUserByUsername(username)
        } catch (error) {
          console.error(`Erreur pour ${username}:`, error)
          return null
        }
      })
    )

    return results.filter(Boolean) as TwitterAPIUser[]
  }

  async getUserTweets(username: string, count: number = 10): Promise<any[]> {
    try {
      const response = await axios.get(`${TWITTER_API_IO_BASE}/statuses/user_timeline.json`, {
        params: {
          screen_name: username,
          count: count,
          key: this.apiKey
        },
        timeout: 10000
      })

      return response.data || []
    } catch (error) {
      console.error(`Erreur récupération tweets pour ${username}:`, error)
      return []
    }
  }

  async getLastTweet(username: string): Promise<{
    text: string
    url: string
    date: string
  } | null> {
    try {
      const tweets = await this.getUserTweets(username, 1)
      if (tweets.length === 0) return null

      const tweet = tweets[0]
      return {
        text: tweet.text || '',
        url: `https://twitter.com/${username}/status/${tweet.id_str}`,
        date: tweet.created_at || ''
      }
    } catch (error) {
      console.error(`Erreur dernier tweet pour ${username}:`, error)
      return null
    }
  }

  async getUserWithLastTweet(username: string): Promise<TwitterAPIUser | null> {
    try {
      const user = await this.getUserByUsername(username)
      if (!user) return null

      const lastTweet = await this.getLastTweet(username)
      if (lastTweet) {
        user.last_tweet = lastTweet
      }

      return user
    } catch (error) {
      console.error(`Erreur utilisateur complet pour ${username}:`, error)
      return null
    }
  }
}

export const twitterAPIService = new TwitterAPIService()
