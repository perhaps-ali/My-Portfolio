'use client'
import { motion, useTransform, type MotionValue } from 'framer-motion'
import { CAPABILITIES } from '@/lib/capabilities'
import { createSeededRandom } from '@/lib/neural-core/geometry'
import { scrollChoreography } from '@/lib/neural-core/scrollChoreography'
import StackConstellationItem from './StackConstellationItem'

const OFFSET_SEED = 41
const MIN_FLIGHT_PX = 320
const FLIGHT_RANGE_PX = 420
const VERTICAL_SQUASH = 0.65

// Deterministic start positions keep server and client markup identical.
const random = createSeededRandom(OFFSET_SEED)
const ITEM_COUNT = CAPABILITIES.reduce((total, capability) => total + capability.items.length, 0)
const GROUPS = CAPABILITIES.map((capability, groupIndex) => {
  const firstIndex = CAPABILITIES.slice(0, groupIndex).reduce((total, previous) => total + previous.items.length, 0)
  return {
    ...capability,
    items: capability.items.map((name, itemIndex) => {
      const angle = random() * Math.PI * 2
      const distance = MIN_FLIGHT_PX + random() * FLIGHT_RANGE_PX
      return {
        name,
        index: firstIndex + itemIndex,
        offset: { x: Math.round(Math.cos(angle) * distance), y: Math.round(Math.sin(angle) * distance * VERTICAL_SQUASH) },
      }
    }),
  }
})

interface StackConstellationProps {
  progress: MotionValue<number>
  isStatic: boolean
}

/** The tech stack, assembling out of the burst particle field in five labelled groups. */
export default function StackConstellation({ progress, isStatic }: StackConstellationProps) {
  const titleOpacity = useTransform(progress, (p) => scrollChoreography(p).stackTitle)

  return (
    <div className="absolute inset-0 z-10 flex flex-col justify-center px-5 md:px-8 pt-20 pb-8 pointer-events-none motion-reduce:relative motion-reduce:inset-auto motion-reduce:py-16">
      <motion.div style={isStatic ? undefined : { opacity: titleOpacity }} className="mb-6 md:mb-10 text-center">
        <div className="font-mono text-[10px] tracking-[0.22em] uppercase text-accent-2-bright mb-3">[stack.online]</div>
        <h2 className="font-display font-bold uppercase text-28 md:text-48 leading-none tracking-[0.03em]">
          <span className="text-gradient-cerulean">The </span>
          <span className="text-gradient-rose">stack.</span>
        </h2>
      </motion.div>

      <div className="mx-auto w-full max-w-[1200px] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-x-6 gap-y-4 md:gap-y-6">
        {GROUPS.map((group) => (
          <section key={group.id} aria-label={group.title} className="min-w-0">
            <motion.h3
              style={isStatic ? undefined : { opacity: titleOpacity }}
              className="flex items-center gap-2 mb-2 md:mb-3 font-display font-bold uppercase text-11 md:text-12 tracking-[0.16em] text-ink"
            >
              <span aria-hidden className="w-[6px] h-[6px] rounded-full bg-accent" style={{ boxShadow: '0 0 8px var(--accent)' }} />
              {group.title}
            </motion.h3>
            <ul className="flex flex-wrap lg:flex-col lg:items-start gap-[6px]">
              {group.items.map((item) => (
                <StackConstellationItem
                  key={item.name}
                  name={item.name}
                  offset={item.offset}
                  index={item.index}
                  count={ITEM_COUNT}
                  progress={progress}
                  isStatic={isStatic}
                />
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  )
}
