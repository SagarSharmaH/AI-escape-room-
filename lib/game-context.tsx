"use client"

import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from 'react'
import {
  getDefaultStory,
  getFallbackPuzzles,
  hashPuzzleSet,
  type DynamicPuzzle,
  type DynamicPuzzleType,
  type PuzzleDifficulty,
  type SessionNarrative,
} from './puzzle-utils'

export type GameScreen = 'landing' | 'game' | 'chat' | 'terminal' | 'gameover' | 'success'

export type InventoryItem = {
  id: string
  name: string
  icon: string
  description: string
}

export type PuzzleState = {
  id: string
  solved: boolean
  attempts: number
  type: DynamicPuzzle['type']
  title: string
  question: string
  hint: string
  answer: string
  difficulty: PuzzleDifficulty
  visualData?: DynamicPuzzle['visualData']
}

type GameContextType = {
  currentScreen: GameScreen
  setScreen: (screen: GameScreen) => void
  timeRemaining: number
  setTimeRemaining: (time: number) => void
  isTimerRunning: boolean
  startTimer: () => void
  pauseTimer: () => void
  resetTimer: () => void
  inventory: InventoryItem[]
  addToInventory: (item: InventoryItem) => void
  removeFromInventory: (itemId: string) => void
  puzzles: PuzzleState[]
  isGeneratingPuzzles: boolean
  puzzleGenerationError: string | null
  difficulty: PuzzleDifficulty
  setDifficulty: (difficulty: PuzzleDifficulty) => void
  generateSessionPuzzles: (difficulty?: PuzzleDifficulty) => Promise<boolean>
  sessionStory: SessionNarrative
  sessionSeed: number
  solvePuzzle: (puzzleId: string) => void
  messages: { role: 'user' | 'ai'; content: string }[]
  addMessage: (role: 'user' | 'ai', content: string) => void
  glitchIntensity: number
  setGlitchIntensity: (intensity: number) => void
  soundVolume: number
  setSoundVolume: (volume: number) => void
  playSound: (sound: GameSound) => void
  resetGame: () => void
}

export type GameSound =
  | 'hover'
  | 'click'
  | 'typing'
  | 'puzzleSolved'
  | 'wrongAnswer'
  | 'timerWarning'
  | 'alarm'
  | 'objectPickup'
  | 'hologram'
  | 'terminalStartup'
  | 'aiMessage'

const GameContext = createContext<GameContextType | undefined>(undefined)

const INITIAL_TIME = 180 // 3 minutes in seconds
const RECENT_TYPES_KEY = 'ai-escape-recent-types'
const RECENT_HASHES_KEY = 'ai-escape-recent-hashes'

const PUZZLE_SLOTS = ['cipher', 'sequence', 'override'] as const

function toPuzzleState(generated: DynamicPuzzle[]): PuzzleState[] {
  return PUZZLE_SLOTS.map((slot, index) => {
    const puzzle = generated[index]
    return {
      id: slot,
      solved: false,
      attempts: 0,
      type: puzzle.type,
      title: puzzle.title,
      question: puzzle.question,
      hint: puzzle.hint,
      answer: puzzle.answer,
      difficulty: puzzle.difficulty,
      visualData: puzzle.visualData,
    }
  })
}

const INITIAL_PUZZLES: PuzzleState[] = toPuzzleState(getFallbackPuzzles('medium'))

