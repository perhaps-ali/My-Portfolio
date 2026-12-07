'use client'
import { motion } from 'framer-motion'

export type CalloutSide = 'left' | 'right'

interface HeroCalloutProps {
  label: string
  value: string
  /** Which side of the visual the callout sits on; its leader line points inward. */
  side: CalloutSide
  highlight?: boolean
  /** Absolute-position classes relative to the visual's frame. */
  positionClassName: string
  delay?: number
}

/** HUD readout with a leader line, pinned around the neural core. */
export default function HeroCallout({ label, value, side, highlight = false, positionClassName, delay = 0 }: HeroCalloutProps) {
  const isRight = side === 'right'

  return (
    <motion.div
      initial={{ opacity: 0, x: isRight ? 8 : -8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className={`absolute z-10 flex items-center gap-2 pointer-events-none ${isRight ? 'flex-row-reverse text-right' : ''} ${positionClassName}`}
    >
      <div className="font-mono leading-[1.5]">
        <div className="text-[9px] tracking-[0.18em] uppercase text-accent-2-bright">{label}</div>
        <div className={`text-[11px] whitespace-nowrap ${highlight ? 'text-accent' : 'text-ink'}`}>{value}</div>
      </div>
      <span
        aria-hidden
        className="h-px w-8 xl:w-12"
        style={{ background: `linear-gradient(${isRight ? 'to left' : 'to right'}, var(--line-strong), var(--accent-2-bright))` }}
      />
      <span
        aria-hidden
        className="w-[5px] h-[5px] rounded-full bg-accent-2-bright shrink-0"
        style={{ boxShadow: '0 0 8px var(--accent-2-bright)' }}
      />
    </motion.div>
  )
}
