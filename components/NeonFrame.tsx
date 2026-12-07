import type { ReactNode } from 'react'
import { hudCut } from '@/lib/hud'

type FrameTone = 'neon' | 'muted'

interface NeonFrameProps {
  children: ReactNode
  /** `neon` draws a cerulean→rose border; `muted` a quiet line that lights up on group hover. */
  tone?: FrameTone
  /** Corner cut size in px. */
  cut?: number
  className?: string
  innerClassName?: string
}

const BORDER: Record<FrameTone, string> = {
  neon:  'linear-gradient(135deg, var(--accent-2-bright), var(--accent-2) 40%, var(--accent))',
  muted: 'var(--line-strong)',
}

// Clip-path cuts would slice a normal CSS border, so the border is an outer clipped layer with the body inset 1px.
export default function NeonFrame({ children, tone = 'neon', cut = 12, className = '', innerClassName = '' }: NeonFrameProps) {
  const cutVar = hudCut(cut)

  return (
    <div className={`relative hud-clip p-px ${className}`} style={{ ...cutVar, background: BORDER[tone] }}>
      {tone === 'muted' && (
        <div
          aria-hidden
          className="absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{ background: BORDER.neon }}
        />
      )}
      <div className={`relative hud-clip bg-bg h-full ${innerClassName}`} style={cutVar}>
        {children}
      </div>
    </div>
  )
}