export function GameProvider({ children }: { children: ReactNode }) {
  const [currentScreen, setCurrentScreen] = useState<GameScreen>('landing')
  const [timeRemaining, setTimeRemaining] = useState(INITIAL_TIME)
  const [isTimerRunning, setIsTimerRunning] = useState(false)
  const [inventory, setInventory] = useState<InventoryItem[]>([])
  const [puzzles, setPuzzles] = useState<PuzzleState[]>(INITIAL_PUZZLES)
  const [isGeneratingPuzzles, setIsGeneratingPuzzles] = useState(false)
  const [puzzleGenerationError, setPuzzleGenerationError] = useState<string | null>(null)
  const [difficulty, setDifficulty] = useState<PuzzleDifficulty>('medium')
  const [sessionSeed, setSessionSeed] = useState<number>(Date.now())
  const [sessionStory, setSessionStory] = useState<SessionNarrative>(getDefaultStory())
  const [messages, setMessages] = useState<{ role: 'user' | 'ai'; content: string }[]>([])
  const [glitchIntensity, setGlitchIntensity] = useState(0)
  const [soundVolume, setSoundVolume] = useState(0.55)

  // Timer effect
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null
    
    if (isTimerRunning && timeRemaining > 0) {
      interval = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            setIsTimerRunning(false)
            setCurrentScreen('gameover')
            return 0
          }
          const next = prev - 1
          // Increase glitch intensity as time runs out
          if (next <= 10) {
            setGlitchIntensity(1)
          } else if (next <= 30) {
            setGlitchIntensity(0.65 + ((30 - next) / 20) * 0.25)
          } else if (next <= 60) {
            setGlitchIntensity(0.25 + ((60 - next) / 30) * 0.35)
          } else {
            setGlitchIntensity(0)
          }
          return next
        })
      }, 1000)
    }
    
    return () => {
      if (interval) clearInterval(interval)
    }
  }, [isTimerRunning, timeRemaining])

  const setScreen = useCallback((screen: GameScreen) => {
    setCurrentScreen(screen)
  }, [])

  const startTimer = useCallback(() => {
    setIsTimerRunning(true)
  }, [])

  const pauseTimer = useCallback(() => {
    setIsTimerRunning(false)
  }, [])

  const resetTimer = useCallback(() => {
    setTimeRemaining(INITIAL_TIME)
    setIsTimerRunning(false)
  }, [])

  const addToInventory = useCallback((item: InventoryItem) => {
    setInventory((prev) => [...prev, item])
  }, [])

  const removeFromInventory = useCallback((itemId: string) => {
    setInventory((prev) => prev.filter((item) => item.id !== itemId))
  }, [])

  const generateSessionPuzzles = useCallback(async (requestedDifficulty?: PuzzleDifficulty) => {
    const targetDifficulty = requestedDifficulty ?? difficulty
    const seed = Date.now()
    setIsGeneratingPuzzles(true)
    setPuzzleGenerationError(null)
    setSessionSeed(seed)

    const readRecentTypes = () => {
      if (typeof window === 'undefined') return [] as DynamicPuzzleType[]
      try {
        const raw = localStorage.getItem(RECENT_TYPES_KEY)
        return raw ? (JSON.parse(raw) as DynamicPuzzleType[]) : []
      } catch {
        return []
      }
    }

    const readRecentHashes = () => {
      if (typeof window === 'undefined') return [] as string[]
      try {
        const raw = localStorage.getItem(RECENT_HASHES_KEY)
        return raw ? (JSON.parse(raw) as string[]) : []
      } catch {
        return []
      }
    }

    const saveRecentSessionData = (generatedPuzzles: DynamicPuzzle[]) => {
      if (typeof window === 'undefined') return
      const recentTypes = readRecentTypes()
      const combinedTypes = [...generatedPuzzles.map((p) => p.type), ...recentTypes].slice(0, 12)
      localStorage.setItem(RECENT_TYPES_KEY, JSON.stringify(combinedTypes))

      const recentHashes = readRecentHashes()
      const nextHash = hashPuzzleSet(generatedPuzzles)
      const combinedHashes = [nextHash, ...recentHashes.filter((hash) => hash !== nextHash)].slice(0, 10)
      localStorage.setItem(RECENT_HASHES_KEY, JSON.stringify(combinedHashes))
    }

    try {
      const avoidTypes = readRecentTypes()
      const recentPuzzleHashes = readRecentHashes()

      const response = await fetch('/api/puzzles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ difficulty: targetDifficulty, seed, avoidTypes, recentPuzzleHashes }),
      })

      if (!response.ok) {
        throw new Error('Failed to generate puzzles')
      }

      const data = (await response.json()) as { puzzles?: DynamicPuzzle[]; story?: SessionNarrative }
      if (!Array.isArray(data.puzzles) || data.puzzles.length < 3) {
        throw new Error('Invalid puzzle response')
      }

      const uniqueByType = data.puzzles.reduce<DynamicPuzzle[]>((acc, puzzle) => {
        if (!acc.some((entry) => entry.type === puzzle.type)) {
          acc.push(puzzle)
        }
        return acc
      }, [])
      if (uniqueByType.length < 3) {
        throw new Error('Duplicate puzzle types received')
      }

      setPuzzles(toPuzzleState(uniqueByType.slice(0, 3)))
      setSessionStory(data.story ?? getDefaultStory(seed))
      saveRecentSessionData(uniqueByType.slice(0, 3))
      setDifficulty(targetDifficulty)
      return true
    } catch {
      const recentTypes = readRecentTypes()
      const fallback = getFallbackPuzzles(targetDifficulty, recentTypes)
      setPuzzles(toPuzzleState(fallback))
      setSessionStory(getDefaultStory(seed))
      saveRecentSessionData(fallback)
      setDifficulty(targetDifficulty)
      setPuzzleGenerationError('ARIA is using fallback security protocols.')
      return false
    } finally {
      setIsGeneratingPuzzles(false)
    }
  }, [difficulty])

  const solvePuzzle = useCallback((puzzleId: string) => {
    setPuzzles((prev) =>
      prev.map((puzzle) =>
        puzzle.id === puzzleId ? { ...puzzle, solved: true } : puzzle
      )
    )
    
    // Check if all puzzles are solved
    const updatedPuzzles = puzzles.map((puzzle) =>
      puzzle.id === puzzleId ? { ...puzzle, solved: true } : puzzle
    )
    
    if (updatedPuzzles.every((p) => p.solved)) {
      setIsTimerRunning(false)
      setCurrentScreen('success')
    }
  }, [puzzles])

  const addMessage = useCallback((role: 'user' | 'ai', content: string) => {
    setMessages((prev) => [...prev, { role, content }])
  }, [])

  const playSound = useCallback((sound: GameSound) => {
    if (typeof window === 'undefined' || soundVolume <= 0) return

    try {
      const audioContext = new (window.AudioContext ||
        (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext)()
      const gainNode = audioContext.createGain()
      gainNode.connect(audioContext.destination)
      gainNode.gain.value = soundVolume * 0.08

      const pulse = (frequency: number, start: number, duration: number, type: OscillatorType = 'sine') => {
        const oscillator = audioContext.createOscillator()
        oscillator.type = type
        oscillator.frequency.setValueAtTime(frequency, start)
        oscillator.connect(gainNode)
        oscillator.start(start)
        oscillator.stop(start + duration)
      }

      const now = audioContext.currentTime

      switch (sound) {
        case 'hover':
          pulse(540, now, 0.05, 'triangle')
          break
        case 'click':
          pulse(440, now, 0.07, 'square')
          break
        case 'typing':
          pulse(680, now, 0.04, 'square')
          break
        case 'puzzleSolved':
          pulse(520, now, 0.1, 'triangle')
          pulse(780, now + 0.1, 0.1, 'triangle')
          break
        case 'wrongAnswer':
          pulse(180, now, 0.12, 'sawtooth')
          break
        case 'timerWarning':
          pulse(880, now, 0.1, 'square')
          break
        case 'alarm':
          pulse(900, now, 0.08, 'square')
          pulse(700, now + 0.09, 0.08, 'square')
          break
        case 'objectPickup':
          pulse(620, now, 0.08, 'triangle')
          break
        case 'hologram':
          pulse(460, now, 0.1, 'sine')
          break
        case 'terminalStartup':
          pulse(300, now, 0.08, 'square')
          pulse(420, now + 0.08, 0.08, 'square')
          pulse(550, now + 0.16, 0.1, 'square')
          break
        case 'aiMessage':
          pulse(500, now, 0.07, 'triangle')
          pulse(650, now + 0.08, 0.08, 'triangle')
          break
      }

      setTimeout(() => {
        void audioContext.close()
      }, 500)
    } catch {
      // Non-fatal audio fallback.
    }
  }, [soundVolume])

  const resetGame = useCallback(() => {
    setCurrentScreen('landing')
    setTimeRemaining(INITIAL_TIME)
    setIsTimerRunning(false)
    setInventory([])
    setPuzzles(toPuzzleState(getFallbackPuzzles(difficulty)))
    setSessionSeed(Date.now())
    setSessionStory(getDefaultStory())
    setIsGeneratingPuzzles(false)
    setPuzzleGenerationError(null)
    setMessages([])
    setGlitchIntensity(0)
  }, [difficulty])

  return (
    <GameContext.Provider
      value={{
        currentScreen,
        setScreen,
        timeRemaining,
        setTimeRemaining,
        isTimerRunning,
        startTimer,
        pauseTimer,
        resetTimer,
        inventory,
        addToInventory,
        removeFromInventory,
        puzzles,
        isGeneratingPuzzles,
        puzzleGenerationError,
        difficulty,
        setDifficulty,
        generateSessionPuzzles,
        sessionStory,
        sessionSeed,
        solvePuzzle,
        messages,
        addMessage,
        glitchIntensity,
        setGlitchIntensity,
        soundVolume,
        setSoundVolume,
        playSound,
        resetGame,
      }}
    >
      {children}
    </GameContext.Provider>
  )
}

export function useGame() {
  const context = useContext(GameContext)
  if (context === undefined) {
    throw new Error('useGame must be used within a GameProvider')
  }
  return context
}
