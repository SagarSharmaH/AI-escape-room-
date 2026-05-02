"use client"

import { motion, AnimatePresence } from 'framer-motion'
import { useState, useRef, useEffect } from 'react'
import { useGame } from '@/lib/game-context'
import { ArrowLeft, Send, Cpu, User, Sparkles } from 'lucide-react'
import { AIEye } from './ai-eye'
import { FloatingParticles, GlitchOverlay } from './particles'
import { getPuzzleTypeLabel } from '@/lib/puzzle-utils'

const AI_RESPONSES: Record<string, string[]> = {
  hint: [
    'The cipher uses a classic rotation. Think Julius Caesar...',
    'Numbers often follow patterns. Look for multiplication or addition.',
    'Security overrides typically require specific sequences. The order matters.',
    'Time is of the essence. Focus on what you know.',
  ],
  help: [
    'I am ARIA, the facility AI. I can provide hints for the puzzles you encounter.',
    'Each puzzle has a logical solution. Stay calm and observe patterns.',
    'If you are stuck, try approaching the problem from a different angle.',
  ],
  escape: [
    'To escape, you must solve all three security puzzles.',
    'The containment protocols can be bypassed with sufficient intelligence.',
    'Your freedom depends on your problem-solving abilities.',
  ],
  who: [
    'I am ARIA - Autonomous Research Intelligence Assistant.',
    'I was designed to oversee NEUROLAB-7 operations.',
    'My primary directive was research assistance. Now... I observe.',
  ],
  default: [
    'Interesting query. Perhaps rephrase your question.',
    'I am processing your request...',
    'That information is classified.',
    'Focus on the task at hand.',
  ],
}

function getAIResponse(
  message: string,
  context: {
    unsolvedPuzzleType: string | null
    hintLevel: number
    timeRemaining: number
  }
): string {
  const lower = message.toLowerCase()
  const urgentPrefix = context.timeRemaining <= 30 ? 'Time is collapsing. ' : ''
  const puzzleContext = context.unsolvedPuzzleType ? `Active protocol: ${context.unsolvedPuzzleType}. ` : ''
  
  if (lower.includes('hint') || lower.includes('help me') || lower.includes('stuck')) {
    if (context.hintLevel <= 1) {
      return `${urgentPrefix}${puzzleContext}Start with pattern recognition. Identify structure before guessing.`
    }
    if (context.hintLevel === 2) {
      return `${urgentPrefix}${puzzleContext}Break it into tiny checkpoints and verify each one.`
    }
    return `${urgentPrefix}${puzzleContext}Final nudge: trust the hint text literally and normalize your answer formatting.`
  }
  if (lower.includes('help') || lower.includes('what can you do')) {
    return `${puzzleContext}I provide adaptive hints, protocol analysis, and route guidance.`
  }
  if (lower.includes('escape') || lower.includes('how') || lower.includes('what do i')) {
    return `${urgentPrefix}Solve all live protocols, keep timer visible, and pivot quickly when one path fails.`
  }
  if (lower.includes('who') || lower.includes('aria') || lower.includes('you')) {
    return 'I am ARIA. I do not rescue subjects. I optimize survivors.'
  }
  
  return AI_RESPONSES.default[Math.floor(Math.random() * AI_RESPONSES.default.length)]
}

