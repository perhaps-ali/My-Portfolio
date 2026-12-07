'use client'
import type { ReactNode } from 'react'
import { motion } from 'framer-motion'
import HoloTilt from '@/components/HoloTilt'
import NeonFrame from '@/components/NeonFrame'
import { usePausedWhenHidden } from '@/hooks/usePausedWhenHidden'
import type { Capability } from '@/lib/capabilities'

const REVEAL_STAGGER_SECONDS = 0.12
const TILE_SURFACE = 'linear-gradient(160deg, rgb(14 18 23 / 0.92), rgb(10 10 10 / 0.96))'

interface CapabilityTileProps {
  capability: Capability
  index: number
  visual: ReactNode
  /** Grid placement classes. */
  className?: string
  /** Minimum height of the live-visual area. */
  visualClassName?: string
}

/** Bento tile that materialises (scan + de-blur) as it enters, with a live visual of the work. */
export default function CapabilityTile({ capability, index, visual, className = '', visualClassName = 'min-h-[160px]' }: CapabilityTileProps) {
  const { ref: visualRef, paused } = usePausedWhenHidden()

  return (
    <motion.article
      initial={{ opacity: 0, y: 28, filter: 'blur(10px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.8, delay: index * REVEAL_STAGGER_SECONDS, ease: [0.22, 1, 0.36, 1] }}
      className={`group relative ${className}`}
    >
      <HoloTilt className="h-full">
        <NeonFrame tone="muted" cut={14} className="h-full" innerClassName="relative h-full flex flex-col p-5 md:p-6 overflow-hidden">
          <div aria-hidden className="absolute inset-0" style={{ background: TILE_SURFACE }} />
          <motion.div
            aria-hidden
            initial={{ top: '0%', opacity: 1 }}
            whileInView={{ top: '100%', opacity: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 1.1, delay: index * REVEAL_STAGGER_SECONDS + 0.1, ease: 'easeInOut' }}
            className="absolute inset-x-0 h-px z-10"
            style={{ background: 'linear-gradient(90deg, transparent, var(--accent-2-bright), var(--accent), transparent)', boxShadow: '0 0 14px var(--accent)' }}
          />

          <header className="relative flex items-baseline gap-3">
            <span className="font-mono text-[10px] tracking-[0.18em] text-accent-2-bright">{String(index + 1).padStart(2, '0')}</span>
            <h3 className="font-display font-bold uppercase text-18 md:text-20 tracking-[0.06em] text-ink group-hover:text-accent transition-colors">
              {capability.title}
            </h3>
          </header>
          <p className="relative mt-2 font-sans text-[14px] md:text-[15px] leading-[1.5] text-ink-mute max-w-[46ch]">{capability.summary}</p>

          <div
            ref={visualRef}
            data-paused={paused}
            className={`paused-when-hidden relative flex-1 mt-5 border border-line overflow-hidden ${visualClassName}`}
            style={{ background: 'rgb(63 197 240 / 0.025)' }}
          >
            {visual}
          </div>

        </NeonFrame>
      </HoloTilt>
    </motion.article>
  )
}
