"use client"

import { motion, AnimatePresence } from 'framer-motion'
import { useEffect, useMemo, useState } from 'react'
import { MessageSquare, Minimize2, Settings2, Volume2 } from 'lucide-react'
import { useGame } from '@/lib/game-context'

export function AriaAssistantPanel() {
  const { puzzles, timeRemaining, setScreen, soundVolume, setSoundVolume, playSound, sessionStory } = useGame()
  const [isOpen, setIsOpen] = useState(true)
  const [showSettings, setShowSettings] = useState(false)
  const [isTyping, setIsTyping] = useState(false)

  const pendingCount = puzzles.filter((puzzle) => !puzzle.solved).length
  const statusMessage = useMemo(() => {
    if (timeRemaining <= 30) return 'Lockdown is near. Focus and move.'
    if (pendingCount === 0) return 'All protocols cleared. You can escape.'
    if (pendingCount === 1) return 'One final protocol remains.'
    return `I detect ${pendingCount} active security protocols.`
  }, [pendingCount, timeRemaining])
  const [announcement, setAnnouncement] = useState('STANDBY')

  useEffect(() => {
    setIsTyping(true)
    const timeout = setTimeout(() => {
      setIsTyping(false)
      playSound('aiMessage')
    }, 900)
    return () => clearTimeout(timeout)
  }, [statusMessage, playSound])

  useEffect(() => {
    const lines = [
      `Facility: ${sessionStory.facilityName}`,
      `Threat: ${sessionStory.aiVillain}`,
      `Corruption: ${sessionStory.systemCorruptionEvent}`,
      `Emergency: ${sessionStory.emergencyStatus}`,
    ]
    let index = 0
    setAnnouncement(lines[0] ?? 'STANDBY')
    const interval = setInterval(() => {
      index = (index + 1) % lines.length
      setAnnouncement(lines[index] ?? 'STANDBY')
    }, 4200)
    return () => clearInterval(interval)
  }, [sessionStory])

  return (
    <motion.div
      className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-[46]"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <AnimatePresence mode="wait">
        {isOpen ? (
          <motion.div
            key="open"
            className="relative w-[280px] sm:w-[320px] rounded-2xl border border-primary/60 bg-card/60 p-3"
            style={{
              backdropFilter: 'blur(16px)',
              boxShadow: '0 0 36px oklch(0.8 0.18 195 / 0.4), inset 0 0 24px oklch(0.8 0.18 195 / 0.12)',
            }}
            initial={{ opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 14 }}
          >
            <motion.div
              className="absolute inset-0 rounded-2xl pointer-events-none"
              animate={{
                boxShadow: [
                  'inset 0 0 10px oklch(0.8 0.18 195 / 0.15)',
                  'inset 0 0 20px oklch(0.8 0.18 195 / 0.3)',
                  'inset 0 0 10px oklch(0.8 0.18 195 / 0.15)',
                ],
              }}
              transition={{ duration: 2, repeat: Infinity }}
            />
            <motion.div
              className="absolute inset-0 pointer-events-none bg-gradient-to-b from-transparent via-primary/10 to-transparent rounded-2xl"
              animate={{ y: ['-100%', '100%'] }}
              transition={{ duration: 3.2, repeat: Infinity, ease: 'linear' }}
            />

            <div className="relative z-10 flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <motion.div
                  className="w-8 h-8 rounded-full border border-primary/70 bg-primary/20"
                  animate={{ scale: [1, 1.08, 1], boxShadow: ['0 0 6px oklch(0.8 0.18 195 / 0.4)', '0 0 16px oklch(0.8 0.18 195 / 0.75)', '0 0 6px oklch(0.8 0.18 195 / 0.4)'] }}
                  transition={{ duration: 1.6, repeat: Infinity }}
                />
                <div>
                  <p className="font-mono text-xs text-primary tracking-widest">ARIA HOLOGRAM</p>
                  <p className="font-mono text-[10px] text-muted-foreground">{sessionStory.facilityName}</p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  className="w-7 h-7 rounded-md glass flex items-center justify-center"
                  onClick={() => {
                    playSound('hologram')
                    setShowSettings((prev) => !prev)
                  }}
                >
                  <Settings2 className="w-3.5 h-3.5 text-primary" />
                </button>
                <button
                  className="w-7 h-7 rounded-md glass flex items-center justify-center"
                  onClick={() => {
                    playSound('click')
                    setIsOpen(false)
                  }}
                >
                  <Minimize2 className="w-3.5 h-3.5 text-primary" />
                </button>
              </div>
            </div>

            <div className="relative z-10 rounded-xl border border-primary/30 bg-background/35 p-3">
              <p className="font-mono text-[10px] text-accent mb-1 truncate">{announcement}</p>
              <p className="font-mono text-[11px] text-muted-foreground mb-2">Transmission</p>
              {isTyping ? (
                <div className="flex gap-1.5">
                  {[0, 1, 2].map((index) => (
                    <motion.span
                      key={index}
                      className="w-1.5 h-1.5 rounded-full bg-primary"
                      animate={{ opacity: [0.25, 1, 0.25], y: [0, -3, 0] }}
                      transition={{ duration: 0.8, repeat: Infinity, delay: index * 0.14 }}
                    />
                  ))}
                </div>
              ) : (
                <p className="font-mono text-xs text-foreground leading-relaxed">{statusMessage}</p>
              )}
            </div>

            <AnimatePresence>
              {showSettings && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  className="relative z-10 mt-2 rounded-xl border border-primary/30 bg-background/35 px-3 py-2"
                >
                  <div className="flex items-center gap-2">
                    <Volume2 className="w-3.5 h-3.5 text-primary" />
                    <span className="font-mono text-[11px] text-muted-foreground">SFX</span>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={soundVolume}
                      onChange={(event) => setSoundVolume(Number(event.target.value))}
                      className="flex-1 accent-cyan-400"
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <button
              className="relative z-10 mt-2 w-full rounded-lg border border-primary/50 bg-primary/10 px-3 py-2 font-mono text-xs text-primary hover:bg-primary/20 transition-colors flex items-center justify-center gap-2"
              onClick={() => {
                playSound('hologram')
                setScreen('chat')
              }}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              OPEN ARIA CHANNEL
            </button>
          </motion.div>
        ) : (
          <motion.button
            key="closed"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            onClick={() => {
              playSound('hologram')
              setIsOpen(true)
            }}
            className="rounded-full border border-primary/60 bg-card/70 px-4 py-2 font-mono text-xs text-primary"
            style={{
              backdropFilter: 'blur(14px)',
              boxShadow: '0 0 22px oklch(0.8 0.18 195 / 0.42)',
            }}
          >
            ARIA
          </motion.button>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
