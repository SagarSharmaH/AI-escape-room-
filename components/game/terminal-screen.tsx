"use client"

import { motion, AnimatePresence } from 'framer-motion'
import { useState, useRef, useEffect } from 'react'
import { useGame } from '@/lib/game-context'
import { ArrowLeft, Terminal, ChevronRight } from 'lucide-react'
import { MatrixRain, GlitchOverlay } from './particles'

type TerminalLine = {
  type: 'input' | 'output' | 'error' | 'success' | 'system'
  content: string
}

const COMMANDS: Record<string, (args: string[], context: { puzzles: { id: string; solved: boolean }[], addToInventory: (item: { id: string; name: string; icon: string; description: string }) => void }) => string> = {
  help: () => `
Available commands:
  help          - Show this help message
  status        - Check puzzle status
  scan          - Scan for items
  decrypt [key] - Attempt decryption
  access [code] - Enter access code
  clear         - Clear terminal
  exit          - Return to facility`,
  
  status: (_, { puzzles }) => {
    const status = puzzles.map(p => `  ${p.id.toUpperCase()}: ${p.solved ? '[SOLVED]' : '[LOCKED]'}`).join('\n')
    return `SECURITY STATUS:\n${status}\n\nProgress: ${puzzles.filter(p => p.solved).length}/3 systems bypassed`
  },
  
  scan: (_, { addToInventory }) => {
    const random = Math.random()
    if (random > 0.7) {
      addToInventory({
        id: `keycard-${Date.now()}`,
        name: 'Access Keycard',
        icon: 'key',
        description: 'A worn keycard with faded markings',
      })
      return 'SCAN COMPLETE: Item detected and added to inventory\n  - Access Keycard [ACQUIRED]'
    }
    return 'SCAN COMPLETE: No items detected in proximity'
  },
  
  decrypt: (args) => {
    if (!args.length) return 'ERROR: Missing decryption key. Usage: decrypt [key]'
    if (args[0].toUpperCase() === 'ESCAPE') {
      return 'DECRYPTION SUCCESSFUL: Message decoded\n  Original: HVFZSH\n  Decoded: ESCAPE'
    }
    return `DECRYPTION FAILED: Invalid key "${args[0]}"`
  },
  
  access: (args) => {
    if (!args.length) return 'ERROR: Missing access code. Usage: access [code]'
    if (args[0] === '7734') {
      return 'ACCESS GRANTED: Secondary systems unlocked'
    }
    return `ACCESS DENIED: Invalid code "${args[0]}"\nWARNING: Intrusion attempt logged`
  },
  
  clear: () => '__CLEAR__',
  
  exit: () => '__EXIT__',
}

