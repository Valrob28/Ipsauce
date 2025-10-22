'use client'

import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Plus, Twitter, CheckCircle, AlertCircle } from 'lucide-react'
import { twitterService } from '@/lib/twitter'

interface AddInfluencerModalProps {
  isOpen: boolean
  onClose: () => void
  onInfluencersAdded: (usernames: string[]) => void
}

export const AddInfluencerModal: React.FC<AddInfluencerModalProps> = ({
  isOpen,
  onClose,
  onInfluencersAdded
}) => {
  const [usernames, setUsernames] = useState<string[]>([''])
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState<{
    success: string[]
    errors: string[]
  }>({ success: [], errors: [] })

  const addUsernameField = () => {
    setUsernames([...usernames, ''])
  }

  const removeUsernameField = (index: number) => {
    if (usernames.length > 1) {
      setUsernames(usernames.filter((_, i) => i !== index))
    }
  }

  const updateUsername = (index: number, value: string) => {
    const newUsernames = [...usernames]
    newUsernames[index] = value.replace('@', '').trim()
    setUsernames(newUsernames)
  }

  const handleSubmit = async () => {
    const validUsernames = usernames.filter(username => username.trim() !== '')
    
    if (validUsernames.length === 0) {
      alert('Veuillez ajouter au moins un nom d\'utilisateur')
      return
    }

    setLoading(true)
    setResults({ success: [], errors: [] })

    try {
      // Vérifier que les utilisateurs existent
      const users = await Promise.all(
        validUsernames.map(async (username) => {
          try {
            const user = await twitterService.getUserByUsername(username)
            return { username, user, success: !!user }
          } catch (error) {
            return { username, user: null, success: false }
          }
        })
      )

      const success = users.filter(u => u.success).map(u => u.username)
      const errors = users.filter(u => !u.success).map(u => u.username)

      setResults({ success, errors })

      if (success.length > 0) {
        // Ajouter les influenceurs
        await twitterService.addCryptoInfluencers(success)
        onInfluencersAdded(success)
      }

    } catch (error) {
      console.error('Erreur lors de l\'ajout des influenceurs:', error)
      setResults({ success: [], errors: validUsernames })
    } finally {
      setLoading(false)
    }
  }

  const resetForm = () => {
    setUsernames([''])
    setResults({ success: [], errors: [] })
  }

  const handleClose = () => {
    resetForm()
    onClose()
  }

  return (
    <AnimatePresence>
      {isOpen && (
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
              <h2 className="text-2xl font-bold text-white">Ajouter des Influenceurs</h2>
              <motion.button
                onClick={handleClose}
                className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                <X className="w-6 h-6 text-white" />
              </motion.button>
            </div>

            {/* Instructions */}
            <div className="mb-6 p-4 bg-blue-500/10 border border-blue-500/20 rounded-xl">
              <div className="flex items-start space-x-3">
                <Twitter className="w-5 h-5 text-blue-400 mt-0.5" />
                <div>
                  <h3 className="text-white font-semibold mb-2">Comment ajouter des influenceurs</h3>
                  <ul className="text-sm text-white/80 space-y-1">
                    <li>• Entrez les noms d'utilisateur X/Twitter (sans @)</li>
                    <li>• Exemple: elonmusk, VitalikButerin, cz_binance</li>
                    <li>• Les profils seront vérifiés automatiquement</li>
                    <li>• Seuls les profils valides seront ajoutés</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Formulaire */}
            <div className="space-y-4 mb-6">
              {usernames.map((username, index) => (
                <motion.div
                  key={index}
                  className="flex items-center space-x-3"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <div className="flex-1">
                    <input
                      type="text"
                      placeholder="Nom d'utilisateur X/Twitter"
                      value={username}
                      onChange={(e) => updateUsername(index, e.target.value)}
                      className="crypto-input w-full"
                    />
                  </div>
                  {usernames.length > 1 && (
                    <motion.button
                      onClick={() => removeUsernameField(index)}
                      className="p-2 rounded-full bg-red-500/20 hover:bg-red-500/30 transition-colors"
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                    >
                      <X className="w-4 h-4 text-red-400" />
                    </motion.button>
                  )}
                </motion.div>
              ))}

              <motion.button
                onClick={addUsernameField}
                className="flex items-center space-x-2 text-purple-400 hover:text-purple-300 transition-colors"
                whileHover={{ scale: 1.05 }}
              >
                <Plus className="w-4 h-4" />
                <span>Ajouter un autre utilisateur</span>
              </motion.button>
            </div>

            {/* Résultats */}
            {(results.success.length > 0 || results.errors.length > 0) && (
              <motion.div
                className="mb-6 space-y-3"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                {results.success.length > 0 && (
                  <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-xl">
                    <div className="flex items-center space-x-2 mb-2">
                      <CheckCircle className="w-5 h-5 text-green-400" />
                      <span className="text-green-400 font-semibold">
                        {results.success.length} influenceur(s) ajouté(s)
                      </span>
                    </div>
                    <div className="text-sm text-white/80">
                      {results.success.map(username => `@${username}`).join(', ')}
                    </div>
                  </div>
                )}

                {results.errors.length > 0 && (
                  <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl">
                    <div className="flex items-center space-x-2 mb-2">
                      <AlertCircle className="w-5 h-5 text-red-400" />
                      <span className="text-red-400 font-semibold">
                        {results.errors.length} profil(s) non trouvé(s)
                      </span>
                    </div>
                    <div className="text-sm text-white/80">
                      {results.errors.map(username => `@${username}`).join(', ')}
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {/* Boutons d'action */}
            <div className="flex space-x-4">
              <motion.button
                onClick={handleSubmit}
                disabled={loading}
                className={`flex-1 py-3 px-6 rounded-xl font-semibold transition-all duration-300 ${
                  loading
                    ? 'bg-white/10 text-white/50 cursor-not-allowed'
                    : 'crypto-button hover:shadow-lg'
                }`}
                whileHover={!loading ? { scale: 1.02 } : {}}
                whileTap={!loading ? { scale: 0.98 } : {}}
              >
                {loading ? (
                  <div className="flex items-center justify-center space-x-2">
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Vérification...</span>
                  </div>
                ) : (
                  <div className="flex items-center justify-center space-x-2">
                    <Plus className="w-5 h-5" />
                    <span>Ajouter les influenceurs</span>
                  </div>
                )}
              </motion.button>

              <motion.button
                onClick={handleClose}
                className="px-6 py-3 bg-white/10 text-white/80 hover:bg-white/20 rounded-xl transition-colors"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                Annuler
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}


