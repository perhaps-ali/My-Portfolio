export type Vec3 = readonly [number, number, number]
export type Edge = readonly [number, number]

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5))

/** Deterministic PRNG (mulberry32) so the network looks the same on every load. */
export function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Evenly spread `count` points over a sphere of `radius`. */
export function fibonacciSphere(count: number, radius: number): Vec3[] {
  if (count <= 0) return []
  if (count === 1) return [[0, radius, 0]]

  return Array.from({ length: count }, (_, i) => {
    const y = 1 - (i / (count - 1)) * 2
    const ringRadius = Math.sqrt(1 - y * y)
    const theta = GOLDEN_ANGLE * i
    return [Math.cos(theta) * ringRadius * radius, y * radius, Math.sin(theta) * ringRadius * radius] as const
  })
}

function squaredDistance(a: Vec3, b: Vec3): number {
  const dx = a[0] - b[0]
  const dy = a[1] - b[1]
  const dz = a[2] - b[2]
  return dx * dx + dy * dy + dz * dz
}

/** Undirected edges joining every node to its `neighbours` nearest nodes, without duplicates. */
export function buildNearestEdges(nodes: readonly Vec3[], neighbours: number): Edge[] {
  if (neighbours < 1 || nodes.length < 2) return []

  const seen = new Set<string>()
  const edges: Edge[] = []

  nodes.forEach((node, i) => {
    const nearest = nodes
      .map((other, j) => ({ j, distance: squaredDistance(node, other) }))
      .filter(({ j }) => j !== i)
      .sort((a, b) => a.distance - b.distance)
      .slice(0, neighbours)

    for (const { j } of nearest) {
      const low = Math.min(i, j)
      const high = Math.max(i, j)
      const key = `${low}:${high}`
      if (seen.has(key)) continue
      seen.add(key)
      edges.push([low, high])
    }
  })

  return edges
}
