import { describe, expect, it } from 'vitest'
import { buildDuration, edgeDrawStart, edgeReveal, nodeReveal, tierReveal } from './buildSequence'

describe('build sequence', () => {
  it('starts with nothing visible', () => {
    expect(tierReveal(0, 2, 3)).toBe(0)
    expect(nodeReveal(0, 2, 3)).toBe(0)
    expect(edgeReveal(0, 3)).toBe(0)
  })

  it('builds tiers from the bottom up', () => {
    const t = 0.4
    expect(tierReveal(t, 2, 3)).toBeGreaterThan(tierReveal(t, 0, 3))
  })

  it('drops a tier\'s nodes in after the tier itself appears', () => {
    const t = 0.3
    expect(tierReveal(t, 2, 3)).toBeGreaterThan(nodeReveal(t, 2, 3))
  })

  it('draws links only once every node has landed', () => {
    const start = edgeDrawStart(3)
    for (let tier = 0; tier < 3; tier++) expect(nodeReveal(start, tier, 3)).toBe(1)
    expect(edgeReveal(start, 3)).toBe(0)
  })

  it('has everything fully revealed by the end of the sequence', () => {
    const end = buildDuration(3)
    expect(edgeReveal(end, 3)).toBe(1)
    for (let tier = 0; tier < 3; tier++) {
      expect(tierReveal(end, tier, 3)).toBe(1)
      expect(nodeReveal(end, tier, 3)).toBe(1)
    }
  })

  it('handles a single tier and invalid times', () => {
    expect(edgeReveal(buildDuration(1), 1)).toBe(1)
    expect(tierReveal(-5, 0, 1)).toBe(0)
    expect(tierReveal(Number.NaN, 0, 1)).toBe(0)
    expect(buildDuration(0)).toBe(buildDuration(1))
  })
})
