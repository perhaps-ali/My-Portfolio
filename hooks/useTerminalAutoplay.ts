'use client'
import { useEffect } from 'react'

const TYPE_DELAY_MS = 55
const BEFORE_SUBMIT_MS = 260
const BETWEEN_COMMANDS_MS = 700
const START_DELAY_MS = 400

interface AutoplayOptions {
  commands: readonly string[]
  /** Starts the sequence; flips to true once (e.g. when the terminal scrolls into view). */
  enabled: boolean
  /** Instantly print everything instead of typing it out. */
  instant: boolean
  onType: (partial: string) => void
  onSubmit: (command: string) => void
  onDone: () => void
}

/** Types and submits a fixed list of commands once, cancelling cleanly on unmount or when disabled. */
export function useTerminalAutoplay({ commands, enabled, instant, onType, onSubmit, onDone }: AutoplayOptions) {
  useEffect(() => {
    if (!enabled) return

    const timers: ReturnType<typeof setTimeout>[] = []
    const at = (delay: number, run: () => void) => timers.push(setTimeout(run, instant ? 0 : delay))

    let clock = START_DELAY_MS
    for (const command of commands) {
      for (let length = 1; length <= command.length; length++) {
        clock += TYPE_DELAY_MS
        at(clock, () => onType(command.slice(0, length)))
      }
      clock += BEFORE_SUBMIT_MS
      at(clock, () => {
        onType('')
        onSubmit(command)
      })
      clock += BETWEEN_COMMANDS_MS
    }
    at(clock, onDone)

    return () => timers.forEach(clearTimeout)
  }, [commands, enabled, instant, onType, onSubmit, onDone])
}
