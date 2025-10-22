'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { TrendingUp, Users, Award, Plus, Vote, Star } from 'lucide-react'
import { FearGreedIndicator } from '@/components/FearGreedIndicator'
import { MarketTemperature } from '@/components/MarketTemperature'
import { InfluencerCard } from '@/components/InfluencerCard'
import { Leaderboard } from '@/components/Leaderboard'
import { VotingModal } from '@/components/VotingModal'
import { AddInfluencerModal } from '@/components/AddInfluencerModal'
import { MarketAlerts } from '@/components/MarketAlerts'

// Types
interface TwitterUser {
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
}

interface VotingPeriod {
  startTime: number
  endTime: number
  isActive: boolean
  totalVotes: number
}

export default function Home() {
  const [influencers, setInfluencers] = useState<TwitterUser[]>([])
  const [votingPeriod, setVotingPeriod] = useState<VotingPeriod | null>(null)
  const [selectedInfluencer, setSelectedInfluencer] = useState<TwitterUser | null>(null)
  const [showVotingModal, setShowVotingModal] = useState(false)
  const [showAddInfluencerModal, setShowAddInfluencerModal] = useState(false)
  const [loading, setLoading] = useState(true)

  // Mode démo - données simulées
  const loadDemoData = () => {
    const demoInfluencers: TwitterUser[] = [
      {
        id: '1',
        username: 'VitalikButerin',
        name: 'Vitalik Buterin',
        description: 'Founder of Ethereum. Interested in crypto, economics, and technology.',
        profile_image_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=VitalikButerin',
        verified: true,
        public_metrics: {
          followers_count: 5000000,
          following_count: 1000,
          tweet_count: 5000,
          listed_count: 100
        }
      },
      {
        id: '2',
        username: 'elonmusk',
        name: 'Elon Musk',
        description: 'CEO of Tesla and SpaceX. Interested in sustainable energy and space exploration.',
        profile_image_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=elonmusk',
        verified: true,
        public_metrics: {
          followers_count: 150000000,
          following_count: 500,
          tweet_count: 20000,
          listed_count: 500
        }
      }
    ]

    const demoVotingPeriod: VotingPeriod = {
      startTime: Math.floor(Date.now() / 1000) - (7 * 24 * 60 * 60), // Il y a 7 jours
      endTime: Math.floor(Date.now() / 1000) + (23 * 24 * 60 * 60), // Dans 23 jours
      isActive: true,
      totalVotes: Math.floor(Math.random() * 1000) + 100
    }

    setInfluencers(demoInfluencers)
    setVotingPeriod(demoVotingPeriod)
    setLoading(false)
  }

  useEffect(() => {
    loadDemoData()
  }, [])

  const handleVote = (influencer: TwitterUser) => {
    setSelectedInfluencer(influencer)
    setShowVotingModal(true)
  }

  const handleVoteSubmit = (category: string, isBest: boolean) => {
    console.log(`Vote pour ${selectedInfluencer?.username}: ${category} - ${isBest ? 'Meilleur' : 'Pire'}`)
    setShowVotingModal(false)
    setSelectedInfluencer(null)
  }

  const handleAddInfluencers = (usernames: string[]) => {
    console.log('Nouveaux influenceurs ajoutés:', usernames)
    
    // Simuler l'ajout d'influenceurs
    const newInfluencers: TwitterUser[] = usernames.map((username, index) => ({
      id: `new_${index}`,
      username,
      name: username.charAt(0).toUpperCase() + username.slice(1),
      description: `Influenceur crypto populaire - ${username}`,
      profile_image_url: `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`,
      verified: Math.random() > 0.5,
      public_metrics: {
        followers_count: Math.floor(Math.random() * 1000000) + 100000,
        following_count: Math.floor(Math.random() * 1000) + 100,
        tweet_count: Math.floor(Math.random() * 10000) + 1000,
        listed_count: Math.floor(Math.random() * 100) + 10
      }
    }))

    setInfluencers(prev => [...prev, ...newInfluencers])
    setShowAddInfluencerModal(false)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-white mx-auto mb-4"></div>
          <p className="text-white text-xl">Chargement de l'application...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900">
      {/* Header */}
      <header className="bg-black/20 backdrop-blur-lg border-b border-white/10">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-blue-500 rounded-xl flex items-center justify-center">
                <Vote className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">CryptoVote</h1>
                <p className="text-gray-300 text-sm">Votez pour vos influenceurs crypto préférés</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <FearGreedIndicator />
              <MarketTemperature />
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8">
        {/* Hero Section */}
        <motion.section
          className="text-center mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <h2 className="text-5xl font-bold text-white mb-4">
            Votez pour les Meilleurs Influenceurs Crypto
          </h2>
          <p className="text-xl text-gray-300 mb-8 max-w-3xl mx-auto">
            Découvrez et votez pour vos influenceurs crypto préférés. 
            Votre voix compte dans la communauté !
          </p>
          
          {votingPeriod && (
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 max-w-2xl mx-auto">
              <div className="flex items-center justify-center space-x-4 mb-4">
                <Star className="w-6 h-6 text-yellow-400" />
                <span className="text-white font-semibold">Période de Vote Active</span>
              </div>
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-2xl font-bold text-white">{votingPeriod.totalVotes}</div>
                  <div className="text-gray-300 text-sm">Votes Totaux</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-green-400">
                    {Math.ceil((votingPeriod.endTime - Math.floor(Date.now() / 1000)) / (24 * 60 * 60))}
                  </div>
                  <div className="text-gray-300 text-sm">Jours Restants</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-blue-400">{influencers.length}</div>
                  <div className="text-gray-300 text-sm">Influenceurs</div>
                </div>
              </div>
            </div>
          )}
        </motion.section>

        {/* Market Alerts */}
        <MarketAlerts />

        {/* Influencers Section */}
        <motion.section
          className="mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
        >
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold text-white">
              Influenceurs Crypto Populaires
            </h2>
            <motion.button
              onClick={() => setShowAddInfluencerModal(true)}
              className="crypto-button flex items-center space-x-2"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Plus className="w-5 h-5" />
              <span>Ajouter des Influenceurs</span>
            </motion.button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {influencers.map((influencer) => (
              <InfluencerCard
                key={influencer.id}
                influencer={influencer}
                onVote={() => handleVote(influencer)}
              />
            ))}
          </div>
        </motion.section>

        {/* Leaderboard */}
        <motion.section
          className="mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.8 }}
        >
          <Leaderboard influencers={influencers} />
        </motion.section>
      </main>

      {/* Modals */}
      <AnimatePresence>
        {showVotingModal && selectedInfluencer && (
          <VotingModal
            isOpen={showVotingModal}
            onClose={() => setShowVotingModal(false)}
            influencer={selectedInfluencer}
            onVote={handleVoteSubmit}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        <AddInfluencerModal
          isOpen={showAddInfluencerModal}
          onClose={() => setShowAddInfluencerModal(false)}
          onInfluencersAdded={handleAddInfluencers}
        />
      </AnimatePresence>
    </div>
  )
}