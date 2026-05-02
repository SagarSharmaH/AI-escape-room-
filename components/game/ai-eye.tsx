"use client"

import { motion, useAnimationControls } from 'framer-motion'
import { useEffect, useState } from 'react'

export function AIEye({ size = 300, isAwakening = false }: { size?: number; isAwakening?: boolean }) {
  const controls = useAnimationControls()
  const [pupilPosition, setPupilPosition] = useState({ x: 0, y: 0 })
  const roundCoordinate = (value: number) => Number(value.toFixed(6))
  const irisRays = Array.from({ length: 12 }, (_, i) => {
    const angle = (i * 30 * Math.PI) / 180
    return {
      id: i,
      x2: roundCoordinate(50 + 45 * Math.cos(angle)),
      y2: roundCoordinate(50 + 45 * Math.sin(angle)),
    }
  })
  const orbitingParticlePositions = Array.from({ length: 8 }, (_, i) => {
    const angle = (i * 45 * Math.PI) / 180
    return {
      id: i,
      left: roundCoordinate(50 + 40 * Math.cos(angle)),
      top: roundCoordinate(50 + 40 * Math.sin(angle)),
    }
  })

  // Track mouse for pupil movement
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const centerX = window.innerWidth / 2
      const centerY = window.innerHeight / 2
      const deltaX = (e.clientX - centerX) / centerX
      const deltaY = (e.clientY - centerY) / centerY
      setPupilPosition({ x: deltaX * 15, y: deltaY * 15 })
    }

    window.addEventListener('mousemove', handleMouseMove)
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [])

  // Blink animation
  useEffect(() => {
    const blink = async () => {
      await controls.start({
        scaleY: 0.1,
        transition: { duration: 0.1 },
      })
      await controls.start({
        scaleY: 1,
        transition: { duration: 0.1 },
      })
    }

    const interval = setInterval(() => {
      if (Math.random() > 0.7) {
        blink()
      }
    }, 3000)

    return () => clearInterval(interval)
  }, [controls])

  return (
    <div className="relative" style={{ width: size, height: size }}>
      {/* Outer glow rings */}
      <motion.div
        className="absolute inset-0 rounded-full"
        style={{
          background: 'radial-gradient(circle, transparent 30%, oklch(0.8 0.18 195 / 0.1) 50%, transparent 70%)',
        }}
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.5, 0.8, 0.5],
        }}
        transition={{
          duration: 3,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />

      {/* Holographic rings */}
      {[...Array(3)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute inset-0 rounded-full border border-primary/30"
          style={{
            margin: `${i * 20}px`,
          }}
          animate={{
            rotate: 360,
            scale: [1, 1.05, 1],
          }}
          transition={{
            rotate: {
              duration: 20 + i * 5,
              repeat: Infinity,
              ease: 'linear',
            },
            scale: {
              duration: 2 + i,
              repeat: Infinity,
              ease: 'easeInOut',
            },
          }}
        />
      ))}

      {/* Eye container */}
      <motion.div
        animate={controls}
        className="absolute inset-0 flex items-center justify-center"
        style={{ originY: 0.5 }}
      >
        {/* Eye outer */}
        <div
          className="relative rounded-full overflow-hidden"
          style={{
            width: size * 0.6,
            height: size * 0.6,
            background: 'linear-gradient(180deg, oklch(0.12 0.02 280) 0%, oklch(0.08 0.02 280) 100%)',
            boxShadow: `
              inset 0 0 60px oklch(0.8 0.18 195 / 0.3),
              0 0 60px oklch(0.8 0.18 195 / 0.5),
              0 0 120px oklch(0.8 0.18 195 / 0.3)
            `,
          }}
        >
          {/* Iris */}
          <motion.div
            className="absolute inset-4 rounded-full"
            style={{
              background: `
                radial-gradient(circle at 30% 30%, oklch(0.9 0.18 195) 0%, oklch(0.7 0.2 195) 30%, oklch(0.4 0.15 195) 70%, oklch(0.2 0.1 195) 100%)
              `,
              x: pupilPosition.x,
              y: pupilPosition.y,
            }}
            animate={{
              scale: isAwakening ? [1, 1.2, 1] : 1,
            }}
            transition={{
              duration: 0.5,
              ease: 'easeOut',
            }}
          >
            {/* Iris patterns */}
            <svg className="absolute inset-0 w-full h-full opacity-40" viewBox="0 0 100 100">
              {irisRays.map((ray) => (
                <line
                  key={ray.id}
                  x1="50"
                  y1="50"
                  x2={ray.x2}
                  y2={ray.y2}
                  stroke="oklch(0.1 0.05 195)"
                  strokeWidth="0.5"
                />
              ))}
            </svg>

            {/* Pupil */}
            <motion.div
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
              style={{
                width: '40%',
                height: '40%',
                background: 'radial-gradient(circle, oklch(0.05 0.02 280) 0%, oklch(0 0 0) 100%)',
                boxShadow: 'inset 0 0 20px oklch(0 0 0)',
              }}
              animate={{
                scale: isAwakening ? [1, 0.6, 1] : [1, 0.9, 1],
              }}
              transition={{
                duration: isAwakening ? 0.3 : 4,
                repeat: isAwakening ? 0 : Infinity,
                ease: 'easeInOut',
              }}
            >
              {/* Pupil reflection */}
              <div
                className="absolute top-2 left-2 w-3 h-3 rounded-full"
                style={{
                  background: 'radial-gradient(circle, oklch(1 0 0 / 0.8) 0%, transparent 70%)',
                }}
              />
            </motion.div>
          </motion.div>

          {/* Light reflection */}
          <div
            className="absolute top-4 right-6 w-8 h-8 rounded-full blur-sm"
            style={{
              background: 'radial-gradient(circle, oklch(1 0 0 / 0.4) 0%, transparent 70%)',
            }}
          />
        </div>
      </motion.div>

      {/* Scanning line */}
      <motion.div
        className="absolute left-1/2 -translate-x-1/2 w-[60%] h-0.5 bg-gradient-to-r from-transparent via-primary to-transparent"
        animate={{
          top: ['30%', '70%', '30%'],
          opacity: [0.3, 0.7, 0.3],
        }}
        transition={{
          duration: 3,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />

      {/* Data particles */}
      {orbitingParticlePositions.map((particle, i) => (
        <motion.div
          key={particle.id}
          className="absolute w-1 h-1 rounded-full bg-primary"
          style={{
            left: `${particle.left}%`,
            top: `${particle.top}%`,
          }}
          animate={{
            opacity: [0, 1, 0],
            scale: [0, 1, 0],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            delay: i * 0.2,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  )
}
