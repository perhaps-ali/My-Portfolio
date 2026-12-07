import { describe, expect, it } from 'vitest'
import { buildNearestEdges, createSeededRandom, fibonacciSphere, type Vec3 } from './geometry'

describe('fibonacciSphere', () => {
  it('returns no points for a non-positive count', () => {
    expect(fibonacciSphere(0, 1)).toEqual([])
    expect(fibonacciSphere(-3, 1)).toEqual([])
  })

  it('returns a single point on the sphere for count 1', () => {
    expect(fibonacciSphere(1, 2)).toEqual([[0, 2, 0]])
  })

  it('places every point at the requested radius', () => {
    for (const [x, y, z] of fibonacciSphere(64, 1.5)) {
      expect(Math.hypot(x, y, z)).toBeCloseTo(1.5, 6)
    }
  })
})

describe('buildNearestEdges', () => {
  const line: Vec3[] = [[0, 0, 0], [1, 0, 0], [2, 0, 0], [10, 0, 0]]

  it('returns no edges for fewer than two nodes', () => {
    expect(buildNearestEdges([], 3)).toEqual([])
    expect(buildNearestEdges([[0, 0, 0]], 3)).toEqual([])
  })

  it('returns no edges when neighbours is below one', () => {
    expect(buildNearestEdges(line, 0)).toEqual([])
  })

  it('connects each node to its nearest neighbour', () => {
    expect(buildNearestEdges(line, 1)).toEqual([[0, 1], [1, 2], [2, 3]])
  })

  it('never duplicates an undirected edge or links a node to itself', () => {
    const edges = buildNearestEdges(fibonacciSphere(40, 1), 3)
    const keys = edges.map(([a, b]) => `${a}:${b}`)
    expect(new Set(keys).size).toBe(keys.length)
    expect(edges.every(([a, b]) => a < b)).toBe(true)
  })

  it('caps neighbours at the number of other nodes', () => {
    const triangle: Vec3[] = [[0, 0, 0], [1, 0, 0], [0, 1, 0]]
    expect(buildNearestEdges(triangle, 10)).toHaveLength(3)
  })
})

describe('createSeededRandom', () => {
  it('is deterministic for the same seed and stays within [0, 1)', () => {
    const a = createSeededRandom(42)
    const b = createSeededRandom(42)
    const values = Array.from({ length: 100 }, () => a())
    expect(values).toEqual(Array.from({ length: 100 }, () => b()))
    expect(values.every((v) => v >= 0 && v < 1)).toBe(true)
  })
})
