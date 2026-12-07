import { describe, expect, it } from 'vitest'
import type { TopoNode } from '@/lib/projects'
import { TIER_GAP, TIER_SPAN, computeHoloLayout, connectedIds } from './layout'

const node = (id: string, top: number, left: number, accent = false): TopoNode => ({ id, label: id, sub: '', top, left, accent })

describe('computeHoloLayout', () => {
  it('returns an empty layout for no nodes', () => {
    expect(computeHoloLayout([], [{ from: 'a', to: 'b' }])).toEqual({ nodes: [], edges: [], tiers: [] })
  })

  it('centres a single node at the origin', () => {
    const { nodes, tiers } = computeHoloLayout([node('a', 60, 40)], [])
    expect(nodes[0].position).toEqual([0, 0, 0])
    expect(tiers).toEqual([{ index: 0, y: 0 }])
  })

  it('stacks distinct rows as tiers, first row highest, centred vertically', () => {
    const { tiers, nodes } = computeHoloLayout([node('a', 60, 40), node('b', 200, 40), node('c', 340, 40)], [])
    expect(tiers.map((t) => t.y)).toEqual([TIER_GAP, 0, -TIER_GAP])
    expect(nodes.map((n) => n.tier)).toEqual([0, 1, 2])
  })

  it('spreads columns symmetrically across the tier span', () => {
    const { nodes } = computeHoloLayout([node('a', 60, 40), node('b', 60, 560)], [])
    expect(nodes[0].position[0]).toBe(-TIER_SPAN / 2)
    expect(nodes[1].position[0]).toBe(TIER_SPAN / 2)
  })

  it('marks edges between tiers and drops edges to unknown nodes', () => {
    const { edges } = computeHoloLayout(
      [node('a', 60, 40), node('b', 60, 200), node('c', 200, 200)],
      [{ from: 'a', to: 'b' }, { from: 'b', to: 'c' }, { from: 'c', to: 'ghost' }],
    )
    expect(edges).toEqual([
      { from: 'a', to: 'b', crossTier: false },
      { from: 'b', to: 'c', crossTier: true },
    ])
  })

  it('keeps the accent flag', () => {
    expect(computeHoloLayout([node('a', 60, 40, true)], []).nodes[0].accent).toBe(true)
  })
})

describe('connectedIds', () => {
  it('includes the node and its direct neighbours only', () => {
    const edges = [
      { from: 'a', to: 'b', crossTier: false },
      { from: 'b', to: 'c', crossTier: true },
    ]
    expect([...connectedIds('b', edges)].sort()).toEqual(['a', 'b', 'c'])
    expect([...connectedIds('a', edges)].sort()).toEqual(['a', 'b'])
    expect([...connectedIds('lonely', edges)]).toEqual(['lonely'])
  })
})
