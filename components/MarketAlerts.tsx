'use client'

import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { marketService } from '@/lib/market'
import { 
  AlertTriangle, 
  Info, 
  CheckCircle, 
  XCircle,
  TrendingUp,
  TrendingDown,
  Activity
} from 'lucide-react'

interface Alert {
  type: 'info' | 'warning' | 'danger' | 'success'
  title: string
  message: string
  timestamp: number
}

export const MarketAlerts: React.FC = () => {
  const [alerts, setAlerts] = useState<Alert[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadAlerts()
  }, [])

  const loadAlerts = async () => {
    try {
      const marketAlerts = await marketService.getMarketAlerts()
      setAlerts(marketAlerts)
    } catch (error) {
      console.error('Erreur lors du chargement des alertes:', error)
    } finally {
      setLoading(false)
    }
  }

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'info':
        return <Info className="w-5 h-5" />
      case 'warning':
        return <AlertTriangle className="w-5 h-5" />
      case 'danger':
        return <XCircle className="w-5 h-5" />
      case 'success':
        return <CheckCircle className="w-5 h-5" />
      default:
        return <Info className="w-5 h-5" />
    }
  }

  const getAlertColor = (type: string) => {
    switch (type) {
      case 'info':
        return 'border-blue-500/50 bg-blue-500/10 text-blue-400'
      case 'warning':
        return 'border-yellow-500/50 bg-yellow-500/10 text-yellow-400'
      case 'danger':
        return 'border-red-500/50 bg-red-500/10 text-red-400'
      case 'success':
        return 'border-green-500/50 bg-green-500/10 text-green-400'
      default:
        return 'border-white/20 bg-white/5 text-white'
    }
  }

  const formatTimeAgo = (timestamp: number): string => {
    const now = Date.now()
    const diff = now - timestamp
    const minutes = Math.floor(diff / 60000)
    const hours = Math.floor(diff / 3600000)
    const days = Math.floor(diff / 86400000)

    if (days > 0) return `Il y a ${days} jour${days > 1 ? 's' : ''}`
    if (hours > 0) return `Il y a ${hours} heure${hours > 1 ? 's' : ''}`
    if (minutes > 0) return `Il y a ${minutes} minute${minutes > 1 ? 's' : ''}`
    return 'À l\'instant'
  }

  if (loading) {
    return (
      <div className="crypto-card">
        <h2 className="text-2xl font-bold text-white mb-6">Alertes du Marché</h2>
        <div className="flex items-center justify-center py-8">
          <div className="w-6 h-6 border-2 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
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
        <h2 className="text-2xl font-bold text-white">Alertes du Marché</h2>
        <div className="flex items-center space-x-2 text-white/60">
          <Activity className="w-5 h-5" />
          <span className="text-sm">Temps réel</span>
        </div>
      </div>

      <div className="space-y-4">
        <AnimatePresence>
          {alerts.map((alert, index) => (
            <motion.div
              key={`${alert.timestamp}-${index}`}
              className={`p-4 rounded-xl border-2 ${getAlertColor(alert.type)}`}
              initial={{ opacity: 0, x: -20, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 20, scale: 0.95 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              whileHover={{ scale: 1.02 }}
            >
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0 mt-0.5">
                  {getAlertIcon(alert.type)}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold text-white">{alert.title}</h3>
                    <span className="text-xs text-white/60">
                      {formatTimeAgo(alert.timestamp)}
                    </span>
                  </div>
                  
                  <p className="text-sm text-white/80 leading-relaxed">
                    {alert.message}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {alerts.length === 0 && (
          <motion.div
            className="text-center py-12"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-white/60" />
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">
              Aucune alerte active
            </h3>
            <p className="text-white/60">
              Le marché semble stable pour le moment
            </p>
          </motion.div>
        )}
      </div>

      {/* Statistiques des alertes */}
      <motion.div
        className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4 pt-6 border-t border-white/10"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
      >
        <div className="text-center">
          <div className="flex items-center justify-center space-x-1 text-white/60 mb-2">
            <Info className="w-4 h-4" />
            <span className="text-sm">Info</span>
          </div>
          <p className="text-xl font-bold text-blue-400">
            {alerts.filter(a => a.type === 'info').length}
          </p>
        </div>
        
        <div className="text-center">
          <div className="flex items-center justify-center space-x-1 text-white/60 mb-2">
            <AlertTriangle className="w-4 h-4" />
            <span className="text-sm">Avertissements</span>
          </div>
          <p className="text-xl font-bold text-yellow-400">
            {alerts.filter(a => a.type === 'warning').length}
          </p>
        </div>
        
        <div className="text-center">
          <div className="flex items-center justify-center space-x-1 text-white/60 mb-2">
            <XCircle className="w-4 h-4" />
            <span className="text-sm">Dangers</span>
          </div>
          <p className="text-xl font-bold text-red-400">
            {alerts.filter(a => a.type === 'danger').length}
          </p>
        </div>
        
        <div className="text-center">
          <div className="flex items-center justify-center space-x-1 text-white/60 mb-2">
            <CheckCircle className="w-4 h-4" />
            <span className="text-sm">Succès</span>
          </div>
          <p className="text-xl font-bold text-green-400">
            {alerts.filter(a => a.type === 'success').length}
          </p>
        </div>
      </motion.div>
    </motion.div>
  )
}


