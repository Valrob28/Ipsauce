'use client'

import React from 'react'
import { motion } from 'framer-motion'

interface FearGreedIndicatorProps {
  value: number
}

export const FearGreedIndicator: React.FC<FearGreedIndicatorProps> = ({ value }) => {
  const getClassification = (val: number) => {
    if (val <= 20) return { text: 'Extreme Fear', color: '#FF4444', bgColor: 'bg-red-500/20' }
    if (val <= 40) return { text: 'Fear', color: '#FF8800', bgColor: 'bg-orange-500/20' }
    if (val <= 60) return { text: 'Neutral', color: '#FFA500', bgColor: 'bg-yellow-500/20' }
    if (val <= 80) return { text: 'Greed', color: '#00AA00', bgColor: 'bg-green-500/20' }
    return { text: 'Extreme Greed', color: '#00FF88', bgColor: 'bg-green-400/20' }
  }

  const classification = getClassification(value)
  const position = (value / 100) * 100

  return (
    <div className="space-y-4">
      {/* Barre de progression */}
      <div className="relative">
        <div className="fear-greed-indicator">
          <motion.div
            className="fear-greed-dot"
            style={{ left: `${position}%` }}
            initial={{ left: '50%' }}
            animate={{ left: `${position}%` }}
            transition={{ duration: 1, ease: "easeOut" }}
          />
        </div>
        
        {/* Labels */}
        <div className="flex justify-between text-xs text-white/60 mt-2">
          <span>0</span>
          <span>25</span>
          <span>50</span>
          <span>75</span>
          <span>100</span>
        </div>
      </div>

      {/* Valeur et classification */}
      <div className="text-center">
        <motion.div
          className="text-4xl font-bold mb-2"
          style={{ color: classification.color }}
          initial={{ scale: 0.8 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.5, type: "spring", stiffness: 200 }}
        >
          {value}
        </motion.div>
        
        <div className={`inline-block px-4 py-2 rounded-full ${classification.bgColor} border`} style={{ borderColor: classification.color }}>
          <span className="text-sm font-semibold" style={{ color: classification.color }}>
            {classification.text}
          </span>
        </div>
      </div>

      {/* Description */}
      <motion.p
        className="text-white/70 text-sm text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
      >
        {value <= 20 && "Le marché est en panique totale. Opportunité d'achat historique."}
        {value > 20 && value <= 40 && "Sentiment de peur dominant. Les investisseurs sont nerveux."}
        {value > 40 && value <= 60 && "Sentiment neutre. Le marché est équilibré."}
        {value > 60 && value <= 80 && "Sentiment de cupidité. Les investisseurs sont optimistes."}
        {value > 80 && "Euphorie totale. Attention aux corrections."}
      </motion.p>
    </div>
  )
}


