import Link from 'next/link'
import { isExternalHref } from '@/lib/contact'
import type { LineTone, TerminalLine } from '@/lib/terminal/commands'

const TONE_CLASS: Record<LineTone, string> = {
  ink: 'text-ink',
  muted: 'text-ink-mute',
  accent: 'text-accent',
  cool: 'text-accent-2-bright',
  error: 'text-[#ff6b8a]',
}

const LINK_CLASS = 'underline decoration-line-strong underline-offset-4 hover:text-accent hover:decoration-accent transition-colors'

/** One line of terminal output; renders as a link when the line has an `href`. */
export default function TerminalOutputLine({ line }: { line: TerminalLine }) {
  const toneClass = TONE_CLASS[line.tone ?? 'ink']
  const text = <span className="whitespace-pre-wrap break-words">{line.text}</span>

  if (!line.href) return <div className={toneClass}>{text}</div>

  if (line.href.startsWith('/')) {
    return <div className={toneClass}><Link href={line.href} className={LINK_CLASS}>{text}</Link></div>
  }
  const external = isExternalHref(line.href)
  return (
    <div className={toneClass}>
      <a href={line.href} className={LINK_CLASS} target={external ? '_blank' : undefined} rel={external ? 'noopener noreferrer' : undefined}>
        {text}
      </a>
    </div>
  )
}
