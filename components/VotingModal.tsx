'use client'

import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { TwitterUser } from '@/lib/twitter'
import { 
  X, 
  ThumbsUp, 
  ThumbsDown, 
  Award, 
  TrendingUp,
  MessageCircle,
  Users,
  Star
} from 'lucide-react'

interface VotingModalProps {
  influencer: TwitterUser
  onClose: () => void
  onVote: (category: string, isBest: boolean) => void
}

export const VotingModal: React.FC<VotingModalProps> = ({ 
  influencer, 
  onClose, 
  onVote 
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('')
  const [selectedVote, setSelectedVote] = useState<'best' | 'worst' | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const categories = [
    { id: 'analysis', name: 'Analyse Technique', icon: TrendingUp },
    { id: 'news', name: 'Actualités Crypto', icon: MessageCircle },
    { id: 'education', name: 'Éducation', icon: Users },
    { id: 'influence', name: 'Influence Générale', icon: Star }
  ]

  const handleSubmit = async () => {
    if (!selectedCategory || !selectedVote) return

    setIsSubmitting(true)
    try {
      await onVote(selectedCategory, selectedVote === 'best')
      onClose()
    } catch (error) {
      console.error('Erreur lors du vote:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const formatNumber = (num: number): string => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`
    return num.toString()
  }

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.div
          className="crypto-card max-w-2xl w-full max-h-[90vh] overflow-y-auto"
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-white">Voter pour {influencer.name}</h2>
            <motion.button
              onClick={onClose}
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <X className="w-6 h-6 text-white" />
            </motion.button>
          </div>

          {/* Informations sur l'influenceur */}
          <div className="flex items-center space-x-4 mb-6 p-4 bg-white/5 rounded-xl">
            <img
              src={influencer.profile_image_url}
              alt={influencer.name}
              className="w-16 h-16 rounded-full border-2 border-white/20"
            />
            <div className="flex-1">
              <h3 className="text-lg font-bold text-white">{influencer.name}</h3>
              <p className="text-white/60">@{influencer.username}</p>
              <div className="flex items-center space-x-4 mt-2 text-sm text-white/60">
                <div className="flex items-center space-x-1">
                  <Users className="w-4 h-4" />
                  <span>{formatNumber(influencer.public_metrics.followers_count)} followers</span>
                </div>
                <div className="flex items-center space-x-1">
                  <MessageCircle className="w-4 h-4" />
                  <span>{formatNumber(influencer.public_metrics.tweet_count)} tweets</span>
                </div>
              </div>
            </div>
          </div>

          {/* Sélection de catégorie */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-white mb-4">
              Choisissez une catégorie
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {categories.map((category) => {
                const Icon = category.icon
                return (
                  <motion.button
                    key={category.id}
                    onClick={() => setSelectedCategory(category.id)}
                    className={`p-4 rounded-xl border-2 transition-all duration-300 ${
                      selectedCategory === category.id
                        ? 'border-purple-500 bg-purple-500/20 text-purple-400'
                        : 'border-white/20 bg-white/5 text-white/60 hover:border-white/40 hover:text-white'
                    }`}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <div className="flex items-center space-x-3">
                      <Icon className="w-5 h-5" />
                      <span className="font-medium">{category.name}</span>
                    </div>
                  </motion.button>
                )
              })}
            </div>
          </div>

          {/* Sélection du vote */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-white mb-4">
              Votre vote
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <motion.button
                onClick={() => setSelectedVote('best')}
                className={`p-6 rounded-xl border-2 transition-all duration-300 ${
                  selectedVote === 'best'
                    ? 'border-green-500 bg-green-500/20 text-green-400'
                    : 'border-white/20 bg-white/5 text-white/60 hover:border-white/40 hover:text-white'
                }`}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <div className="flex flex-col items-center space-y-3">
                  <ThumbsUp className="w-8 h-8" />
                  <div>
                    <h4 className="font-bold text-lg">Meilleur</h4>
                    <p className="text-sm opacity-80">Influenceur de qualité</p>
                  </div>
                </div>
              </motion.button>

              <motion.button
                onClick={() => setSelectedVote('worst')}
                className={`p-6 rounded-xl border-2 transition-all duration-300 ${
                  selectedVote === 'worst'
                    ? 'border-red-500 bg-red-500/20 text-red-400'
                    : 'border-white/20 bg-white/5 text-white/60 hover:border-white/40 hover:text-white'
                }`}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <div className="flex flex-col items-center space-y-3">
                  <ThumbsDown className="w-8 h-8" />
                  <div>
                    <h4 className="font-bold text-lg">Pire</h4>
                    <p className="text-sm opacity-80">Influenceur de mauvaise qualité</p>
                  </div>
                </div>
              </motion.button>
            </div>
          </div>

          {/* Bouton de soumission */}
          <motion.button
            onClick={handleSubmit}
            disabled={!selectedCategory || !selectedVote || isSubmitting}
            className={`w-full py-4 px-6 rounded-xl font-bold text-lg transition-all duration-300 ${
              selectedCategory && selectedVote && !isSubmitting
                ? 'crypto-button hover:shadow-lg'
                : 'bg-white/10 text-white/50 cursor-not-allowed'
            }`}
            whileHover={selectedCategory && selectedVote && !isSubmitting ? { scale: 1.02 } : {}}
            whileTap={selectedCategory && selectedVote && !isSubmitting ? { scale: 0.98 } : {}}
          >
            {isSubmitting ? (
              <div className="flex items-center justify-center space-x-2">
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Enregistrement du vote...</span>
              </div>
            ) : (
              <div className="flex items-center justify-center space-x-2">
                <Award className="w-5 h-5" />
                <span>Confirmer le vote</span>
              </div>
            )}
          </motion.button>

          {/* Note d'information */}
          <motion.div
            className="mt-4 p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <p className="text-sm text-blue-400 text-center">
              💡 Votre vote est enregistré sur la blockchain Solana et ne peut pas être modifié
            </p>
          </motion.div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}


