"use client"

import { motion } from 'framer-motion'
import { useState } from 'react'
import { useGame } from '@/lib/game-context'
import { Lock, Key, Cpu, Binary, Shield, Zap, Eye, CircuitBoard } from 'lucide-react'

type PuzzleCardType = 'cipher' | 'sequence' | 'override' | 'object_search_room'

type PuzzleObjectProps = {
  id: string
  type: PuzzleCardType
  puzzleNumber: number
  position?: { x: number; y: number }
  className?: string
  onInteract: () => void
}

export function PuzzleObject({ id, type, puzzleNumber, position, className = '', onInteract }: PuzzleObjectProps) {
  const { puzzles, playSound } = useGame()
  const [isHovered, setIsHovered] = useState(false)
  
  const puzzle = puzzles.find(p => p.id === id)
  const isSolved = puzzle?.solved ?? false

  const iconMap = {
    cipher: Binary,
    sequence: Cpu,
    override: Shield,
    object_search_room: Eye,
  }

  const labelMap = {
    cipher: 'CIPHER LOCK',
    sequence: 'SEQUENCE PANEL',
    override: 'SECURITY OVERRIDE',
    object_search_room: 'OBJECT SEARCH',
  }

  const Icon = iconMap[type]

  return (
    <motion.div
      className={`${position ? 'absolute -translate-x-1/2 -translate-y-1/2' : 'relative'} ${className} cursor-pointer z-20`}
      style={position ? { left: `${position.x}%`, top: `${position.y}%` } : undefined}
      onMouseEnter={() => {
        setIsHovered(true)
        playSound('hover')
      }}
      onMouseLeave={() => setIsHovered(false)}
      onClick={() => {
        playSound('click')
        onInteract()
      }}
      whileHover={{ scale: 1.06, y: -2 }}
      whileTap={{ scale: 0.95 }}
    >
      {/* Glow effect */}
      <motion.div
        className={`absolute inset-0 rounded-2xl blur-xl ${isSolved ? 'bg-primary/35' : 'bg-accent/35'}`}
        animate={{
          opacity: [0.45, 0.8, 0.45],
          scale: [1, 1.15, 1],
        }}
        transition={{ duration: 2, repeat: Infinity }}
      />

      {/* Object container */}
      <motion.div
        className={`relative w-28 h-28 sm:w-32 sm:h-32 rounded-2xl border-2 flex flex-col items-center justify-center gap-2 ${
          isSolved ? 'border-primary bg-primary/15' : 'border-accent bg-card/80'
        }`}
        style={{
          backdropFilter: 'blur(12px)',
          boxShadow: isSolved
            ? '0 0 28px oklch(0.8 0.18 195 / 0.45), inset 0 0 24px oklch(0.8 0.18 195 / 0.2)'
            : '0 0 22px oklch(0.65 0.25 330 / 0.35), inset 0 0 18px oklch(0.8 0.18 195 / 0.12)',
        }}
        animate={isHovered && !isSolved ? {
          borderColor: ['oklch(0.65 0.25 330)', 'oklch(0.8 0.18 195)', 'oklch(0.65 0.25 330)'],
          boxShadow: [
            '0 0 24px oklch(0.65 0.25 330 / 0.4), inset 0 0 20px oklch(0.8 0.18 195 / 0.12)',
            '0 0 34px oklch(0.8 0.18 195 / 0.55), inset 0 0 24px oklch(0.8 0.18 195 / 0.2)',
            '0 0 24px oklch(0.65 0.25 330 / 0.4), inset 0 0 20px oklch(0.8 0.18 195 / 0.12)',
          ],
        } : {}}
        transition={{ duration: 1, repeat: Infinity }}
      >
        <span className="absolute top-2 left-2 rounded-full border border-primary/60 bg-background/70 px-2 py-0.5 font-mono text-[10px] text-primary">
          Puzzle {puzzleNumber}
        </span>

        <Icon className={`w-9 h-9 sm:w-10 sm:h-10 ${isSolved ? 'text-primary' : 'text-accent'}`} />
        <span className={`px-2 text-center font-mono text-[10px] sm:text-xs tracking-wide ${
          isSolved ? 'text-primary/80' : 'text-foreground/90'
        }`}>
          {labelMap[type]}
        </span>
        
        {isSolved && (
          <motion.div
            className="absolute inset-0 flex items-center justify-center bg-primary/18 rounded-2xl"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <span className="text-primary font-mono text-xs tracking-widest">SOLVED</span>
          </motion.div>
        )}
      </motion.div>

      {/* Label tooltip */}
      <motion.div
        className="absolute -bottom-10 left-1/2 -translate-x-1/2 whitespace-nowrap"
        initial={{ opacity: 0, y: -5 }}
        animate={{ opacity: isHovered ? 1 : 0, y: isHovered ? 0 : -5 }}
      >
        <span className={`font-mono text-xs px-2.5 py-1 rounded-md bg-card/85 border border-primary/40 ${
          isSolved ? 'text-primary' : 'text-accent'
        }`}>
          {isSolved ? `Puzzle ${puzzleNumber} Complete` : `Open Puzzle ${puzzleNumber}`}
        </span>
      </motion.div>

      {/* Interaction particles */}
      {isHovered && !isSolved && (
        <>
          {[...Array(6)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-1 h-1 rounded-full bg-accent"
              initial={{
                x: 0,
                y: 0,
                opacity: 1,
              }}
              animate={{
                x: Math.cos((i * 60 * Math.PI) / 180) * 40,
                y: Math.sin((i * 60 * Math.PI) / 180) * 40,
                opacity: 0,
              }}
              transition={{
                duration: 1,
                repeat: Infinity,
                delay: i * 0.1,
              }}
              style={{
                left: '50%',
                top: '50%',
              }}
            />
          ))}
        </>
      )}
    </motion.div>
  )
}

