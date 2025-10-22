'use client'

import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { TwitterUser } from '@/lib/twitter'
import { twitterService } from '@/lib/twitter'
import { 
  Twitter, 
  Users, 
  MessageCircle, 
  Heart, 
  TrendingUp, 
  Star,
  Award,
  CheckCircle
} from 'lucide-react'

interface InfluencerCardProps {
  influencer: TwitterUser
  onVote: () => void
  connected: boolean
}

export const InfluencerCard: React.FC<InfluencerCardProps> = ({ 
  influencer, 
  onVote, 
  connected 
}) => {
  const [score, setScore] = useState<{
    engagement: number
    influence: number
    activity: number
    credibility: number
    totalScore: number
  } | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadScore()
  }, [influencer.username])

  const loadScore = async () => {
    try {
      const influencerScore = await twitterService.getInfluencerScore(influencer.username)
      setScore(influencerScore)
    } catch (error) {
      console.error('Erreur lors du chargement du score:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatNumber = (num: number): string => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`
    return num.toString()
  }

  const getScoreColor = (score: number) => {
    if (score >= 8) return 'text-green-400'
    if (score >= 6) return 'text-yellow-400'
    if (score >= 4) return 'text-orange-400'
    return 'text-red-400'
  }

  const getScoreLabel = (score: number) => {
    if (score >= 8) return 'Excellent'
    if (score >= 6) return 'Bon'
    if (score >= 4) return 'Moyen'
    return 'Faible'
  }

  return (
    <motion.div
      className="crypto-card group hover:scale-105 transition-all duration-300"
      whileHover={{ y: -5 }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* Header avec photo et infos de base */}
      <div className="flex items-start space-x-4 mb-4">
        <motion.img
          src={influencer.profile_image_url}
          alt={influencer.name}
          className="w-16 h-16 rounded-full border-2 border-white/20"
          whileHover={{ scale: 1.1 }}
          transition={{ type: "spring", stiffness: 300 }}
        />
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center space-x-2 mb-1">
            <h3 className="text-lg font-bold text-white truncate">
              {influencer.name}
            </h3>
            {influencer.verified && (
              <CheckCircle className="w-5 h-5 text-blue-400" />
            )}
          </div>
          
          <div className="flex items-center space-x-2 text-white/60">
            <Twitter className="w-4 h-4" />
            <span className="text-sm">@{influencer.username}</span>
          </div>
          
          {influencer.description && (
            <p className="text-sm text-white/70 mt-2 line-clamp-2">
              {influencer.description}
            </p>
          )}
        </div>
      </div>

      {/* Métriques Twitter */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="text-center">
          <div className="flex items-center justify-center space-x-1 text-white/60 mb-1">
            <Users className="w-4 h-4" />
            <span className="text-xs">Followers</span>
          </div>
          <p className="text-lg font-bold text-white">
            {formatNumber(influencer.public_metrics.followers_count)}
          </p>
        </div>
        
        <div className="text-center">
          <div className="flex items-center justify-center space-x-1 text-white/60 mb-1">
            <MessageCircle className="w-4 h-4" />
            <span className="text-xs">Tweets</span>
          </div>
          <p className="text-lg font-bold text-white">
            {formatNumber(influencer.public_metrics.tweet_count)}
          </p>
        </div>
      </div>

      {/* Score d'influence */}
      {loading ? (
        <div className="flex items-center justify-center py-4">
          <div className="w-6 h-6 border-2 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : score && (
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-white/60">Score d'Influence</span>
            <div className="flex items-center space-x-1">
              <Star className="w-4 h-4 text-yellow-400" />
              <span className={`font-bold ${getScoreColor(score.totalScore)}`}>
                {score.totalScore.toFixed(1)}
              </span>
            </div>
          </div>
          
          <div className="w-full bg-white/10 rounded-full h-2 mb-2">
            <motion.div
              className="h-2 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${(score.totalScore / 10) * 100}%` }}
              transition={{ duration: 1, delay: 0.5 }}
            />
          </div>
          
          <div className="flex justify-between text-xs text-white/60">
            <span>{getScoreLabel(score.totalScore)}</span>
            <span>10.0</span>
          </div>
        </div>
      )}

      {/* Bouton de vote */}
      <motion.button
        onClick={onVote}
        disabled={!connected}
        className={`w-full py-3 px-4 rounded-xl font-semibold transition-all duration-300 ${
          connected
            ? 'crypto-button hover:shadow-lg'
            : 'bg-white/10 text-white/50 cursor-not-allowed'
        }`}
        whileHover={connected ? { scale: 1.02 } : {}}
        whileTap={connected ? { scale: 0.98 } : {}}
      >
        {connected ? (
          <div className="flex items-center justify-center space-x-2">
            <Award className="w-5 h-5" />
            <span>Voter</span>
          </div>
        ) : (
          <div className="flex items-center justify-center space-x-2">
            <Twitter className="w-5 h-5" />
            <span>Connecter Wallet</span>
          </div>
        )}
      </motion.button>

      {/* Indicateur de popularité */}
      <motion.div
        className="mt-4 flex items-center justify-center space-x-4 text-xs text-white/60"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
      >
        <div className="flex items-center space-x-1">
          <TrendingUp className="w-3 h-3" />
          <span>Influence</span>
        </div>
        <div className="flex items-center space-x-1">
          <Heart className="w-3 h-3" />
          <span>Engagement</span>
        </div>
      </motion.div>
    </motion.div>
  )
}


