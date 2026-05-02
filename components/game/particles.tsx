"use client"

import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'

type ParticleConfig = {
  count?: number
  color?: string
  minSize?: number
  maxSize?: number
  speed?: number
}

export function FloatingParticles({
  count = 50,
  color = 'oklch(0.8 0.18 195)',
  minSize = 1,
  maxSize = 3,
  speed = 1,
}: ParticleConfig) {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) return null

  const particles = [...Array(count)].map((_, i) => ({
    id: i,
    x: (i * 13) % 100,
    y: (i * 17) % 100,
    size: minSize + ((i % 3) * (maxSize - minSize)) / 2,
    duration: (10 + (i % 10)) / speed,
    delay: (i % 5) * 0.5,
  }))

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {particles.map((particle) => (
        <motion.div
          key={particle.id}
          className="absolute rounded-full"
          style={{
            left: `${particle.x}%`,
            width: particle.size,
            height: particle.size,
            background: color,
            boxShadow: `0 0 ${particle.size * 2}px ${color}`,
          }}
          initial={{ y: '100vh', opacity: 0 }}
          animate={{
            y: '-10vh',
            opacity: [0, 0.8, 0.8, 0],
          }}
          transition={{
            duration: particle.duration,
            repeat: Infinity,
            delay: particle.delay,
            ease: 'linear',
          }}
        />
      ))}
    </div>
  )
}

export function MatrixRain({ columns = 20 }: { columns?: number }) {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) return null

  const charSets = 'アイウエオカキクケコサシスセソタチツテト0123456789'

  const chars = [...Array(columns)].map((_, i) => ({
    id: i,
    x: (i / columns) * 100,
    chars: [...Array(15)].map((__, j) =>
      charSets[(i + j) % charSets.length]
    ),
    speed: 5 + (i % 10),
    delay: (i % 5) * 0.5,
  }))

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-20">
      {chars.map((column) => (
        <motion.div
          key={column.id}
          className="absolute font-mono text-xs text-primary flex flex-col"
          style={{ left: `${column.x}%` }}
          initial={{ y: '-100%' }}
          animate={{ y: '100vh' }}
          transition={{
            duration: column.speed,
            repeat: Infinity,
            delay: column.delay,
            ease: 'linear',
          }}
        >
          {column.chars.map((char, i) => (
            <span
              key={i}
              style={{
                opacity: 1 - i * 0.06,
                textShadow: i === 0 ? '0 0 10px currentColor' : 'none',
              }}
            >
              {char}
            </span>
          ))}
        </motion.div>
      ))}
    </div>
  )
}

export function GridLines() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-10">
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            'linear-gradient(to bottom, oklch(0.8 0.18 195 / 0.3) 1px, transparent 1px)',
          backgroundSize: '100% 40px',
        }}
      />

      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            'linear-gradient(to right, oklch(0.8 0.18 195 / 0.3) 1px, transparent 1px)',
          backgroundSize: '40px 100%',
        }}
      />

      <div
        className="absolute bottom-0 left-0 right-0 h-1/2"
        style={{
          background:
            'linear-gradient(to top, oklch(0.8 0.18 195 / 0.1), transparent)',
          maskImage: 'linear-gradient(to top, black, transparent)',
        }}
      />
    </div>
  )
}

export function GlitchOverlay({ intensity = 0 }: { intensity?: number }) {
  if (intensity === 0) return null

  return (
    <motion.div
      className="absolute inset-0 pointer-events-none z-50 overflow-hidden"
      animate={{
        opacity: [0, intensity * 0.3, 0],
      }}
      transition={{
        duration: 0.1,
        repeat: Infinity,
        repeatDelay: Math.max(0.5, 2 - intensity * 2),
      }}
    >
      <div
        className="absolute inset-0"
        style={{
          background: `linear-gradient(
            180deg,
            oklch(0.6 0.28 25 / ${intensity * 0.2}) 0%,
            transparent 20%,
            oklch(0.8 0.18 195 / ${intensity * 0.2}) 40%,
            transparent 60%,
            oklch(0.7 0.25 330 / ${intensity * 0.2}) 80%,
            transparent 100%
          )`,
        }}
      />

      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `repeating-linear-gradient(
            0deg,
            transparent,
            transparent 2px,
            oklch(0 0 0 / ${intensity * 0.1}) 2px,
            oklch(0 0 0 / ${intensity * 0.1}) 4px
          )`,
        }}
      />
    </motion.div>
  )
}