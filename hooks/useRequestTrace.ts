'use client'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { HoloLayout } from '@/lib/holo-topology/layout'
import { buildTraceSchedule, type TraceSchedule, type TraceSpan } from '@/lib/holo-topology/traceSchedule'

const TRACE_ID_BYTES = 4

export interface TraceRun {
  traceId: string
  schedule: TraceSchedule
  /** `performance.now()` when the run started; the waterfall derives its playhead from this. */
  startedAt: number
}

export interface RequestTrace {
  start: () => void
  isRunning: boolean
  run: TraceRun | null
  /** Service the request most recently reached, for highlighting. */
  activeNodeId: string | null
}

function createTraceId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(TRACE_ID_BYTES))
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
}

/**
 * Plays one simulated request through the topology on its schedule: `fire` is called as each span
 * starts (to animate it), and the active service is tracked for highlighting.
 */
export function useRequestTrace(layout: HoloLayout, fire: (span: TraceSpan) => void): RequestTrace {
  const schedule = useMemo(() => buildTraceSchedule(layout), [layout])
  const fireRef = useRef(fire)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  const [run, setRun] = useState<TraceRun | null>(null)
  const [isRunning, setIsRunning] = useState(false)
  const [activeNodeId, setActiveNodeId] = useState<string | null>(null)

  useEffect(() => {
    fireRef.current = fire
  }, [fire])

  useEffect(() => {
    const pending = timers
    return () => pending.current.forEach(clearTimeout)
  }, [])

  const start = useCallback(() => {
    if (schedule.spans.length === 0) return
    timers.current.forEach(clearTimeout)
    timers.current = []

    setRun({ traceId: createTraceId(), schedule, startedAt: performance.now() })
    setIsRunning(true)

    for (const span of schedule.spans) {
      timers.current.push(setTimeout(() => {
        fireRef.current(span)
        if (span.phase === 'request') setActiveNodeId(span.from)
      }, span.start * 1000))
      timers.current.push(setTimeout(() => setActiveNodeId(span.to), (span.start + span.duration) * 1000))
    }
    timers.current.push(setTimeout(() => {
      setIsRunning(false)
      setActiveNodeId(null)
    }, schedule.total * 1000 + 200))
  }, [schedule])

  return { start, isRunning, run, activeNodeId }
}
