"use client"

import { motion, AnimatePresence } from 'framer-motion'
import { useEffect, useMemo, useState } from 'react'
import { X, Check } from 'lucide-react'
import { useGame } from '@/lib/game-context'
import { getPuzzleTypeLabel, normalizeAnswer } from '@/lib/puzzle-utils'

type PuzzleModalProps = {
  puzzleId: string
  onClose: () => void
  onSolve: () => void
}

function DynamicPuzzleContent({
  question,
  hint,
  answer,
  onSolve,
  onWrong,
  onSuccess,
}: {
  question: string
  hint: string
  answer: string
  onSolve: () => void
  onWrong: () => void
  onSuccess: () => void
}) {
  const [input, setInput] = useState('')
  const [error, setError] = useState(false)
  const [success, setSuccess] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const normalizedExpected = useMemo(() => normalizeAnswer(answer), [answer])

  const handleSubmit = () => {
    if (success) return

    const normalizedInput = normalizeAnswer(input)
    const isCorrect = normalizedInput === normalizedExpected

    if (process.env.NODE_ENV !== 'production') {
      console.debug('[DynamicPuzzle] Validation', {
        expectedAnswer: answer,
        userAnswer: input,
        normalizedExpected,
        normalizedInput,
        isCorrect,
      })
    }

    if (isCorrect) {
      onSuccess()
      setSuccess(true)
      setError(false)
      setErrorMessage('')
      setTimeout(onSolve, 450)
    } else {
      onWrong()
      setError(true)
      setSuccess(false)
      setErrorMessage('Incorrect response')
      setTimeout(() => {
        setError(false)
      }, 700)
    }
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <p className="font-mono text-xs text-muted-foreground mb-2">SECURITY CHALLENGE:</p>
        <motion.p
          className="font-mono text-2xl sm:text-3xl text-primary tracking-[0.2em]"
          animate={{ opacity: [1, 0.7, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          {question}
        </motion.p>
      </div>

      <div className="glass rounded-lg p-3">
        <p className="font-mono text-xs text-muted-foreground">HINT: {hint}</p>
      </div>

      <div className="space-y-3">
        <motion.input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
          placeholder="Enter your answer..."
          className={`w-full bg-muted/30 border rounded-lg px-4 py-3 font-mono text-foreground placeholder:text-muted-foreground focus:outline-none transition-colors ${
            success ? 'border-primary' : error ? 'border-destructive' : 'border-border focus:border-primary'
          }`}
          animate={{
            x: error ? [-6, 6, -4, 4, 0] : 0,
            boxShadow: success
              ? [
                  '0 0 0px oklch(0.8 0.18 195 / 0)',
                  '0 0 18px oklch(0.8 0.18 195 / 0.5)',
                  '0 0 10px oklch(0.8 0.18 195 / 0.25)',
                ]
              : error
              ? [
                  '0 0 0px oklch(0.6 0.28 25 / 0)',
                  '0 0 16px oklch(0.6 0.28 25 / 0.5)',
                  '0 0 0px oklch(0.6 0.28 25 / 0)',
                ]
              : '0 0 0px oklch(0.8 0.18 195 / 0)',
          }}
          transition={{ duration: error ? 0.35 : 0.5 }}
        />
        <AnimatePresence>
          {errorMessage && !success && (
            <motion.p
              className="font-mono text-xs text-destructive"
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
            >
              {errorMessage}
            </motion.p>
          )}
        </AnimatePresence>
        <AnimatePresence>
          {success && (
            <motion.p
              className="font-mono text-xs text-primary"
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
            >
              Protocol verified. Access granted.
            </motion.p>
          )}
        </AnimatePresence>
        <motion.button
          onClick={handleSubmit}
          className={`w-full bg-primary text-primary-foreground font-mono py-3 rounded-lg flex items-center justify-center gap-2 ${
            success ? 'opacity-90' : ''
          }`}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          animate={success ? { boxShadow: ['0 0 8px oklch(0.8 0.18 195 / 0.35)', '0 0 18px oklch(0.8 0.18 195 / 0.6)', '0 0 8px oklch(0.8 0.18 195 / 0.35)'] } : {}}
          transition={{ duration: 0.6 }}
        >
          <Check className="w-4 h-4" />
          {success ? 'VERIFIED' : 'VERIFY'}
        </motion.button>
      </div>
    </div>
  )
}

type SearchItem = {
  name: string
  x: number
  y: number
}

function hashString(value: string) {
  let hash = 0
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) >>> 0
  }
  return hash
}

function createSeededRandom(seed: number) {
  let state = seed || 1
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296
    return state / 4294967296
  }
}

