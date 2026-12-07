import { readableOnDark } from '@/lib/color'
import { TECH_ICON_MAP } from '@/lib/tech-icons'

interface TechIconProps {
  name: string
  size?: number
  /** Overrides the brand color, e.g. to tint icons in a category color. */
  color?: string
  className?: string
}

/** Brand icon for a tech name, or a neutral chevron when no icon exists. */
export default function TechIcon({ name, size = 13, color, className = '' }: TechIconProps) {
  const entry = TECH_ICON_MAP[name]
  if (entry) {
    return <entry.Icon size={size} className={`shrink-0 ${className}`} style={{ color: color ?? readableOnDark(entry.color) }} aria-hidden />
  }
  return (
    <span aria-hidden className={`font-mono shrink-0 leading-none ${className}`} style={{ fontSize: size * 0.8, color: color ?? 'var(--line-strong)' }}>
      ›
    </span>
  )
}
