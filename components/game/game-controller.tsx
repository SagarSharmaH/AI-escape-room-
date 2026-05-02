"use client"

import { AnimatePresence, motion } from 'framer-motion'
import { useGame } from '@/lib/game-context'
import { LandingScreen } from './landing-screen'
import { GameRoomScreen } from './game-room-screen'
import { AIChatScreen } from './ai-chat-screen'
import { TerminalScreen } from './terminal-screen'
import { GameOverScreen } from './game-over-screen'
import { SuccessScreen } from './success-screen'

export function GameController() {
  const { currentScreen } = useGame()

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={currentScreen}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
        className="min-h-screen"
      >
        {currentScreen === 'landing' && <LandingScreen />}
        {currentScreen === 'game' && <GameRoomScreen />}
        {currentScreen === 'chat' && <AIChatScreen />}
        {currentScreen === 'terminal' && <TerminalScreen />}
        {currentScreen === 'gameover' && <GameOverScreen />}
        {currentScreen === 'success' && <SuccessScreen />}
      </motion.div>
    </AnimatePresence>
  )
}
