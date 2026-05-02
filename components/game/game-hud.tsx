"use client"

import { motion } from 'framer-motion'
import { useEffect, useRef } from 'react'
import { useGame } from '@/lib/game-context'
import { Clock, Package, MessageSquare, Terminal, AlertTriangle } from 'lucide-react'

export function GameHUD() {
  const { timeRemaining, inventory, puzzles, setScreen, glitchIntensity, playSound } = useGame()

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const solvedCount = puzzles.filter(p => p.solved).length
  const isLowTime = timeRemaining <= 60
  const isCriticalTime = timeRemaining <= 30
  const isEmergencyTime = timeRemaining <= 10 && timeRemaining > 0
  const lastBeepSecond = useRef<number | null>(null)
  const lastWarningMark = useRef<number | null>(null)

  useEffect(() => {
    if (!isEmergencyTime || lastBeepSecond.current === timeRemaining) return

    lastBeepSecond.current = timeRemaining
    playSound('alarm')
  }, [isEmergencyTime, timeRemaining, playSound])

  useEffect(() => {
    if (!isLowTime || timeRemaining <= 10 || timeRemaining % 10 !== 0) return
    if (lastWarningMark.current === timeRemaining) return
    lastWarningMark.current = timeRemaining
    playSound('timerWarning')
  }, [isLowTime, timeRemaining, playSound])

  return (
    <>
      {/* Top HUD Bar */}
      <motion.div
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="fixed top-0 left-0 right-0 z-40 p-4"
      >
        <div className="relative glass rounded-lg p-3 flex items-center justify-between gap-3">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded border border-primary flex items-center justify-center">
              <span className="text-primary font-mono text-xs font-bold">N7</span>
            </div>
            <div className="hidden sm:block">
              <p className="font-mono text-xs text-muted-foreground">NEUROLAB-7</p>
              <p className="font-mono text-[10px] text-muted-foreground/60">ESCAPE PROTOCOL ACTIVE</p>
            </div>
          </div>

          {/* Timer */}
          <motion.div
            className={`absolute left-1/2 -translate-x-1/2 flex items-center gap-2 px-4 py-2 rounded border ${
              isCriticalTime ? 'bg-destructive/20' : isLowTime ? 'bg-accent/20' : 'bg-muted/30'
            }`}
            style={{
              borderColor: isCriticalTime
                ? 'oklch(0.6 0.28 25 / 0.75)'
                : isLowTime
                ? 'oklch(0.74 0.2 52 / 0.7)'
                : 'oklch(0.8 0.18 195 / 0.35)',
            }}
            animate={
              isEmergencyTime
                ? {
                    scale: [1, 1.08, 1],
                    boxShadow: [
                      '0 0 8px oklch(0.6 0.28 25 / 0.35)',
                      '0 0 32px oklch(0.6 0.28 25 / 0.9)',
                      '0 0 8px oklch(0.6 0.28 25 / 0.35)',
                    ],
                  }
                : isCriticalTime
                ? {
                    scale: [1, 1.05, 1],
                    boxShadow: [
                      '0 0 6px oklch(0.6 0.28 25 / 0.25)',
                      '0 0 22px oklch(0.6 0.28 25 / 0.75)',
                      '0 0 6px oklch(0.6 0.28 25 / 0.25)',
                    ],
                  }
                : isLowTime
                ? {
                    scale: [1, 1.02, 1],
                    boxShadow: [
                      '0 0 6px oklch(0.74 0.2 52 / 0.25)',
                      '0 0 18px oklch(0.74 0.2 52 / 0.7)',
                      '0 0 6px oklch(0.74 0.2 52 / 0.25)',
                    ],
                  }
                : {
                    boxShadow: '0 0 20px oklch(0.8 0.18 195 / 0.15)',
                  }
            }
            transition={{ duration: isEmergencyTime ? 0.22 : isCriticalTime ? 0.35 : 0.75, repeat: Infinity }}
          >
            <Clock
              className="w-5 h-5"
              style={{
                color: isCriticalTime ? 'oklch(0.6 0.28 25)' : isLowTime ? 'oklch(0.74 0.2 52)' : 'oklch(0.8 0.18 195)',
              }}
            />
            <span className={`font-mono text-xl tracking-wider ${
              isCriticalTime ? 'text-destructive text-glow-red' : isLowTime ? 'text-glow-pink' : 'text-primary text-glow-cyan'
            }`}
            style={!isCriticalTime && isLowTime ? { color: 'oklch(0.74 0.2 52)' } : undefined}>
              {formatTime(timeRemaining)}
            </span>
            {isLowTime && (
              <AlertTriangle className="w-4 h-4 text-destructive animate-pulse" />
            )}
          </motion.div>

          {/* Puzzle progress */}
          <motion.div
            className="hidden md:flex items-center gap-2 rounded-lg border border-primary/40 bg-primary/10 px-3 py-1.5"
            animate={{
              boxShadow: [
                '0 0 8px oklch(0.8 0.18 195 / 0.25)',
                '0 0 20px oklch(0.8 0.18 195 / 0.45)',
                '0 0 8px oklch(0.8 0.18 195 / 0.25)',
              ],
            }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <span className="font-mono text-xs text-muted-foreground">PUZZLES:</span>
            <div className="flex gap-1">
              {puzzles.map((puzzle, i) => (
                <motion.div
                  key={puzzle.id}
                  className={`w-6 h-6 rounded border flex items-center justify-center font-mono text-xs ${
                    puzzle.solved
                      ? 'bg-primary/20 border-primary text-primary'
                      : 'bg-muted/20 border-muted-foreground/30 text-muted-foreground'
                  }`}
                  animate={puzzle.solved ? {
                    boxShadow: ['0 0 5px oklch(0.8 0.18 195)', '0 0 15px oklch(0.8 0.18 195)', '0 0 5px oklch(0.8 0.18 195)'],
                  } : {}}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  {puzzle.solved ? '✓' : i + 1}
                </motion.div>
              ))}
            </div>
            <span className="font-mono text-xs text-primary">{solvedCount}/3</span>
          </motion.div>
        </div>
      </motion.div>

      {/* Side quick actions */}
      <motion.div
        initial={{ x: -100, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="fixed left-4 top-1/2 -translate-y-1/2 z-40 flex flex-col gap-3"
      >
        {/* AI Chat button */}
        <motion.button
          onClick={() => setScreen('chat')}
          className="glass w-12 h-12 rounded-lg flex items-center justify-center group relative"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
        >
          <MessageSquare className="w-5 h-5 text-primary group-hover:text-glow-cyan" />
          <div className="absolute left-full ml-2 px-2 py-1 bg-card rounded text-xs font-mono opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
            AI ASSISTANT
          </div>
          {/* Notification dot */}
          <motion.div
            className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-accent"
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 1, repeat: Infinity }}
          />
        </motion.button>

        {/* Terminal button */}
        <motion.button
          onClick={() => setScreen('terminal')}
          className="glass w-12 h-12 rounded-lg flex items-center justify-center group relative"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
        >
          <Terminal className="w-5 h-5 text-primary group-hover:text-glow-cyan" />
          <div className="absolute left-full ml-2 px-2 py-1 bg-card rounded text-xs font-mono opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
            HACK TERMINAL
          </div>
        </motion.button>

        {/* Inventory button */}
        <motion.button
          className="glass w-12 h-12 rounded-lg flex items-center justify-center group relative"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
        >
          <Package className="w-5 h-5 text-primary group-hover:text-glow-cyan" />
          <div className="absolute left-full ml-2 px-2 py-1 bg-card rounded text-xs font-mono opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
            INVENTORY ({inventory.length})
          </div>
          {inventory.length > 0 && (
            <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center font-mono">
              {inventory.length}
            </span>
          )}
        </motion.button>
      </motion.div>

      {/* Glitch intensity warning */}
      {glitchIntensity > 0.3 && (
        <motion.div
          className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 glass px-4 py-2 rounded-lg"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-destructive animate-pulse" />
            <span className="font-mono text-xs text-destructive">
              SYSTEM INSTABILITY DETECTED - {Math.round(glitchIntensity * 100)}%
            </span>
          </div>
        </motion.div>
      )}
    </>
  )
}
