import type { ReactNode } from 'react'
import GlitchText from './GlitchText'

interface PageHeroProps {
  /** Short path-style label shown above the title, e.g. `index/work`. */
  label: string
  title: string
  /** Optional content aligned to the right of the title (counts, meta). */
  aside?: ReactNode
  /** Optional content under the title row (bio, filters). */
  children?: ReactNode
}

export default function PageHero({ label, title, aside, children }: PageHeroProps) {
  return (
    <section className="grid-bg relative overflow-hidden px-5 md:px-8 pt-14 md:pt-20 pb-10 md:pb-14 border-b border-line">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 -right-40 w-[520px] h-[520px] rounded-full"
        style={{ background: 'radial-gradient(circle, rgb(var(--accent-rgb) / 0.10), rgb(var(--accent-2-bright-rgb) / 0.05) 45%, transparent 70%)' }}
      />
      <div className="relative">
        <div className="font-mono text-[10px] tracking-[0.2em] text-accent-2-bright mb-5">[{label}]</div>
        <div className="grid grid-cols-[1fr_auto] items-end gap-4 md:gap-8 mb-6">
          <h1
            className="font-display font-bold uppercase leading-[0.95] tracking-[0.02em]"
            style={{ fontSize: 'clamp(40px, 8vw, 96px)' }}
          >
            <GlitchText text={title} playOnMount className="text-gradient-cerulean" />
          </h1>
          {aside && <div className="text-right">{aside}</div>}
        </div>
        <div className="neon-rule mb-0" />
        {children && <div className="mt-10 md:mt-14">{children}</div>}
      </div>
    </section>
  )
}