export function TerminalScreen() {
  const { setScreen, puzzles, addToInventory, glitchIntensity, playSound } = useGame()
  const [lines, setLines] = useState<TerminalLine[]>([
    { type: 'system', content: 'NEUROLAB-7 TERMINAL v7.4.2' },
    { type: 'system', content: 'Unauthorized access detected. Proceed with caution.' },
    { type: 'system', content: 'Type "help" for available commands.' },
    { type: 'output', content: '' },
  ])
  const [input, setInput] = useState('')
  const [history, setHistory] = useState<string[]>([])
  const [historyIndex, setHistoryIndex] = useState(-1)
  const inputRef = useRef<HTMLInputElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    inputRef.current?.focus()
    playSound('terminalStartup')
  }, [playSound])

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [lines])

  const processCommand = (cmd: string) => {
    const trimmed = cmd.trim().toLowerCase()
    const [command, ...args] = trimmed.split(' ')

    // Add input line
    setLines(prev => [...prev, { type: 'input', content: cmd }])
    setHistory(prev => [...prev, cmd])
    setHistoryIndex(-1)

    if (!command) return

    const handler = COMMANDS[command]
    if (handler) {
      const result = handler(args, { puzzles, addToInventory })
      
      if (result === '__CLEAR__') {
        setLines([
          { type: 'system', content: 'Terminal cleared.' },
          { type: 'output', content: '' },
        ])
        return
      }
      
      if (result === '__EXIT__') {
        setScreen('game')
        return
      }

      setLines(prev => [
        ...prev,
        { type: result.includes('ERROR') || result.includes('DENIED') ? 'error' : result.includes('SUCCESS') || result.includes('GRANTED') ? 'success' : 'output', content: result },
        { type: 'output', content: '' },
      ])
    } else {
      setLines(prev => [
        ...prev,
        { type: 'error', content: `Command not found: ${command}. Type "help" for available commands.` },
        { type: 'output', content: '' },
      ])
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      processCommand(input)
      setInput('')
      playSound('click')
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      if (history.length > 0) {
        const newIndex = historyIndex < history.length - 1 ? historyIndex + 1 : historyIndex
        setHistoryIndex(newIndex)
        setInput(history[history.length - 1 - newIndex] || '')
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      if (historyIndex > 0) {
        const newIndex = historyIndex - 1
        setHistoryIndex(newIndex)
        setInput(history[history.length - 1 - newIndex] || '')
      } else {
        setHistoryIndex(-1)
        setInput('')
      }
    } else {
      playSound('typing')
    }
  }

  return (
    <div className="relative min-h-screen bg-background overflow-hidden">
      <MatrixRain columns={25} />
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
            <Terminal className="w-5 h-5 text-primary" />
            <span className="font-mono text-sm text-primary">SYSTEM TERMINAL</span>
          </div>

          <div className="w-24" />
        </div>
      </motion.div>

      {/* Terminal window */}
      <div className="pt-20 pb-8 px-4 min-h-screen flex items-center justify-center">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="w-full max-w-3xl h-[70vh] rounded-xl overflow-hidden border border-primary/30"
          style={{
            background: 'oklch(0.05 0.01 280 / 0.95)',
            boxShadow: '0 0 50px oklch(0.8 0.18 195 / 0.1), inset 0 0 50px oklch(0 0 0 / 0.5)',
          }}
        >
          {/* Terminal header */}
          <div className="flex items-center gap-2 px-4 py-2 border-b border-border bg-muted/20">
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-destructive/80" />
              <div className="w-3 h-3 rounded-full bg-accent/80" />
              <div className="w-3 h-3 rounded-full bg-primary/80" />
            </div>
            <span className="font-mono text-xs text-muted-foreground ml-2">neurolab-7://terminal</span>
          </div>

          {/* Terminal content */}
          <div
            ref={scrollRef}
            className="h-[calc(100%-2.5rem)] overflow-y-auto p-4 game-scrollbar"
            onClick={() => inputRef.current?.focus()}
          >
            <AnimatePresence>
              {lines.map((line, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="font-mono text-sm mb-1"
                >
                  {line.type === 'input' && (
                    <div className="flex gap-2">
                      <span className="text-primary">root@neurolab-7:~$</span>
                      <span className="text-foreground">{line.content}</span>
                    </div>
                  )}
                  {line.type === 'output' && (
                    <pre className="text-muted-foreground whitespace-pre-wrap">{line.content}</pre>
                  )}
                  {line.type === 'error' && (
                    <pre className="text-destructive whitespace-pre-wrap">{line.content}</pre>
                  )}
                  {line.type === 'success' && (
                    <pre className="text-primary whitespace-pre-wrap">{line.content}</pre>
                  )}
                  {line.type === 'system' && (
                    <div className="flex gap-2 text-accent">
                      <span>[SYSTEM]</span>
                      <span>{line.content}</span>
                    </div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>

            {/* Input line */}
            <div className="flex items-center gap-2">
              <span className="text-primary font-mono text-sm">root@neurolab-7:~$</span>
              <div className="flex-1 relative">
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  className="w-full bg-transparent font-mono text-sm text-foreground focus:outline-none"
                  autoComplete="off"
                  spellCheck={false}
                />
                <motion.span
                  className="absolute top-0 bg-primary w-2 h-5"
                  style={{ left: `${input.length * 0.55}em` }}
                  animate={{ opacity: [1, 0, 1] }}
                  transition={{ duration: 0.8, repeat: Infinity }}
                />
              </div>
            </div>
          </div>

          {/* CRT effect overlay */}
          <div className="absolute inset-0 pointer-events-none scanlines" />
          <motion.div
            className="absolute inset-0 pointer-events-none bg-gradient-to-b from-primary/5 via-transparent to-primary/5"
            animate={{ y: ['-100%', '100%'] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
          />
        </motion.div>
      </div>

      {/* Help hint */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
        className="fixed bottom-4 left-1/2 -translate-x-1/2"
      >
        <div className="glass rounded-lg px-4 py-2 flex items-center gap-2">
          <ChevronRight className="w-4 h-4 text-primary" />
          <span className="font-mono text-xs text-muted-foreground">
            Try commands: help, status, scan, decrypt, access
          </span>
        </div>
      </motion.div>
    </div>
  )
}
