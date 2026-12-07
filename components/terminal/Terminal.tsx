'use client'
import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { useInView, useReducedMotion } from 'framer-motion'
import NeonFrame from '@/components/NeonFrame'
import { useTerminalAutoplay } from '@/hooks/useTerminalAutoplay'
import { CAPABILITIES } from '@/lib/capabilities'
import { CONTACT_CHANNELS } from '@/lib/contact'
import { projects } from '@/lib/projects'
import { MAX_INPUT_LENGTH, runCommand, type TerminalContext, type TerminalLine } from '@/lib/terminal/commands'
import TerminalOutputLine from './TerminalOutputLine'

const PROMPT = 'visitor@muhammadali:~$'
const AUTOPLAY_COMMANDS = ['whoami', 'stack', 'contact'] as const
const MAX_SCROLLBACK = 200
const CHROME_DOTS = ['var(--accent)', 'var(--accent-2-bright)', 'var(--ink-mute)']

const CONTEXT: TerminalContext = {
  projects: projects.map(({ title, slug, year }) => ({ title, slug, year })),
  stack: CAPABILITIES,
  contacts: CONTACT_CHANNELS,
}

interface Entry {
  id: number
  kind: 'command' | 'output'
  line: TerminalLine
}

const WELCOME: Entry[] = [
  { id: -2, kind: 'output', line: { text: 'ma-shell v6.2026 · interactive', tone: 'muted' } },
  { id: -1, kind: 'output', line: { text: "type 'help' to get started", tone: 'muted' } },
]

interface TerminalProps {
  onOpenContact: () => void
}

/** Interactive footer terminal. Types a short intro once when scrolled into view, then hands over to the visitor. */
export default function Terminal({ onOpenContact }: TerminalProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const nextId = useRef(0)
  const openContactRef = useRef(onOpenContact)
  const inputId = useId()

  const isInView = useInView(rootRef, { once: true, margin: '-80px' })
  const reduceMotion = useReducedMotion() ?? false

  const [entries, setEntries] = useState<Entry[]>(WELCOME)
  const [input, setInput] = useState('')
  const [typedByAutoplay, setTypedByAutoplay] = useState('')
  const [autoplayFinished, setAutoplayFinished] = useState(false)
  const [autoplayCancelled, setAutoplayCancelled] = useState(false)
  const [history, setHistory] = useState<string[]>([])
  const [historyIndex, setHistoryIndex] = useState<number | null>(null)

  useEffect(() => {
    openContactRef.current = onOpenContact
  }, [onOpenContact])

  useEffect(() => {
    const scroller = scrollRef.current
    if (scroller) scroller.scrollTop = scroller.scrollHeight
  }, [entries, typedByAutoplay])

  const submit = useCallback((command: string) => {
    const result = runCommand(command, CONTEXT)
    if (result.action === 'clear') {
      setEntries([])
      return
    }
    const added: Entry[] = [
      { id: nextId.current++, kind: 'command', line: { text: command } },
      ...result.lines.map((line) => ({ id: nextId.current++, kind: 'output' as const, line })),
    ]
    setEntries((previous) => [...previous, ...added].slice(-MAX_SCROLLBACK))
    if (result.action === 'open-contact') openContactRef.current()
  }, [])

  const finishAutoplay = useCallback(() => setAutoplayFinished(true), [])
  const isAutoplaying = isInView && !autoplayFinished && !autoplayCancelled

  useTerminalAutoplay({
    commands: AUTOPLAY_COMMANDS,
    enabled: isAutoplaying,
    instant: reduceMotion,
    onType: setTypedByAutoplay,
    onSubmit: submit,
    onDone: finishAutoplay,
  })

  const takeOver = () => {
    if (!isAutoplaying) return
    setAutoplayCancelled(true)
    setTypedByAutoplay('')
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault()
      submit(input)
      if (input.trim()) setHistory((previous) => [...previous, input])
      setInput('')
      setHistoryIndex(null)
      return
    }
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return
    if (history.length === 0) return
    event.preventDefault()

    const lastIndex = history.length - 1
    const current = historyIndex ?? history.length
    const next = event.key === 'ArrowUp' ? Math.max(0, current - 1) : current + 1
    if (next > lastIndex) {
      setHistoryIndex(null)
      setInput('')
      return
    }
    setHistoryIndex(next)
    setInput(history[next])
  }

  return (
    <div ref={rootRef} className="relative w-full" style={{ filter: 'drop-shadow(0 0 32px rgb(var(--accent-2-bright-rgb) / 0.12))' }}>
      <NeonFrame cut={16} innerClassName="flex flex-col">
        <div className="flex items-center gap-2 px-4 py-[10px] border-b border-line bg-bg-soft">
          {CHROME_DOTS.map((color) => (
            <span key={color} aria-hidden className="w-[8px] h-[8px] rounded-full" style={{ background: color, boxShadow: `0 0 6px ${color}` }} />
          ))}
          <span className="flex-1 text-center font-mono text-[10px] tracking-[0.14em] text-ink-mute">visitor@muhammadali — shell</span>
          <span className="flex items-center gap-[6px] font-mono text-[9px] tracking-[0.18em] uppercase text-accent-2-bright">
            <span aria-hidden className="neon-flicker w-[5px] h-[5px] rounded-full bg-accent-2-bright" />
            live
          </span>
        </div>

        <div
          ref={scrollRef}
          role="log"
          aria-live="polite"
          aria-label="Terminal output"
          onClick={() => inputRef.current?.focus()}
          className="h-[300px] md:h-[360px] overflow-y-auto px-4 py-3 font-mono text-[12px] md:text-[13px] leading-[1.75] cursor-text"
        >
          {entries.map((entry) =>
            entry.kind === 'command' ? (
              <div key={entry.id} className="mt-2 first:mt-0">
                <span className="text-accent">{PROMPT}</span> <span className="text-ink">{entry.line.text}</span>
              </div>
            ) : (
              <TerminalOutputLine key={entry.id} line={entry.line} />
            ),
          )}

          <div className="mt-2 flex items-center gap-2">
            <label htmlFor={inputId} className="sr-only">Type a terminal command</label>
            <span aria-hidden className="text-accent shrink-0">{PROMPT}</span>
            <input
              ref={inputRef}
              id={inputId}
              type="text"
              value={isAutoplaying ? typedByAutoplay : input}
              onChange={(event) => setInput(event.target.value)}
              onFocus={takeOver}
              onKeyDown={handleKeyDown}
              maxLength={MAX_INPUT_LENGTH}
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              className="flex-1 min-w-0 bg-transparent border-0 outline-none text-ink"
              style={{ caretColor: 'var(--accent)' }}
            />
          </div>
        </div>

        <div className="px-4 py-2 border-t border-line font-mono text-[10px] tracking-[0.08em] text-ink-mute">
          try <span className="text-accent-2-bright">help</span> · <span className="text-accent-2-bright">projects</span> · <span className="text-accent-2-bright">message</span>
        </div>
      </NeonFrame>
    </div>
  )
}
