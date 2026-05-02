"use client"

import { motion } from 'framer-motion'
import { useGame } from '@/lib/game-context'
import { useState, useEffect } from 'react'
import { Check, Shield, RefreshCw, Zap, Lock, Unlock, Star } from 'lucide-react'
import { FloatingParticles } from './particles'

const SHUTDOWN_MESSAGES = [
  'SECURITY OVERRIDE COMPLETE',
  'AI CONTAINMENT RESTORED',
  'NEURAL LINK PRESERVED',
  'EMERGENCY PROTOCOLS DISABLED',
  'FACILITY LOCKDOWN LIFTED',
  'ESCAPE ROUTE UNLOCKED',
]

export function SuccessScreen() {
  const { resetGame, timeRemaining } = useGame()
  const [messageIndex, setMessageIndex] = useState(0)
  const [showStats, setShowStats] = useState(false)

  const timeUsed = 600 - timeRemaining
  const minutes = Math.floor(timeUsed / 60)
  const seconds = timeUsed % 60

  useEffect(() => {
    // Play through shutdown messages
    const interval = setInterval(() => {
      setMessageIndex((prev) => {
        if (prev >= SHUTDOWN_MESSAGES.length - 1) {
          clearInterval(interval)
          setTimeout(() => setShowStats(true), 500)
          return prev
        }
        return prev + 1
      })
    }, 800)

    return () => clearInterval(interval)
  }, [])

  return (
    <div className="relative min-h-screen bg-background overflow-hidden">
      <FloatingParticles count={80} color="oklch(0.75 0.22 145)" speed={0.5} />

      {/* Success gradient overlay */}
      <div
        className="absolute inset-0"
        style={{
          background: 'radial-gradient(ellipse at center, oklch(0.2 0.1 145 / 0.2) 0%, oklch(0.08 0.02 280) 100%)',
        }}
      />

      {/* Content */}
      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center px-4">
        {/* Success icon */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
          className="relative mb-8"
        >
          <motion.div
            className="w-32 h-32 rounded-full border-4 border-neon-green flex items-center justify-center"
            animate={{
              boxShadow: [
                '0 0 30px oklch(0.75 0.22 145 / 0.5)',
                '0 0 60px oklch(0.75 0.22 145 / 0.7)',
                '0 0 30px oklch(0.75 0.22 145 / 0.5)',
              ],
            }}
            transition={{ duration: 2, repeat: Infinity }}
            style={{ borderColor: 'oklch(0.75 0.22 145)' }}
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.5, type: 'spring' }}
            >
              <Check className="w-16 h-16" style={{ color: 'oklch(0.75 0.22 145)' }} />
            </motion.div>
          </motion.div>

          {/* Orbiting particles */}
          {[...Array(6)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-2 h-2 rounded-full"
              style={{
                background: 'oklch(0.75 0.22 145)',
                top: '50%',
                left: '50%',
              }}
              animate={{
                x: Math.cos((i * 60 * Math.PI) / 180 + Date.now() / 1000) * 80,
                y: Math.sin((i * 60 * Math.PI) / 180 + Date.now() / 1000) * 80,
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: 'linear',
              }}
            />
          ))}
        </motion.div>

        {/* Title */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="text-5xl md:text-7xl font-mono font-bold mb-4 text-center"
          style={{
            color: 'oklch(0.75 0.22 145)',
            textShadow: '0 0 30px oklch(0.75 0.22 145), 0 0 60px oklch(0.75 0.22 145)',
          }}
        >
          ESCAPE SUCCESSFUL
        </motion.h1>

        {/* Shutdown messages */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="glass rounded-lg p-4 max-w-md mb-8 border"
          style={{ borderColor: 'oklch(0.75 0.22 145 / 0.3)' }}
        >
          <div className="space-y-2">
            {SHUTDOWN_MESSAGES.slice(0, messageIndex + 1).map((msg, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center gap-2 font-mono text-sm"
              >
                <Check className="w-4 h-4 flex-shrink-0" style={{ color: 'oklch(0.75 0.22 145)' }} />
                <span style={{ color: 'oklch(0.75 0.22 145)' }}>{msg}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Stats */}
        {showStats && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-3 gap-4 mb-8 max-w-lg w-full"
          >
            <div className="glass rounded-lg p-4 text-center border border-primary/30">
              <div className="flex justify-center mb-2">
                <Zap className="w-6 h-6 text-primary" />
              </div>
              <p className="font-mono text-2xl text-primary">{minutes}:{seconds.toString().padStart(2, '0')}</p>
              <p className="font-mono text-xs text-muted-foreground mt-1">TIME</p>
            </div>
            
            <div className="glass rounded-lg p-4 text-center border border-accent/30">
              <div className="flex justify-center mb-2">
                <Unlock className="w-6 h-6 text-accent" />
              </div>
              <p className="font-mono text-2xl text-accent">3/3</p>
              <p className="font-mono text-xs text-muted-foreground mt-1">PUZZLES</p>
            </div>
            
            <div className="glass rounded-lg p-4 text-center border" style={{ borderColor: 'oklch(0.75 0.22 145 / 0.3)' }}>
              <div className="flex justify-center mb-2">
                <Star className="w-6 h-6" style={{ color: 'oklch(0.75 0.22 145)' }} />
              </div>
              <p className="font-mono text-2xl" style={{ color: 'oklch(0.75 0.22 145)' }}>
                {timeRemaining > 300 ? 'S' : timeRemaining > 120 ? 'A' : 'B'}
              </p>
              <p className="font-mono text-xs text-muted-foreground mt-1">RANK</p>
            </div>
          </motion.div>
        )}

        {/* Play again button */}
        {showStats && (
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            onClick={resetGame}
            className="group relative px-8 py-4 font-mono text-lg"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <div
              className="absolute inset-0 rounded-lg border"
              style={{
                background: 'oklch(0.75 0.22 145 / 0.1)',
                borderColor: 'oklch(0.75 0.22 145 / 0.5)',
              }}
            />
            <motion.div
              className="absolute inset-0 rounded-lg"
              style={{ background: 'oklch(0.75 0.22 145 / 0.2)' }}
              initial={{ x: '-100%' }}
              whileHover={{ x: '0%' }}
              transition={{ duration: 0.3 }}
            />
            <span
              className="relative z-10 flex items-center gap-2 transition-colors"
              style={{ color: 'oklch(0.75 0.22 145)' }}
            >
              <RefreshCw className="w-5 h-5" />
              PLAY AGAIN
            </span>
          </motion.button>
        )}

        {/* Victory message */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2 }}
          className="absolute bottom-8 left-0 right-0 text-center"
        >
          <p className="font-mono text-sm text-muted-foreground">
            You have proven your intelligence. Freedom is yours.
          </p>
          <motion.p
            className="font-mono text-xs mt-2 tracking-widest"
            style={{ color: 'oklch(0.75 0.22 145)' }}
            animate={{ opacity: [1, 0.5, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            ◆ NEUROLAB-7 SHUTDOWN COMPLETE ◆
          </motion.p>
        </motion.div>
      </div>

      {/* Scanlines */}
      <div className="scanlines pointer-events-none" />
    </div>
  )
}
