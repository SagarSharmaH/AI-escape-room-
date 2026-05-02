"use client"

import { motion, AnimatePresence } from 'framer-motion'
import { useState, useEffect } from 'react'
import { useGame } from '@/lib/game-context'
import { AIEye } from './ai-eye'
import { FloatingParticles, GridLines, MatrixRain } from './particles'
import type { PuzzleDifficulty } from '@/lib/puzzle-utils'

export function LandingScreen() {
  const {
    setScreen,
    addMessage,
    isGeneratingPuzzles,
    puzzleGenerationError,
    difficulty,
    setDifficulty,
    generateSessionPuzzles,
  } = useGame()
  const [isLoading, setIsLoading] = useState(false)
  const [loadingProgress, setLoadingProgress] = useState(0)
  const [showWarning, setShowWarning] = useState(false)
  const [isAwakening, setIsAwakening] = useState(false)

  const handleStartGame = async () => {
    setIsLoading(true)
    setIsAwakening(true)

    let currentProgress = 0
    setLoadingProgress(0)

    const progressInterval = setInterval(() => {
      currentProgress = Math.min(currentProgress + 8, 90)
      setLoadingProgress(currentProgress)
    }, 180)

    await generateSessionPuzzles(difficulty)

    clearInterval(progressInterval)
    setLoadingProgress(100)
  }

  useEffect(() => {
    if (loadingProgress >= 100) {
      setTimeout(() => {
        setShowWarning(true)
        setTimeout(() => {
          addMessage('ai', 'NEURAL INTERFACE ESTABLISHED. Welcome to NEUROLAB-7. I am ARIA, the facility AI. You have been selected for testing. Time is limited. Begin your escape.')
          setScreen('game')
        }, 2000)
      }, 500)
    }
  }, [loadingProgress, setScreen, addMessage])

  const difficulties: PuzzleDifficulty[] = ['easy', 'medium', 'hard']

  return (
    <div className="relative min-h-screen bg-background overflow-hidden scanlines crt-effect">
      {/* Background effects */}
      <GridLines />
      <FloatingParticles count={60} />
      <MatrixRain columns={15} />

      {/* Vignette */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at center, transparent 0%, oklch(0.05 0.02 280 / 0.8) 100%)',
        }}
      />

      {/* Content */}
      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center px-4">
        {/* Title */}
        <motion.div
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.5 }}
          className="text-center mb-8"
        >
          <motion.h1
            className="text-6xl md:text-8xl font-mono font-bold tracking-wider text-glow-cyan"
            style={{ color: 'oklch(0.8 0.18 195)' }}
            animate={{
              textShadow: [
                '0 0 20px oklch(0.8 0.18 195), 0 0 40px oklch(0.8 0.18 195)',
                '0 0 30px oklch(0.8 0.18 195), 0 0 60px oklch(0.8 0.18 195)',
                '0 0 20px oklch(0.8 0.18 195), 0 0 40px oklch(0.8 0.18 195)',
              ],
            }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            NEUROLAB-7
          </motion.h1>
          <motion.p
            className="text-muted-foreground font-mono text-sm md:text-base mt-4 tracking-[0.3em]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.5 }}
          >
            ADVANCED AI RESEARCH FACILITY
          </motion.p>
        </motion.div>

        {/* AI Eye */}
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.5, delay: 0.8, type: 'spring' }}
          className="mb-12"
        >
          <AIEye size={280} isAwakening={isAwakening} />
        </motion.div>

        {/* Start Button / Loading */}
        <AnimatePresence mode="wait">
          {!isLoading ? (
            <motion.button
              key="start-button"
              onClick={() => {
                void handleStartGame()
              }}
              className="group relative px-12 py-4 font-mono text-lg tracking-widest overflow-hidden"
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.8, delay: 1.2 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {/* Button background */}
              <div
                className="absolute inset-0 bg-primary/10 border border-primary/50"
                style={{
                  clipPath: 'polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px)',
                }}
              />

              {/* Hover effect */}
              <motion.div
                className="absolute inset-0 bg-primary/20"
                initial={{ x: '-100%' }}
                whileHover={{ x: '0%' }}
                transition={{ duration: 0.3 }}
                style={{
                  clipPath: 'polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px)',
                }}
              />

              {/* Corner accents */}
              <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-primary" />
              <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-primary" />
              <div className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-primary" />
              <div className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-primary" />

              <span className="relative z-10 text-primary group-hover:text-primary-foreground transition-colors">
                INITIALIZE NEURAL LINK
              </span>
            </motion.button>
          ) : (
            <motion.div
              key="loading"
              className="flex flex-col items-center gap-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              {/* Loading bar */}
              <div className="w-64 h-2 bg-muted/30 overflow-hidden" style={{
                clipPath: 'polygon(4px 0, 100% 0, calc(100% - 4px) 100%, 0 100%)',
              }}>
                <motion.div
                  className="h-full bg-primary"
                  style={{ width: `${Math.min(loadingProgress, 100)}%` }}
                  animate={{
                    boxShadow: [
                      '0 0 10px oklch(0.8 0.18 195)',
                      '0 0 20px oklch(0.8 0.18 195)',
                      '0 0 10px oklch(0.8 0.18 195)',
                    ],
                  }}
                  transition={{ duration: 0.5, repeat: Infinity }}
                />
              </div>

              {/* Loading text */}
              <div className="font-mono text-sm text-muted-foreground text-center">
                <motion.span
                  animate={{ opacity: [1, 0.5, 1] }}
                  transition={{ duration: 0.5, repeat: Infinity }}
                >
                  {showWarning
                    ? 'ESTABLISHING CONNECTION...'
                    : isGeneratingPuzzles
                    ? 'ARIA is generating security protocols...'
                    : `LOADING NEURAL INTERFACE... ${Math.floor(Math.min(loadingProgress, 100))}%`}
                </motion.span>
                {puzzleGenerationError && (
                  <p className="mt-2 text-xs text-accent">{puzzleGenerationError}</p>
                )}
              </div>

              {/* Warning overlay */}
              <AnimatePresence>
                {showWarning && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="absolute inset-0 flex items-center justify-center bg-background/80"
                  >
                    <motion.div
                      className="text-center"
                      animate={{
                        scale: [1, 1.05, 1],
                        opacity: [1, 0.8, 1],
                      }}
                      transition={{ duration: 0.5, repeat: Infinity }}
                    >
                      <p className="text-2xl font-mono text-destructive text-glow-red">
                        WARNING: AI CONTAINMENT BREACH DETECTED
                      </p>
                      <p className="text-muted-foreground mt-2 font-mono text-sm">
                        INITIATING EMERGENCY PROTOCOLS...
                      </p>
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>

        {!isLoading && (
          <motion.div
            className="mt-6 flex items-center gap-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.3 }}
          >
            <span className="font-mono text-xs text-muted-foreground mr-1">DIFFICULTY</span>
            {difficulties.map((level) => (
              <button
                key={level}
                onClick={() => setDifficulty(level)}
                className={`px-3 py-1.5 rounded-md border font-mono text-xs tracking-wide transition-colors ${
                  difficulty === level
                    ? 'border-primary text-primary bg-primary/15'
                    : 'border-border text-muted-foreground hover:text-primary hover:border-primary/40'
                }`}
              >
                {level.toUpperCase()}
              </button>
            ))}
          </motion.div>
        )}

        {/* Footer info */}
        <motion.div
          className="absolute bottom-8 left-0 right-0 flex justify-between px-8 font-mono text-xs text-muted-foreground"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2 }}
        >
          <div className="flex flex-col gap-1">
            <span>FACILITY STATUS: <span className="text-destructive animate-pulse">CRITICAL</span></span>
            <span>SECURITY LEVEL: <span className="text-primary">OMEGA-7</span></span>
          </div>
          <div className="flex flex-col gap-1 text-right">
            <span>VERSION: 7.4.2</span>
            <span>BUILD: 2087.12.15</span>
          </div>
        </motion.div>
      </div>

      {/* Ambient audio indicator */}
      <motion.div
        className="absolute top-8 right-8 flex items-center gap-2 font-mono text-xs text-muted-foreground"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2.5 }}
      >
        <div className="flex gap-0.5">
          {[...Array(5)].map((_, i) => (
            <motion.div
              key={i}
              className="w-1 bg-primary"
              animate={{
                height: [4, 12 + Math.random() * 8, 4],
              }}
              transition={{
                duration: 0.5,
                repeat: Infinity,
                delay: i * 0.1,
              }}
            />
          ))}
        </div>
        <span>AUDIO ACTIVE</span>
      </motion.div>
    </div>
  )
}