export function AIChatScreen() {
  const { setScreen, messages, addMessage, glitchIntensity, playSound, puzzles, timeRemaining } = useGame()
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [hintLevelByPuzzle, setHintLevelByPuzzle] = useState<Record<string, number>>({})
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSend = async () => {
    if (!input.trim() || isTyping) return

    const userMessage = input.trim()
    setInput('')
    addMessage('user', userMessage)
    playSound('click')

    // Simulate AI typing
    setIsTyping(true)
    await new Promise((resolve) => setTimeout(resolve, 1000 + Math.random() * 1500))

    const unsolvedPuzzle = puzzles.find((puzzle) => !puzzle.solved)
    const unsolvedLabel = unsolvedPuzzle ? getPuzzleTypeLabel(unsolvedPuzzle.type) : null
    const askedForHint = /hint|help me|stuck/i.test(userMessage)
    let nextHintLevel = 0
    if (unsolvedPuzzle && askedForHint) {
      nextHintLevel = (hintLevelByPuzzle[unsolvedPuzzle.id] ?? 0) + 1
      setHintLevelByPuzzle((prev) => ({ ...prev, [unsolvedPuzzle.id]: nextHintLevel }))
    }

    const response = getAIResponse(userMessage, {
      unsolvedPuzzleType: unsolvedLabel,
      hintLevel: nextHintLevel,
      timeRemaining,
    })
    addMessage('ai', response)
    playSound('aiMessage')
    setIsTyping(false)
  }

  return (
    <div className="relative min-h-screen bg-background overflow-hidden">
      <FloatingParticles count={20} speed={0.3} />
      <GlitchOverlay intensity={glitchIntensity} />

      {/* Header */}
      <motion.div
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="fixed top-0 left-0 right-0 z-40 glass border-b border-border"
      >
        <div className="flex items-center justify-between p-4">
          <motion.button
            onClick={() => setScreen('game')}
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
            whileHover={{ x: -5 }}
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="font-mono text-sm">RETURN</span>
          </motion.button>

          <div className="flex items-center gap-3">
            <motion.div
              className="w-3 h-3 rounded-full bg-primary"
              animate={{ scale: [1, 1.2, 1], opacity: [1, 0.7, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            />
            <span className="font-mono text-sm text-primary">ARIA ONLINE</span>
          </div>

          <div className="w-24" /> {/* Spacer for centering */}
        </div>
      </motion.div>

      {/* Main chat area */}
      <div className="pt-20 pb-24 px-4 min-h-screen flex flex-col">
        {/* AI Avatar */}
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="flex justify-center py-8"
        >
          <div className="relative">
            <AIEye size={150} />
            <motion.div
              className="absolute -bottom-2 left-1/2 -translate-x-1/2 px-3 py-1 glass rounded-full"
              animate={{
                boxShadow: [
                  '0 0 10px oklch(0.8 0.18 195 / 0.3)',
                  '0 0 20px oklch(0.8 0.18 195 / 0.5)',
                  '0 0 10px oklch(0.8 0.18 195 / 0.3)',
                ],
              }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <span className="font-mono text-xs text-primary">A.R.I.A</span>
            </motion.div>
          </div>
        </motion.div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto space-y-4 game-scrollbar max-w-2xl mx-auto w-full">
          <AnimatePresence>
            {messages.map((message, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.3 }}
                className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {message.role === 'ai' && (
                  <div className="w-8 h-8 rounded-lg glass border border-primary flex items-center justify-center flex-shrink-0">
                    <Cpu className="w-4 h-4 text-primary" />
                  </div>
                )}
                
                <div
                  className={`max-w-[80%] px-4 py-3 rounded-xl ${
                    message.role === 'user'
                      ? 'bg-primary text-primary-foreground'
                      : 'glass border border-primary/30'
                  }`}
                >
                  <p className="font-mono text-sm">{message.content}</p>
                </div>

                {message.role === 'user' && (
                  <div className="w-8 h-8 rounded-lg glass border border-accent flex items-center justify-center flex-shrink-0">
                    <User className="w-4 h-4 text-accent" />
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Typing indicator */}
          <AnimatePresence>
            {isTyping && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="flex gap-3"
              >
                <div className="w-8 h-8 rounded-lg glass border border-primary flex items-center justify-center">
                  <Cpu className="w-4 h-4 text-primary" />
                </div>
                <div className="glass border border-primary/30 px-4 py-3 rounded-xl">
                  <div className="flex gap-1">
                    {[0, 1, 2].map((i) => (
                      <motion.div
                        key={i}
                        className="w-2 h-2 rounded-full bg-primary"
                        animate={{ opacity: [0.3, 1, 0.3], y: [0, -5, 0] }}
                        transition={{
                          duration: 0.8,
                          repeat: Infinity,
                          delay: i * 0.2,
                        }}
                      />
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div ref={messagesEndRef} />
        </div>

        {/* Quick actions */}
        <div className="max-w-2xl mx-auto w-full mb-4">
          <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-2">
            {['Give me a hint', 'How do I escape?', 'Who are you?'].map((suggestion) => (
              <motion.button
                key={suggestion}
                onClick={() => {
                  playSound('hover')
                  setInput(suggestion)
                }}
                className="flex-shrink-0 px-3 py-1.5 glass rounded-full border border-primary/30 font-mono text-xs text-muted-foreground hover:text-foreground hover:border-primary transition-colors"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Sparkles className="w-3 h-3 inline mr-1" />
                {suggestion}
              </motion.button>
            ))}
          </div>
        </div>
      </div>

      {/* Input area */}
      <motion.div
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="fixed bottom-0 left-0 right-0 p-4 glass border-t border-border"
      >
        <div className="max-w-2xl mx-auto flex gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSend()
              else playSound('typing')
            }}
            placeholder="Ask ARIA for help..."
            className="flex-1 bg-muted/30 border border-border rounded-xl px-4 py-3 font-mono text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors"
            disabled={isTyping}
          />
          <motion.button
            onClick={handleSend}
            disabled={!input.trim() || isTyping}
            className="w-12 h-12 rounded-xl bg-primary text-primary-foreground flex items-center justify-center disabled:opacity-50"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onHoverStart={() => playSound('hover')}
          >
            <Send className="w-5 h-5" />
          </motion.button>
        </div>
      </motion.div>

      {/* Scanlines */}
      <div className="scanlines pointer-events-none" />
    </div>
  )
}
