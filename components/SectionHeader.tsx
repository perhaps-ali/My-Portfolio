'use client'
import { motion } from 'framer-motion'
import GlitchText from './GlitchText'

interface SectionHeaderProps {
  label: string
  title: string
  meta: string
}

export default function SectionHeader({ label, title, meta }: SectionHeaderProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.4 }}
      className="mb-10"
    >
      {/* Top rule + label row */}
      <div className="flex items-center gap-4 mb-4">
        <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-accent-2-bright">[{label}]</span>
        <div className="flex-1 neon-rule opacity-60" />
        <span className="font-mono text-[10px] tracking-[0.14em] text-ink-mute">{meta}</span>
      </div>
      {/* Title */}
      <h2 className="font-display font-bold uppercase text-24 md:text-36 leading-[1.1] tracking-[0.02em] text-ink">
        <GlitchText text={title} />
      </h2>
    </motion.div>
  )
}
