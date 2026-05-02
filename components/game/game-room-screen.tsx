"use client"

import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { useGame } from '@/lib/game-context'
import { GameHUD } from './game-hud'
import { PuzzleObject, RoomEnvironment, InteractiveTerminal } from './puzzle-objects'
import { FloatingParticles, GlitchOverlay } from './particles'
import { PuzzleModal } from './puzzle-modal'
import { getPuzzleTypeLabel } from '@/lib/puzzle-utils'
import { AriaAssistantPanel } from './aria-assistant-panel'

export function GameRoomScreen() {
  const {
    setScreen,
    glitchIntensity,
    solvePuzzle,
    puzzles,
    timeRemaining,
    startTimer,
    isTimerRunning,
    sessionStory,
    playSound,
  } = useGame()

  const [activePuzzle, setActivePuzzle] = useState<string | null>(null)

  const isEmergencyTime = timeRemaining <= 10 && timeRemaining > 0
  const isCriticalTime = timeRemaining <= 30 && timeRemaining > 0

  const [announcement, setAnnouncement] = useState('SYSTEM READY')

  useEffect(() => {
    if (!isTimerRunning && timeRemaining > 0) {
      startTimer()
    }
  }, [isTimerRunning, startTimer, timeRemaining])

  useEffect(() => {
    const lines = [
      `MISSION: ${sessionStory.missionBriefing}`,
      `CORRUPTION: ${sessionStory.systemCorruptionEvent}`,
      `STATUS: ${sessionStory.emergencyStatus}`,
    ]

    let index = 0

    setAnnouncement(lines[index] ?? 'SYSTEM READY')

    const interval = setInterval(() => {
      index = (index + 1) % lines.length
      setAnnouncement(lines[index] ?? 'SYSTEM READY')
      playSound('hologram')
    }, 7500)

    return () => clearInterval(interval)
  }, [sessionStory, playSound])

  const handlePuzzleInteract = (puzzleId: string) => {
    if (timeRemaining <= 0) return

    const puzzle = puzzles.find((p) => p.id === puzzleId)

    if (puzzle && !puzzle.solved) {
      setActivePuzzle(puzzleId)
    }
  }

  const handlePuzzleSolve = (puzzleId: string) => {
    solvePuzzle(puzzleId)
    setActivePuzzle(null)
  }

  const puzzleNodes = [
    { id: 'cipher', number: 1 },
    { id: 'sequence', number: 2 },
    { id: 'override', number: 3 },
  ]

  return (
    <motion.div
      className="relative min-h-screen bg-background overflow-hidden"
      animate={
        isEmergencyTime
          ? {
              x: [0, -3, 3, -2, 2, 0],
              y: [0, 1, -1, 0],
            }
          : { x: 0, y: 0 }
      }
      transition={{
        duration: 0.22,
        repeat: isEmergencyTime ? Infinity : 0,
      }}
    >
      {/* Background */}
      <RoomEnvironment />

      <motion.div
        className="absolute inset-0 pointer-events-none z-0"
        animate={{
          background: [
            'radial-gradient(circle at 20% 10%, oklch(0.8 0.18 195 / 0.08), transparent 45%), radial-gradient(circle at 80% 20%, oklch(0.65 0.25 330 / 0.08), transparent 45%)',
            'radial-gradient(circle at 30% 18%, oklch(0.8 0.18 195 / 0.12), transparent 48%), radial-gradient(circle at 70% 22%, oklch(0.65 0.25 330 / 0.12), transparent 48%)',
            'radial-gradient(circle at 20% 10%, oklch(0.8 0.18 195 / 0.08), transparent 45%), radial-gradient(circle at 80% 20%, oklch(0.65 0.25 330 / 0.08), transparent 45%)',
          ],
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />

      <FloatingParticles count={30} speed={0.5} />

      <GlitchOverlay intensity={glitchIntensity} />

      {/* Critical overlay */}
      {isCriticalTime && (
        <motion.div
          className="absolute inset-0 pointer-events-none z-10"
          animate={{
            opacity: isEmergencyTime
              ? [0.15, 0.35, 0.2, 0.45, 0.15]
              : [0.05, 0.18, 0.06],
          }}
          transition={{
            duration: isEmergencyTime ? 0.28 : 0.65,
            repeat: Infinity,
          }}
        />
      )}

      {/* HUD */}
      <GameHUD />

      {/* Main Content */}
      <motion.div
        className="relative z-20 min-h-screen pt-24 pb-8 px-4 lg:pr-[26rem]"
        animate={{
          y: [0, -2, 0, 2, 0],
          x: [0, 1, 0, -1, 0],
        }}
        transition={{
          duration: 14,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      >
        {/* Title */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="text-center mb-6"
        >
          <h2 className="font-mono text-2xl text-primary text-glow-cyan">
            CONTAINMENT CHAMBER 07
          </h2>

          <p className="font-mono text-xs text-muted-foreground mt-1">
            {sessionStory.facilityName} // SECURITY LEVEL: MAXIMUM
          </p>

          <motion.p
            className="font-mono text-[10px] text-accent mt-2 tracking-wide"
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 1.8, repeat: Infinity }}
          >
            {announcement}
          </motion.p>
        </motion.div>

        {/* Puzzle Area */}
        <div className="relative w-full max-w-5xl mx-auto min-h-[460px] rounded-2xl border border-primary/20 bg-card/20 backdrop-blur-[2px] px-4 py-6 sm:p-8 overflow-hidden">
          {/* Network lines */}
          <svg
            className="absolute inset-0 hidden lg:block w-full h-full pointer-events-none opacity-80"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
          >
            <motion.path
              d="M 17 50 L 50 28 L 83 50"
              stroke="oklch(0.8 0.18 195 / 0.7)"
              strokeWidth="0.7"
              fill="none"
              strokeDasharray="4 2"
              animate={{ strokeDashoffset: [0, -12] }}
              transition={{
                duration: 2.2,
                repeat: Infinity,
                ease: 'linear',
              }}
            />
          </svg>

          {/* Puzzle Grid */}
          <div className="relative z-20 grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8 place-items-center pt-6 lg:pt-8 pb-20">
            {puzzleNodes.map((node) => (
              <PuzzleObject
                key={node.id}
                id={node.id}
                type={
                  (puzzles.find((p) => p.id === node.id)?.type ===
                  'object_search_room'
                    ? 'object_search_room'
                    : node.id) as
                    | 'cipher'
                    | 'sequence'
                    | 'override'
                    | 'object_search_room'
                }
                puzzleNumber={node.number}
                onInteract={() => handlePuzzleInteract(node.id)}
              />
            ))}
          </div>

          {/* Terminal */}
          <InteractiveTerminal onClick={() => setScreen('terminal')} />
        </div>

        {/* Objectives */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1 }}
          className="fixed bottom-4 left-4 right-4 sm:right-4 sm:left-auto sm:w-80 lg:top-28 lg:bottom-auto glass rounded-lg p-4 z-30"
        >
          <h3 className="font-mono text-sm text-primary mb-2">
            OBJECTIVES
          </h3>

          <ul className="space-y-1">
            {puzzles.map((puzzle) => (
              <li
                key={puzzle.id}
                className={`font-mono text-xs flex items-center gap-2 ${
                  puzzle.solved
                    ? 'text-primary line-through opacity-50'
                    : 'text-muted-foreground'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    puzzle.solved
                      ? 'bg-primary'
                      : 'bg-muted-foreground/30'
                  }`}
                />

                {getPuzzleTypeLabel(puzzle.type)}
              </li>
            ))}
          </ul>

          <div className="mt-3 pt-3 border-t border-border">
            <p className="font-mono text-[10px] text-muted-foreground">
              Click glowing objects to interact. Ask ARIA for hints.
            </p>
          </div>
        </motion.div>
      </motion.div>

      {/* Proper ARIA assistant */}
      <AriaAssistantPanel />

      {/* Puzzle Modal */}
      {activePuzzle && (
        <PuzzleModal
          puzzleId={activePuzzle}
          onClose={() => setActivePuzzle(null)}
          onSolve={() => handlePuzzleSolve(activePuzzle)}
        />
      )}

      {/* Scanlines */}
      <div className="scanlines pointer-events-none z-0" />
    </motion.div>
  )
}