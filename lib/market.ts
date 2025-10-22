export interface MarketData {
  price: number
  change24h: number
  volume24h: number
  marketCap: number
  fearGreedIndex: number
  marketTemperature: 'Froid' | 'Neutre' | 'Chaud' | 'Brûlant'
}

export interface FearGreedData {
  value: number
  classification: 'Extreme Fear' | 'Fear' | 'Neutral' | 'Greed' | 'Extreme Greed'
  color: string
  description: string
}

export class MarketService {
  private fearGreedIndex: number = 50
  private marketTemperature: 'Froid' | 'Neutre' | 'Chaud' | 'Brûlant' = 'Neutre'

  async getMarketData(): Promise<MarketData> {
    try {
      // Simulation de données de marché (en production, utiliser une vraie API)
      const price = 45000 + (Math.random() - 0.5) * 10000
      const change24h = (Math.random() - 0.5) * 20
      const volume24h = 1000000000 + Math.random() * 500000000
      const marketCap = price * 19000000

      // Calcul de l'index Fear & Greed personnalisé
      this.fearGreedIndex = await this.calculateFearGreedIndex()
      
      // Calcul de la température du marché
      this.marketTemperature = this.calculateMarketTemperature()

      return {
        price,
        change24h,
        volume24h,
        marketCap,
        fearGreedIndex: this.fearGreedIndex,
        marketTemperature: this.marketTemperature
      }
    } catch (error) {
      console.error('Erreur lors de la récupération des données de marché:', error)
      return {
        price: 45000,
        change24h: 0,
        volume24h: 1000000000,
        marketCap: 855000000000,
        fearGreedIndex: 50,
        marketTemperature: 'Neutre'
      }
    }
  }

  async calculateFearGreedIndex(): Promise<number> {
    // Simulation d'un calcul d'index Fear & Greed personnalisé
    // En production, ceci utiliserait des données réelles de:
    // - Volatilité du marché
    // - Volume des transactions
    // - Sentiment des réseaux sociaux
    // - Données on-chain
    // - Ratio put/call
    // - Momentum des prix

    const factors = {
      volatility: Math.random() * 30 + 10, // 10-40%
      volume: Math.random() * 20 + 40, // 40-60%
      socialSentiment: Math.random() * 30 + 35, // 35-65%
      onChainActivity: Math.random() * 25 + 37.5, // 37.5-62.5%
      momentum: Math.random() * 40 + 30, // 30-70%
    }

    // Calcul pondéré de l'index
    const fearGreedIndex = (
      factors.volatility * 0.2 +
      factors.volume * 0.15 +
      factors.socialSentiment * 0.25 +
      factors.onChainActivity * 0.2 +
      factors.momentum * 0.2
    )

    return Math.round(Math.max(0, Math.min(100, fearGreedIndex)))
  }

  calculateMarketTemperature(): 'Froid' | 'Neutre' | 'Chaud' | 'Brûlant' {
    if (this.fearGreedIndex < 25) return 'Froid'
    if (this.fearGreedIndex < 50) return 'Neutre'
    if (this.fearGreedIndex < 75) return 'Chaud'
    return 'Brûlant'
  }

  getFearGreedData(): FearGreedData {
    const value = this.fearGreedIndex

    if (value <= 20) {
      return {
        value,
        classification: 'Extreme Fear',
        color: '#FF4444',
        description: 'Le marché est en panique totale. Opportunité d\'achat historique.'
      }
    } else if (value <= 40) {
      return {
        value,
        classification: 'Fear',
        color: '#FF8800',
        description: 'Sentiment de peur dominant. Les investisseurs sont nerveux.'
      }
    } else if (value <= 60) {
      return {
        value,
        classification: 'Neutral',
        color: '#FFA500',
        description: 'Sentiment neutre. Le marché est équilibré.'
      }
    } else if (value <= 80) {
      return {
        value,
        classification: 'Greed',
        color: '#00AA00',
        description: 'Sentiment de cupidité. Les investisseurs sont optimistes.'
      }
    } else {
      return {
        value,
        classification: 'Extreme Greed',
        color: '#00FF88',
        description: 'Euphorie totale. Attention aux corrections.'
      }
    }
  }

  async getMarketTrends(): Promise<{
    shortTerm: 'Haussier' | 'Baissier' | 'Lateral'
    mediumTerm: 'Haussier' | 'Baissier' | 'Lateral'
    longTerm: 'Haussier' | 'Baissier' | 'Lateral'
  }> {
    // Simulation des tendances (en production, utiliser des analyses techniques réelles)
    const trends = ['Haussier', 'Baissier', 'Lateral']
    
    return {
      shortTerm: trends[Math.floor(Math.random() * trends.length)] as any,
      mediumTerm: trends[Math.floor(Math.random() * trends.length)] as any,
      longTerm: trends[Math.floor(Math.random() * trends.length)] as any,
    }
  }

  async getMarketAlerts(): Promise<Array<{
    type: 'info' | 'warning' | 'danger' | 'success'
    title: string
    message: string
    timestamp: number
  }>> {
    // Simulation d'alertes de marché
    const alerts = [
      {
        type: 'warning' as const,
        title: 'Volatilité élevée',
        message: 'Le marché présente une volatilité inhabituelle. Soyez prudent.',
        timestamp: Date.now() - 3600000
      },
      {
        type: 'info' as const,
        title: 'Nouveau support',
        message: 'Un nouveau niveau de support a été identifié à $42,000.',
        timestamp: Date.now() - 7200000
      },
      {
        type: 'success' as const,
        title: 'Résistance cassée',
        message: 'La résistance à $45,000 a été franchie avec succès.',
        timestamp: Date.now() - 10800000
      }
    ]

    return alerts
  }
}

export const marketService = new MarketService()


