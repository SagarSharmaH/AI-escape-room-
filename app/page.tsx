import { GameProvider } from '@/lib/game-context'
import { GameController } from '@/components/game/game-controller'

export default function Home() {
  return (
    <GameProvider>
      <main className="min-h-screen bg-background">
        <GameController />
      </main>
    </GameProvider>
  )
}
