import { createSeededRandom } from '@/lib/neural-core/geometry'
import type { HoloLayout } from './layout'
import { tracePath } from './tracePath'

export type SpanPhase = 'request' | 'response'

export interface TraceSpan {
  id: string
  /** Node the pulse leaves from. For responses this is the downstream service replying. */
  from: string
  to: string
  phase: SpanPhase
  /** Hops from the entry point (0 = first hop). */
  depth: number
  /** Seconds from the start of the trace. */
  start: number
  duration: number
}

export interface TraceSchedule {
  spans: TraceSpan[]
  /** Seconds until the last response lands. */
  total: number
}

const MIN_HOP_SECONDS = 0.34
const HOP_VARIANCE_SECONDS = 0.3
/** Time a service "works" before replying when it calls nothing further. */
const PROCESSING_SECONDS = 0.14
const SEED = 7

function round(value: number) {
  return Math.round(value * 1000) / 1000
}

/**
 * Simulated timeline of one request: it fans out along edges (siblings start together once their parent
 * has the request), then responses travel back up, each parent replying only after all its callees have.
 * Durations are illustrative, seeded so the same topology always produces the same trace.
 */
export function buildTraceSchedule(layout: HoloLayout): TraceSchedule {
  const hops = tracePath(layout)
  if (hops.length === 0) return { spans: [], total: 0 }

  const random = createSeededRandom(SEED)
  const arrival = new Map<string, number>()
  const depthOf = new Map<string, number>()
  const requests: TraceSpan[] = []

  for (const hop of hops) {
    const start = arrival.get(hop.from) ?? 0
    const depth = depthOf.get(hop.from) ?? 0
    const duration = round(MIN_HOP_SECONDS + random() * HOP_VARIANCE_SECONDS)
    requests.push({ id: `req:${hop.from}>${hop.to}`, from: hop.from, to: hop.to, phase: 'request', depth, start: round(start), duration })

    const landed = start + duration
    if (!arrival.has(hop.to) || landed < (arrival.get(hop.to) as number)) arrival.set(hop.to, landed)
    if (!depthOf.has(hop.to)) depthOf.set(hop.to, depth + 1)
  }

  // Walk back from the deepest hops so each parent replies after every callee has replied to it.
  const readyAt = new Map<string, number>()
  const responses: TraceSpan[] = []
  for (const request of [...requests].reverse()) {
    const start = readyAt.get(request.to) ?? (arrival.get(request.to) ?? 0) + PROCESSING_SECONDS
    const duration = round(request.duration * 0.8)
    responses.push({
      id: `res:${request.to}>${request.from}`, from: request.to, to: request.from, phase: 'response',
      depth: request.depth, start: round(start), duration,
    })
    readyAt.set(request.from, Math.max(readyAt.get(request.from) ?? 0, start + duration))
  }

  // Waterfall order: by start time, requests before responses when they start together.
  const spans = [...requests, ...responses].sort((a, b) => a.start - b.start || (a.phase === b.phase ? 0 : a.phase === 'request' ? -1 : 1))
  const total = round(Math.max(...spans.map((span) => span.start + span.duration)))
  return { spans, total }
}
