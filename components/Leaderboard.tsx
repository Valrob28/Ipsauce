'use client'

import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { TwitterUser } from '@/lib/twitter'
import { twitterService } from '@/lib/twitter'
import { 
  Trophy, 
  Medal, 
  Award, 
  TrendingUp, 
  Users,
  MessageCircle,
  Star
} from 'lucide-react'

interface LeaderboardProps {
  influencers: TwitterUser[]
}

interface LeaderboardEntry {
  influencer: TwitterUser
  score: number
  rank: number
}

export const Leaderboard: React.FC<LeaderboardProps> = ({ influencers }) => {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'best' | 'worst'>('best')

  useEffect(() => {
    loadLeaderboard()
  }, [influencers])

  const loadLeaderboard = async () => {
    setLoading(true)
    try {
      const scores = await Promise.all(
        influencers.map(async (influencer) => {
          const score = await twitterService.getInfluencerScore(influencer.username)
          return {
            influencer,
            score: score.totalScore,
            rank: 0
          }
        })
      )

      // Trier par score et assigner les rangs
      const sortedScores = scores.sort((a, b) => b.score - a.score)
      const rankedScores = sortedScores.map((entry, index) => ({
        ...entry,
        rank: index + 1
      }))

      setLeaderboard(rankedScores)
    } catch (error) {
      console.error('Erreur lors du chargement du leaderboard:', error)
    } finally {
      setLoading(false)
    }
  }

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Trophy className="w-6 h-6 text-crypto-gold" />
      case 2:
        return <Medal className="w-6 h-6 text-crypto-silver" />
      case 3:
        return <Award className="w-6 h-6 text-crypto-bronze" />
      default:
        return <span className="w-6 h-6 flex items-center justify-center text-white/60 font-bold">
          {rank}
        </span>
    }
  }

  const getRankColor = (rank: number) => {
    switch (rank) {
      case 1:
        return 'border-crypto-gold/50 bg-crypto-gold/10'
      case 2:
        return 'border-crypto-silver/50 bg-crypto-silver/10'
      case 3:
        return 'border-crypto-bronze/50 bg-crypto-bronze/10'
      default:
        return 'border-white/20 bg-white/5'
    }
  }

  const formatNumber = (num: number): string => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`
    return num.toString()
  }

  if (loading) {
    return (
      <div className="crypto-card">
        <h2 className="text-2xl font-bold text-white mb-6 text-center">
          Classement des Influenceurs
        </h2>
        <div className="flex items-center justify-center py-12">
          <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      </div>
    )
  }

  return (
    <motion.div
      className="crypto-card"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8 }}
    >
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-white">
          Classement des Influenceurs
        </h2>
        
        <div className="flex space-x-2">
          <motion.button
            onClick={() => setActiveTab('best')}
            className={`px-4 py-2 rounded-lg transition-all duration-300 ${
              activeTab === 'best'
                ? 'bg-green-500/20 text-green-400 border border-green-500/50'
                : 'bg-white/10 text-white/60 hover:text-white'
            }`}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Meilleurs
          </motion.button>
          <motion.button
            onClick={() => setActiveTab('worst')}
            className={`px-4 py-2 rounded-lg transition-all duration-300 ${
              activeTab === 'worst'
                ? 'bg-red-500/20 text-red-400 border border-red-500/50'
                : 'bg-white/10 text-white/60 hover:text-white'
            }`}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Pires
          </motion.button>
        </div>
      </div>

      <div className="space-y-3">
        {leaderboard.slice(0, 10).map((entry, index) => (
          <motion.div
            key={entry.influencer.id}
            className={`leaderboard-item ${getRankColor(entry.rank)}`}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            whileHover={{ scale: 1.02 }}
          >
            <div className="flex items-center space-x-4">
              <div className="flex items-center justify-center w-8">
                {getRankIcon(entry.rank)}
              </div>
              
              <img
                src={entry.influencer.profile_image_url}
                alt={entry.influencer.name}
                className="w-12 h-12 rounded-full border-2 border-white/20"
              />
              
              <div className="flex-1 min-w-0">
                <h3 className="text-lg font-semibold text-white truncate">
                  {entry.influencer.name}
                </h3>
                <p className="text-sm text-white/60">
                  @{entry.influencer.username}
                </p>
              </div>
              
              <div className="flex items-center space-x-6">
                <div className="text-center">
                  <div className="flex items-center space-x-1 text-white/60 mb-1">
                    <Users className="w-4 h-4" />
                    <span className="text-xs">Followers</span>
                  </div>
                  <p className="text-sm font-semibold text-white">
                    {formatNumber(entry.influencer.public_metrics.followers_count)}
                  </p>
                </div>
                
                <div className="text-center">
                  <div className="flex items-center space-x-1 text-white/60 mb-1">
                    <Star className="w-4 h-4" />
                    <span className="text-xs">Score</span>
                  </div>
                  <p className="text-sm font-semibold text-purple-400">
                    {entry.score.toFixed(1)}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Statistiques globales */}
      <motion.div
        className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4 pt-6 border-t border-white/10"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <div className="text-center">
          <div className="flex items-center justify-center space-x-2 text-white/60 mb-2">
            <TrendingUp className="w-5 h-5" />
            <span className="text-sm">Total Influenceurs</span>
          </div>
          <p className="text-2xl font-bold text-white">{influencers.length}</p>
        </div>
        
        <div className="text-center">
          <div className="flex items-center justify-center space-x-2 text-white/60 mb-2">
            <Users className="w-5 h-5" />
            <span className="text-sm">Followers Totaux</span>
          </div>
          <p className="text-2xl font-bold text-white">
            {formatNumber(
              influencers.reduce((sum, inf) => sum + inf.public_metrics.followers_count, 0)
            )}
          </p>
        </div>
        
        <div className="text-center">
          <div className="flex items-center justify-center space-x-2 text-white/60 mb-2">
            <MessageCircle className="w-5 h-5" />
            <span className="text-sm">Tweets Totaux</span>
          </div>
          <p className="text-2xl font-bold text-white">
            {formatNumber(
              influencers.reduce((sum, inf) => sum + inf.public_metrics.tweet_count, 0)
            )}
          </p>
        </div>
      </motion.div>
    </motion.div>
  )
}
