'use client'
import { motion, useTransform, type MotionValue } from 'framer-motion'
import TechIcon from '@/components/TechIcon'
import { stackAssembly } from '@/lib/neural-core/scrollChoreography'
import { TECH_ICON_MAP } from '@/lib/tech-icons'

const START_SCALE = 0.35
const START_BLUR_PX = 6

interface StackConstellationItemProps {
  name: string
  index: number
  count: number
  progress: MotionValue<number>
  /** Where the item starts in the particle field, relative to its resting place (px). */
  offset: { x: number; y: number }
  /** Static (no fly-in) when the visitor prefers reduced motion. */
  isStatic: boolean
}

/** One tool chip that flies in from the particle field to its place as the hero is scrolled. */
export default function StackConstellationItem({ name, index, count, progress, offset, isStatic }: StackConstellationItemProps) {
  const assembled = useTransform(progress, (p) => stackAssembly(p, index, count))
  const x = useTransform(assembled, (a) => (1 - a) * offset.x)
  const y = useTransform(assembled, (a) => (1 - a) * offset.y)
  const scale = useTransform(assembled, (a) => START_SCALE + (1 - START_SCALE) * a)
  const filter = useTransform(assembled, (a) => `blur(${(1 - a) * START_BLUR_PX}px)`)

  return (
    <motion.li
      style={isStatic ? undefined : { x, y, scale, filter, opacity: assembled }}
      className="inline-flex items-center gap-[6px] border border-line-strong px-2 py-[5px] font-mono text-[10px] md:text-[11px] text-ink whitespace-nowrap"
    >
      {TECH_ICON_MAP[name] && <TechIcon name={name} size={13} />}
      {name}
    </motion.li>
  )
}
