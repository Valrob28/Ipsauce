'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { Thermometer, Snowflake, Sun, Flame } from 'lucide-react'

interface MarketTemperatureProps {
  temperature: 'Froid' | 'Neutre' | 'Chaud' | 'Brûlant'
}

export const MarketTemperature: React.FC<MarketTemperatureProps> = ({ temperature }) => {
  const getTemperatureConfig = (temp: string) => {
    switch (temp) {
      case 'Froid':
        return {
          icon: Snowflake,
          color: '#3B82F6',
          bgColor: 'bg-blue-500/20',
          borderColor: 'border-blue-500/50',
          description: 'Marché froid - Opportunités d\'achat'
        }
      case 'Neutre':
        return {
          icon: Thermometer,
          color: '#10B981',
          bgColor: 'bg-green-500/20',
          borderColor: 'border-green-500/50',
          description: 'Marché équilibré - Conditions normales'
        }
      case 'Chaud':
        return {
          icon: Sun,
          color: '#F59E0B',
          bgColor: 'bg-yellow-500/20',
          borderColor: 'border-yellow-500/50',
          description: 'Marché chaud - Activité élevée'
        }
      case 'Brûlant':
        return {
          icon: Flame,
          color: '#EF4444',
          bgColor: 'bg-red-500/20',
          borderColor: 'border-red-500/50',
          description: 'Marché brûlant - Attention aux risques'
        }
      default:
        return {
          icon: Thermometer,
          color: '#10B981',
          bgColor: 'bg-green-500/20',
          borderColor: 'border-green-500/50',
          description: 'Marché équilibré'
        }
    }
  }

  const config = getTemperatureConfig(temperature)
  const Icon = config.icon

  return (
    <motion.div
      className={`p-6 rounded-xl border-2 ${config.bgColor} ${config.borderColor} backdrop-blur-sm`}
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.5, type: "spring", stiffness: 200 }}
    >
      <div className="flex items-center justify-center mb-4">
        <motion.div
          className="p-3 rounded-full"
          style={{ backgroundColor: config.color + '20' }}
          animate={{ rotate: [0, 5, -5, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        >
          <Icon 
            className="w-8 h-8" 
            style={{ color: config.color }}
          />
        </motion.div>
      </div>

      <motion.h3
        className="text-2xl font-bold text-center mb-2"
        style={{ color: config.color }}
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        {temperature}
      </motion.h3>

      <motion.p
        className="text-white/80 text-center text-sm"
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.4 }}
      >
        {config.description}
      </motion.p>

      {/* Barre de température visuelle */}
      <motion.div
        className="mt-4 h-2 bg-white/10 rounded-full overflow-hidden"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
      >
        <motion.div
          className="h-full rounded-full"
          style={{ backgroundColor: config.color }}
          initial={{ width: '0%' }}
          animate={{ 
            width: temperature === 'Froid' ? '25%' : 
                   temperature === 'Neutre' ? '50%' : 
                   temperature === 'Chaud' ? '75%' : '100%'
          }}
          transition={{ duration: 1, delay: 0.8, ease: "easeOut" }}
        />
      </motion.div>

      {/* Indicateur de niveau */}
      <motion.div
        className="flex justify-between mt-2 text-xs text-white/60"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
      >
        <span>Froid</span>
        <span>Neutre</span>
        <span>Chaud</span>
        <span>Brûlant</span>
      </motion.div>
    </motion.div>
  )
}


