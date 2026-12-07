'use client'
import { useEffect, useRef } from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'

const GLOW_SIZE = 560
const HALF_GLOW = GLOW_SIZE / 2
const SPRING = { stiffness: 100, damping: 20, mass: 0.6 }
const GLOW_BACKGROUND =
  'radial-gradient(circle, rgb(var(--accent-rgb) / 0.14) 0%, rgb(var(--accent-2-bright-rgb) / 0.07) 38%, transparent 68%)'

/** Two-tone glow that follows the pointer inside its parent. Parent must be `relative overflow-hidden`. */
export default function CursorGlow() {
  const glowRef = useRef<HTMLDivElement>(null)
  const x = useMotionValue(-GLOW_SIZE)
  const y = useMotionValue(-GLOW_SIZE)
  const springX = useSpring(x, SPRING)
  const springY = useSpring(y, SPRING)

  useEffect(() => {
    const container = glowRef.current?.parentElement
    if (!container) return

    const handleMove = (event: PointerEvent) => {
      const rect = container.getBoundingClientRect()
      x.set(event.clientX - rect.left - HALF_GLOW)
      y.set(event.clientY - rect.top - HALF_GLOW)
    }

    container.addEventListener('pointermove', handleMove)
    return () => container.removeEventListener('pointermove', handleMove)
  }, [x, y])

  return (
    <motion.div
      ref={glowRef}
      aria-hidden
      className="pointer-events-none absolute left-0 top-0 rounded-full"
      style={{ width: GLOW_SIZE, height: GLOW_SIZE, background: GLOW_BACKGROUND, x: springX, y: springY }}
    />
  )
}