export function RoomEnvironment() {
  const decorationGrid = Array.from({ length: 5 }, (_, i) =>
    Array.from({ length: 3 }, (_, j) => ((i * 3 + j) % 2 === 0 ? 1 : 0.35))
  )

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* Floor grid */}
      <div
        className="absolute bottom-0 left-0 right-0 h-1/2"
        style={{
          background: `
            linear-gradient(to top, oklch(0.08 0.02 280) 0%, transparent 100%),
            repeating-linear-gradient(
              90deg,
              oklch(0.8 0.18 195 / 0.1) 0px,
              transparent 1px,
              transparent 50px
            ),
            repeating-linear-gradient(
              0deg,
              oklch(0.8 0.18 195 / 0.1) 0px,
              transparent 1px,
              transparent 50px
            )
          `,
          transform: 'perspective(500px) rotateX(60deg)',
          transformOrigin: 'bottom center',
        }}
      />

      {/* Ambient light sources */}
      <div className="absolute top-10 left-10 w-32 h-32 rounded-full bg-primary/5 blur-3xl" />
      <div className="absolute top-20 right-20 w-48 h-48 rounded-full bg-accent/5 blur-3xl" />
      <div className="absolute bottom-20 left-1/2 w-64 h-32 rounded-full bg-primary/10 blur-3xl" />

      {/* Wall panels */}
      <div className="absolute top-0 left-0 right-0 h-1/3 bg-gradient-to-b from-muted/20 to-transparent" />

      {/* Tech decorations */}
      <motion.div
        className="absolute top-20 right-10 flex flex-col gap-2"
        animate={{ opacity: [0.3, 0.6, 0.3] }}
        transition={{ duration: 3, repeat: Infinity }}
      >
        {[...Array(5)].map((_, i) => (
          <div key={i} className="flex gap-2">
            {[...Array(3)].map((_, j) => (
              <div
                key={j}
                className="w-2 h-2 rounded-sm bg-primary/30"
                style={{ opacity: decorationGrid[i]?.[j] ?? 0.35 }}
              />
            ))}
          </div>
        ))}
      </motion.div>

      {/* Circuit patterns */}
      <svg className="absolute bottom-10 left-10 w-48 h-48 opacity-10" viewBox="0 0 100 100">
        <path
          d="M10,50 L30,50 L35,45 L45,45 L50,50 L70,50 L75,55 L90,55"
          stroke="oklch(0.8 0.18 195)"
          strokeWidth="0.5"
          fill="none"
        />
        <path
          d="M20,60 L40,60 L45,65 L55,65 L60,60 L80,60"
          stroke="oklch(0.8 0.18 195)"
          strokeWidth="0.5"
          fill="none"
        />
        <circle cx="50" cy="50" r="3" fill="oklch(0.8 0.18 195)" />
        <circle cx="30" cy="50" r="2" fill="oklch(0.8 0.18 195)" />
        <circle cx="70" cy="50" r="2" fill="oklch(0.8 0.18 195)" />
      </svg>
    </div>
  )
}