function ObjectSearchPuzzle({
  question,
  hint,
  answer,
  visualData,
  onSolve,
  onWrong,
  onSuccess,
}: {
  question: string
  hint: string
  answer: string
  visualData?: { objectSearch?: { requiredObjects?: string[]; roomTheme?: string; seed?: number } }
  onSolve: () => void
  onWrong: () => void
  onSuccess: () => void
}) {
  const targetItems = useMemo(
    () =>
      (visualData?.objectSearch?.requiredObjects?.length
        ? visualData.objectSearch.requiredObjects.join(',')
        : answer
      )
        .split(',')
        .map((item) => item.trim().toLowerCase())
        .filter(Boolean)
        .slice(0, 3),
    [answer, visualData]
  )

  const sceneItems = useMemo(() => {
    const catalog = [
      'battery',
      'cd',
      'keycard',
      'floppy disk',
      'syringe',
      'circuit chip',
      'usb drive',
      'access card',
      'radio',
      'helmet',
      'key',
      'laptop',
      'cyber module',
      'energy cell',
    ]
    const seed = visualData?.objectSearch?.seed ?? hashString(`${question}|${answer}`)
    const random = createSeededRandom(seed)
    const selected = [...new Set([...targetItems, ...catalog.sort(() => random() - 0.5).slice(0, 7)])]
      .slice(0, 10)
      .map((name) => ({
        name,
        x: 10 + random() * 78,
        y: 12 + random() * 72,
      })) as SearchItem[]
    return selected
  }, [question, answer, targetItems])

  const [found, setFound] = useState<string[]>([])
  const [errorFlash, setErrorFlash] = useState(false)
  const [lastBurst, setLastBurst] = useState<{ x: number; y: number } | null>(null)

  const handleClickItem = (item: SearchItem) => {
    const normalized = normalizeAnswer(item.name)
    const isTarget = targetItems.some((target) => normalizeAnswer(target) === normalized)
    const alreadyFound = found.includes(normalized)

    if (isTarget && !alreadyFound) {
      const next = [...found, normalized]
      setFound(next)
      setLastBurst({ x: item.x, y: item.y })
      onSuccess()
      if (next.length === targetItems.length) {
        setTimeout(onSolve, 420)
      }
      return
    }

    onWrong()
    setErrorFlash(true)
    setTimeout(() => setErrorFlash(false), 250)
  }

  const roomThemeLabel = visualData?.objectSearch?.roomTheme ?? 'neon-cyber-lab'

  return (
    <div className="space-y-4">
      <div className="text-center">
        <p className="font-mono text-xs text-muted-foreground mb-2">{question}</p>
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent/80 mb-1">{roomThemeLabel.replaceAll('-', ' ')}</p>
        <p className="font-mono text-[11px] text-primary/80">Find these objects:</p>
        <div className="mt-2 flex flex-wrap justify-center gap-2">
          {targetItems.map((item) => {
            const done = found.includes(normalizeAnswer(item))
            return (
              <span
                key={item}
                className={`px-2 py-1 rounded-md border font-mono text-[10px] ${
                  done ? 'border-primary bg-primary/20 text-primary' : 'border-border bg-muted/25 text-muted-foreground'
                }`}
              >
                {item.toUpperCase()}
              </span>
            )
          })}
        </div>
      </div>

      <div className="glass rounded-lg p-3">
        <p className="font-mono text-xs text-muted-foreground">HINT: {hint}</p>
      </div>

      <motion.div
        className="relative h-72 rounded-xl border border-primary/30 bg-background/40 overflow-hidden"
        animate={errorFlash ? { x: [-4, 4, -2, 2, 0] } : { x: 0 }}
        transition={{ duration: 0.25 }}
      >
        <AnimatePresence>
          {errorFlash && (
            <motion.div
              className="absolute inset-0 pointer-events-none z-10 bg-destructive/20"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 0.8, 0] }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
            />
          )}
        </AnimatePresence>
        <motion.div
          className="absolute inset-0 pointer-events-none"
          animate={{
            background: [
              'radial-gradient(circle at 20% 20%, oklch(0.8 0.18 195 / 0.1), transparent 45%), radial-gradient(circle at 80% 80%, oklch(0.65 0.25 330 / 0.08), transparent 45%)',
              'radial-gradient(circle at 30% 30%, oklch(0.8 0.18 195 / 0.14), transparent 45%), radial-gradient(circle at 70% 70%, oklch(0.65 0.25 330 / 0.12), transparent 45%)',
              'radial-gradient(circle at 20% 20%, oklch(0.8 0.18 195 / 0.1), transparent 45%), radial-gradient(circle at 80% 80%, oklch(0.65 0.25 330 / 0.08), transparent 45%)',
            ],
          }}
          transition={{ duration: 5, repeat: Infinity }}
        />
        {sceneItems.map((item) => {
          const isFound = found.includes(normalizeAnswer(item.name))
          return (
            <motion.button
              key={item.name}
              className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-md border px-2 py-1 font-mono text-[10px] ${
                isFound
                  ? 'border-primary bg-primary/25 text-primary'
                  : 'border-accent/50 bg-card/75 text-foreground hover:border-primary hover:text-primary'
              }`}
              style={{ left: `${item.x}%`, top: `${item.y}%` }}
              whileHover={{ scale: 1.08, boxShadow: '0 0 16px oklch(0.8 0.18 195 / 0.45)' }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleClickItem(item)}
            >
              {item.name}
            </motion.button>
          )
        })}
        <AnimatePresence>
          {lastBurst && (
            <motion.div
              key={`${lastBurst.x}-${lastBurst.y}`}
              className="absolute pointer-events-none"
              style={{ left: `${lastBurst.x}%`, top: `${lastBurst.y}%` }}
              initial={{ opacity: 1, scale: 0.5 }}
              animate={{ opacity: 0, scale: 1.8 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45 }}
            >
              <div className="w-12 h-12 -translate-x-1/2 -translate-y-1/2 rounded-full border border-primary/80" />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  )
}

export function PuzzleModal({ puzzleId, onClose, onSolve }: PuzzleModalProps) {
  const { puzzles, playSound } = useGame()
  const puzzle = puzzles.find((entry) => entry.id === puzzleId)
  const [booting, setBooting] = useState(true)

  useEffect(() => {
    setBooting(true)
    const timeout = setTimeout(() => {
      setBooting(false)
      playSound('hologram')
    }, 650)
    return () => clearTimeout(timeout)
  }, [puzzleId, playSound])

  if (!puzzle) return null

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        {/* Backdrop */}
        <motion.div
          className="absolute inset-0 bg-background/80 backdrop-blur-sm"
          onClick={onClose}
        />

        {/* Modal */}
        <motion.div
          className="relative w-full max-w-md glass rounded-xl border border-primary/30 overflow-hidden"
          initial={{ scale: 0.82, opacity: 0, boxShadow: '0 0 0px oklch(0.8 0.18 195 / 0)' }}
          animate={{
            scale: 1,
            opacity: 1,
            boxShadow: '0 0 32px oklch(0.8 0.18 195 / 0.35)',
          }}
          exit={{ scale: 0.85, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 25 }}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-border">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              <h3 className="font-mono text-sm text-primary">{getPuzzleTypeLabel(puzzle.type)}</h3>
            </div>
            <motion.button
              onClick={onClose}
              className="w-8 h-8 rounded-lg glass flex items-center justify-center"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <X className="w-4 h-4 text-muted-foreground" />
            </motion.button>
          </div>

          {/* Content */}
          <div className="p-6">
            {booting ? (
              <motion.div
                className="h-64 rounded-xl border border-primary/30 bg-background/40 flex flex-col items-center justify-center gap-3"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <motion.div
                  className="w-40 h-1.5 rounded-full bg-primary/20 overflow-hidden"
                >
                  <motion.div
                    className="h-full bg-primary"
                    initial={{ x: '-100%' }}
                    animate={{ x: '0%' }}
                    transition={{ duration: 0.6, ease: 'easeOut' }}
                  />
                </motion.div>
                <p className="font-mono text-xs text-primary tracking-widest">INITIALIZING PUZZLE MATRIX...</p>
              </motion.div>
            ) : puzzle.type === 'object_search_room' ? (
              <ObjectSearchPuzzle
                question={puzzle.question}
                hint={puzzle.hint}
                answer={puzzle.answer}
                visualData={puzzle.visualData}
                onSolve={() => {
                  playSound('puzzleSolved')
                  onSolve()
                }}
                onWrong={() => playSound('wrongAnswer')}
                onSuccess={() => playSound('objectPickup')}
              />
            ) : (
              <DynamicPuzzleContent
                question={puzzle.question}
                hint={puzzle.hint}
                answer={puzzle.answer}
                onSolve={() => {
                  playSound('puzzleSolved')
                  onSolve()
                }}
                onWrong={() => playSound('wrongAnswer')}
                onSuccess={() => playSound('click')}
              />
            )}
          </div>

          {/* Scanline effect */}
          <motion.div
            className="absolute inset-0 pointer-events-none bg-gradient-to-b from-transparent via-primary/5 to-transparent"
            animate={{ y: ['-100%', '100%'] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
          />
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
