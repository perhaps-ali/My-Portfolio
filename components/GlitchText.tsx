import type { ReactNode } from 'react'

interface GlitchTextProps {
  /** Plain text copied into the cerulean/rose split layers. */
  text: string
  /** Rendered content; defaults to `text`. Pass this when the visible text is split into animated spans. */
  children?: ReactNode
  /** Play the glitch once shortly after mount, in addition to on hover. */
  playOnMount?: boolean
  className?: string
}

export default function GlitchText({ text, children, playOnMount = false, className = '' }: GlitchTextProps) {
  return (
    <span
      data-text={text}
      className={`glitch ${playOnMount ? 'glitch-once' : ''} ${className}`}
    >
      {children ?? text}
    </span>
  )
}
