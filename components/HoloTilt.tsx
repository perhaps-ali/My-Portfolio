'use client'
import { useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion'

const MAX_TILT_DEGREES = 6
const SPRING = { stiffness: 180, damping: 18, mass: 0.5 }

interface HoloTiltProps {
  children: ReactNode
  className?: string
}

/** Tilts its content toward a fine pointer with a holographic sheen that follows the cursor. */
export default function HoloTilt({ children, className = '' }: HoloTiltProps) {
  const reduceMotion = useReducedMotion()
  const sheenRef = useRef<HTMLDivElement>(null)
  const [isHovering, setIsHovering] = useState(false)
  const rotateX = useSpring(useMotionValue(0), SPRING)
  const rotateY = useSpring(useMotionValue(0), SPRING)

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (reduceMotion || event.pointerType !== 'mouse') return
    const rect = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - rect.left) / rect.width
    const y = (event.clientY - rect.top) / rect.height
    rotateY.set((x - 0.5) * 2 * MAX_TILT_DEGREES)
    rotateX.set(-(y - 0.5) * 2 * MAX_TILT_DEGREES)
    sheenRef.current?.style.setProperty('--sheen-x', `${x * 100}%`)
    sheenRef.current?.style.setProperty('--sheen-y', `${y * 100}%`)
    if (!isHovering) setIsHovering(true)
  }

  const handlePointerLeave = () => {
    rotateX.set(0)
    rotateY.set(0)
    setIsHovering(false)
  }

  return (
    <motion.div
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{ rotateX, rotateY, transformPerspective: 1000 }}
      className={`relative ${className}`}
    >
      {children}
      <div
        ref={sheenRef}
        aria-hidden
        className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-300 mix-blend-screen"
        style={{
          opacity: isHovering ? 1 : 0,
          background:
            'radial-gradient(circle at var(--sheen-x, 50%) var(--sheen-y, 50%), rgb(var(--accent-2-bright-rgb) / 0.16), rgb(var(--accent-rgb) / 0.08) 35%, transparent 60%)',
        }}
      />
    </motion.div>
  )
}
