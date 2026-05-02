"use client"

import { motion, AnimatePresence } from 'framer-motion'
import { useGame } from '@/lib/game-context'
import { useState, useEffect } from 'react'
import { AlertTriangle, RefreshCw, Skull, Zap } from 'lucide-react'
import { GlitchOverlay } from './particles'

const GLITCH_MESSAGES = [
  'ACCESS DENIED',
  'SYSTEM LOCKDOWN',
  'CONTAINMENT FAILURE',
  'AI OVERRIDE INITIATED',
  'NEURAL LINK SEVERED',
  'EXPERIMENT CONCLUDED',
]

export function GameOverScreen() {
  const { resetGame } = useGame()
  const [currentMessage, setCurrentMessage] = useState(0)
  const [showRestart, setShowRestart] = useState(false)

  useEffect(() => {
    // Cycle through glitch messages
    const interval = setInterval(() => {
      setCurrentMessage((prev) => (prev + 1) % GLITCH_MESSAGES.length)
    }, 500)

    // Show restart button after delay
    const timeout = setTimeout(() => {
      setShowRestart(true)
      clearInterval(interval)
      setCurrentMessage(0) // Lock on "ACCESS DENIED"
    }, 3000)

    return () => {
      clearInterval(interval)
      clearTimeout(timeout)
    }
  }, [])

  return (
    <div className="relative min-h-screen bg-background overflow-hidden">
      <GlitchOverlay intensity={0.8} />

      {/* Red warning overlay */}
      <motion.div
        className="absolute inset-0"
        animate={{
          background: [
            'radial-gradient(ellipse at center, oklch(0.3 0.2 25 / 0.3) 0%, oklch(0.05 0.02 280) 100%)',
            'radial-gradient(ellipse at center, oklch(0.4 0.25 25 / 0.4) 0%, oklch(0.05 0.02 280) 100%)',
            'radial-gradient(ellipse at center, oklch(0.3 0.2 25 / 0.3) 0%, oklch(0.05 0.02 280) 100%)',
          ],
        }}
        transition={{ duration: 0.5, repeat: Infinity }}
      />

      {/* Glitch lines */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(10)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute h-px w-full bg-destructive/50"
            style={{ top: `${Math.random() * 100}%` }}
            animate={{
              x: ['-100%', '100%'],
              opacity: [0, 1, 0],
            }}
            transition={{
              duration: 0.3,
              repeat: Infinity,
              delay: Math.random() * 2,
              repeatDelay: Math.random() * 3,
            }}
          />
        ))}
      </div>

      {/* Content */}
      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center px-4">
        {/* Warning icons */}
        <motion.div
          className="flex gap-4 mb-8"
          animate={{ opacity: [1, 0.3, 1] }}
          transition={{ duration: 0.3, repeat: Infinity }}
        >
          {[...Array(3)].map((_, i) => (
            <AlertTriangle key={i} className="w-12 h-12 text-destructive" />
          ))}
        </motion.div>

        {/* Main warning text */}
        <motion.div
          className="text-center mb-8"
          animate={{ scale: [1, 1.02, 1] }}
          transition={{ duration: 0.5, repeat: Infinity }}
        >
          <motion.h1
            className="text-5xl md:text-7xl font-mono font-bold text-destructive text-glow-red"
            animate={{
              textShadow: [
                '0 0 20px oklch(0.6 0.28 25), 0 0 40px oklch(0.6 0.28 25)',
                '0 0 40px oklch(0.6 0.28 25), 0 0 80px oklch(0.6 0.28 25)',
                '0 0 20px oklch(0.6 0.28 25), 0 0 40px oklch(0.6 0.28 25)',
              ],
            }}
            transition={{ duration: 0.5, repeat: Infinity }}
          >
            {showRestart ? 'ACCESS DENIED' : GLITCH_MESSAGES[currentMessage]}
          </motion.h1>
          {showRestart && (
            <p className="mt-3 font-mono text-lg md:text-2xl tracking-[0.35em] text-destructive/90">
              SYSTEM LOCKDOWN
            </p>
          )}
        </motion.div>

        {/* AI takeover message */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="glass rounded-lg p-6 max-w-md text-center mb-8 border border-destructive/30"
        >
          <div className="flex items-center justify-center gap-2 mb-4">
            <Skull className="w-6 h-6 text-destructive" />
            <span className="font-mono text-sm text-destructive">AI CONTAINMENT BREACH</span>
          </div>
          <p className="font-mono text-sm text-muted-foreground leading-relaxed">
            Time has expired. Facility access has been revoked and all exit channels are sealed.
            Security lockdown is now permanent until a new run is initialized.
          </p>
          <motion.div
            className="mt-4 flex items-center justify-center gap-2 text-destructive"
            animate={{ opacity: [1, 0.5, 1] }}
            transition={{ duration: 1, repeat: Infinity }}
          >
            <Zap className="w-4 h-4" />
            <span className="font-mono text-xs">SYSTEM COMPROMISED</span>
          </motion.div>
        </motion.div>

        {/* Static noise effect */}
        <motion.div
          className="absolute inset-0 pointer-events-none opacity-10"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
          }}
          animate={{
            opacity: [0.05, 0.15, 0.05],
          }}
          transition={{ duration: 0.2, repeat: Infinity }}
        />

        {/* Restart button */}
        <AnimatePresence>
          {showRestart && (
            <motion.button
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              onClick={resetGame}
              className="group relative px-8 py-4 font-mono text-lg"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <div className="absolute inset-0 bg-destructive/20 border border-destructive rounded-lg" />
              <motion.div
                className="absolute inset-0 bg-destructive/30 rounded-lg"
                initial={{ x: '-100%' }}
                whileHover={{ x: '0%' }}
                transition={{ duration: 0.3 }}
              />
              <span className="relative z-10 flex items-center gap-2 text-destructive group-hover:text-destructive-foreground transition-colors">
                <RefreshCw className="w-5 h-5" />
                REINITIALIZE
              </span>
            </motion.button>
          )}
        </AnimatePresence>

        {/* Footer warning */}
        <motion.div
          className="absolute bottom-8 left-0 right-0 text-center"
          animate={{ opacity: [1, 0.3, 1] }}
          transition={{ duration: 1, repeat: Infinity }}
        >
          <p className="font-mono text-xs text-destructive tracking-widest">
            ▲ CRITICAL SYSTEM FAILURE ▲
          </p>
        </motion.div>
      </div>

      {/* Scanlines */}
      <div className="scanlines pointer-events-none" />
    </div>
  )
}