export function InteractiveTerminal({ onClick }: { onClick: () => void }) {
  const [isHovered, setIsHovered] = useState(false)
  const { playSound } = useGame()
  const codeLineWidths = [68, 54, 82, 61, 74]

  return (
    <motion.div
      className="fixed bottom-4 left-4 sm:bottom-6 sm:left-6 cursor-pointer z-[45]"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={() => {
        playSound('terminalStartup')
        onClick()
      }}
      whileHover={{ scale: 1.03, y: -2 }}
      whileTap={{ scale: 0.95 }}
    >
      {/* Terminal screen */}
      <motion.div
        className="relative w-40 sm:w-52 h-24 sm:h-32 rounded-xl border border-primary/70 overflow-hidden bg-card/75"
        style={{
          backdropFilter: 'blur(14px)',
          boxShadow: '0 0 30px oklch(0.8 0.18 195 / 0.42), inset 0 0 24px oklch(0 0 0 / 0.5)',
        }}
        animate={{
          boxShadow: isHovered
            ? [
                '0 0 30px oklch(0.8 0.18 195 / 0.42), inset 0 0 24px oklch(0 0 0 / 0.5)',
                '0 0 46px oklch(0.8 0.18 195 / 0.62), inset 0 0 24px oklch(0 0 0 / 0.5)',
                '0 0 30px oklch(0.8 0.18 195 / 0.42), inset 0 0 24px oklch(0 0 0 / 0.5)',
              ]
            : [
                '0 0 24px oklch(0.8 0.18 195 / 0.32), inset 0 0 24px oklch(0 0 0 / 0.5)',
                '0 0 34px oklch(0.8 0.18 195 / 0.48), inset 0 0 24px oklch(0 0 0 / 0.5)',
                '0 0 24px oklch(0.8 0.18 195 / 0.32), inset 0 0 24px oklch(0 0 0 / 0.5)',
              ],
        }}
        transition={{ duration: 1, repeat: Infinity }}
      >
        {/* Screen content */}
        <div className="p-2 h-full flex flex-col">
          <div className="flex items-center gap-1 mb-2">
            <CircuitBoard className="w-3 h-3 text-primary" />
            <span className="font-mono text-[10px] text-primary">TERMINAL_07</span>
          </div>
          
          {/* Fake code lines */}
          <div className="flex-1 space-y-1 overflow-hidden">
            {[...Array(5)].map((_, i) => (
              <motion.div
                key={i}
                className="h-2 rounded"
                style={{
                  width: `${codeLineWidths[i]}%`,
                  background: 'oklch(0.8 0.18 195 / 0.2)',
                }}
                animate={{ opacity: [0.25, 0.65, 0.25] }}
                transition={{ duration: 1.8, repeat: Infinity, delay: i * 0.18 }}
              />
            ))}
          </div>

          {/* Blinking cursor */}
          <div className="flex items-center gap-1">
            <span className="font-mono text-[10px] text-primary">{'>'}</span>
            <motion.div
              className="w-2 h-3 bg-primary"
              animate={{ opacity: [1, 0, 1] }}
              transition={{ duration: 0.8, repeat: Infinity }}
            />
          </div>
        </div>

        {/* Scanline effect */}
        <motion.div
          className="absolute inset-0 bg-gradient-to-b from-transparent via-primary/5 to-transparent"
          animate={{ y: ['-100%', '100%'] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}
        />
      </motion.div>

      {/* Label */}
      <motion.div
        className="mt-2 text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: isHovered ? 1 : 0.5 }}
      >
        <span className="font-mono text-xs text-primary tracking-wide">HACK TERMINAL</span>
      </motion.div>
    </motion.div>
  )
}
