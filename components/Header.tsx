'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui'
import { BarChart3, Twitter, Zap } from 'lucide-react'

export const Header: React.FC = () => {
  return (
    <motion.header
      className="w-full py-6 px-4"
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8 }}
    >
      <div className="container mx-auto flex items-center justify-between">
        {/* Logo */}
        <motion.div
          className="flex items-center space-x-3"
          whileHover={{ scale: 1.05 }}
          transition={{ type: "spring", stiffness: 300 }}
        >
          <div className="w-10 h-10 bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl flex items-center justify-center">
            <BarChart3 className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">CryptoVote</h1>
            <p className="text-sm text-white/60">Influenceur Voting</p>
          </div>
        </motion.div>

        {/* Navigation */}
        <nav className="hidden md:flex items-center space-x-8">
          <motion.a
            href="#market"
            className="text-white/80 hover:text-white transition-colors duration-300 flex items-center space-x-2"
            whileHover={{ scale: 1.05 }}
          >
            <Zap className="w-4 h-4" />
            <span>Marché</span>
          </motion.a>
          <motion.a
            href="#influencers"
            className="text-white/80 hover:text-white transition-colors duration-300 flex items-center space-x-2"
            whileHover={{ scale: 1.05 }}
          >
            <Twitter className="w-4 h-4" />
            <span>Influenceurs</span>
          </motion.a>
          <motion.a
            href="#leaderboard"
            className="text-white/80 hover:text-white transition-colors duration-300 flex items-center space-x-2"
            whileHover={{ scale: 1.05 }}
          >
            <BarChart3 className="w-4 h-4" />
            <span>Classement</span>
          </motion.a>
        </nav>

        {/* Wallet Button */}
        <motion.div
          whileHover={{ scale: 1.05 }}
          transition={{ type: "spring", stiffness: 300 }}
        >
          <WalletMultiButton className="crypto-button" />
        </motion.div>
      </div>
    </motion.header>
  )
}


