import { describe, expect, it } from 'vitest'
import type { HoloLayout } from './layout'
import { buildTraceSchedule } from './traceSchedule'

function layoutOf(ids: string[], edges: Array<[string, string]>): HoloLayout {
  return {
    nodes: ids.map((id) => ({ id, label: id, sub: '', accent: false, tier: 0, position: [0, 0, 0] as const })),
    edges: edges.map(([from, to]) => ({ from, to, crossTier: false })),
    tiers: [{ index: 0, y: 0 }],
  }
}

// browser → api → (db, worker → vector)
const system = layoutOf(['browser', 'api', 'db', 'worker', 'vector'], [
  ['browser', 'api'], ['api', 'db'], ['api', 'worker'], ['worker', 'vector'],
])

const spanOf = (schedule: ReturnType<typeof buildTraceSchedule>, id: string) => {
  const span = schedule.spans.find((candidate) => candidate.id === id)
  if (!span) throw new Error(`missing span ${id}`)
  return span
}

describe('buildTraceSchedule', () => {
  it('returns an empty schedule when there are no edges', () => {
    expect(buildTraceSchedule(layoutOf(['a'], []))).toEqual({ spans: [], total: 0 })
  })

  it('creates one request and one response span per edge', () => {
    const { spans } = buildTraceSchedule(system)
    expect(spans.filter((s) => s.phase === 'request')).toHaveLength(4)
    expect(spans.filter((s) => s.phase === 'response')).toHaveLength(4)
  })

  it('starts the entry hop at zero and each child after its parent arrives', () => {
    const schedule = buildTraceSchedule(system)
    const entry = spanOf(schedule, 'req:browser>api')
    const child = spanOf(schedule, 'req:api>db')
    expect(entry.start).toBe(0)
    expect(child.start).toBeCloseTo(entry.start + entry.duration, 3)
  })

  it('fans out siblings at the same moment', () => {
    const schedule = buildTraceSchedule(system)
    expect(spanOf(schedule, 'req:api>db').start).toBe(spanOf(schedule, 'req:api>worker').start)
  })

  it('records depth from the entry point', () => {
    const schedule = buildTraceSchedule(system)
    expect(spanOf(schedule, 'req:browser>api').depth).toBe(0)
    expect(spanOf(schedule, 'req:worker>vector').depth).toBe(2)
  })

  it('replies to a parent only after all its callees have replied', () => {
    const schedule = buildTraceSchedule(system)
    const apiReply = spanOf(schedule, 'res:api>browser')
    for (const id of ['res:db>api', 'res:worker>api']) {
      const callee = spanOf(schedule, id)
      expect(apiReply.start).toBeGreaterThanOrEqual(callee.start + callee.duration - 1e-9)
    }
  })

  it('sends responses back along the reversed edge', () => {
    const reply = spanOf(buildTraceSchedule(system), 'res:vector>worker')
    expect(reply).toMatchObject({ from: 'vector', to: 'worker', phase: 'response' })
  })

  it('reports the total as the end of the last span', () => {
    const schedule = buildTraceSchedule(system)
    const lastEnd = Math.max(...schedule.spans.map((s) => s.start + s.duration))
    expect(schedule.total).toBeCloseTo(lastEnd, 3)
    expect(spanOf(schedule, 'res:api>browser').start + spanOf(schedule, 'res:api>browser').duration).toBeCloseTo(schedule.total, 3)
  })

  it('is deterministic for the same topology', () => {
    expect(buildTraceSchedule(system)).toEqual(buildTraceSchedule(system))
  })

  it('lists spans in start-time order for the waterfall', () => {
    const starts = buildTraceSchedule(system).spans.map((s) => s.start)
    expect(starts).toEqual([...starts].sort((a, b) => a - b))
  })
})
