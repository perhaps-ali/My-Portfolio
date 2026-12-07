import { describe, expect, it } from 'vitest'
import type { HoloLayout } from './layout'
import { tracePath } from './tracePath'

function layoutOf(ids: string[], edges: Array<[string, string]>): HoloLayout {
  return {
    nodes: ids.map((id) => ({ id, label: id, sub: '', accent: false, tier: 0, position: [0, 0, 0] as const })),
    edges: edges.map(([from, to]) => ({ from, to, crossTier: false })),
    tiers: [{ index: 0, y: 0 }],
  }
}

describe('tracePath', () => {
  it('returns no hops without nodes or edges', () => {
    expect(tracePath(layoutOf([], []))).toEqual([])
    expect(tracePath(layoutOf(['a'], []))).toEqual([])
  })

  it('follows a chain from its entry point in order', () => {
    const hops = tracePath(layoutOf(['c', 'a', 'b'], [['b', 'c'], ['a', 'b']]))
    expect(hops).toEqual([{ from: 'a', to: 'b' }, { from: 'b', to: 'c' }])
  })

  it('fans out breadth-first, finishing one depth before the next', () => {
    const hops = tracePath(layoutOf(['api', 'db', 'worker', 'vector'], [['api', 'db'], ['api', 'worker'], ['worker', 'vector']]))
    expect(hops.map((h) => h.to)).toEqual(['db', 'worker', 'vector'])
  })

  it('includes every edge exactly once, even in a cycle with no entry point', () => {
    const hops = tracePath(layoutOf(['a', 'b'], [['a', 'b'], ['b', 'a']]))
    expect(hops).toHaveLength(2)
    expect(new Set(hops.map((h) => `${h.from}>${h.to}`)).size).toBe(2)
  })

  it('appends edges unreachable from the entry points', () => {
    const hops = tracePath(layoutOf(['a', 'b', 'x', 'y'], [['a', 'b'], ['x', 'y'], ['y', 'x']]))
    expect(hops[0]).toEqual({ from: 'a', to: 'b' })
    expect(hops).toHaveLength(3)
  })
})
