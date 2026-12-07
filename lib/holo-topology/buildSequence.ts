/** Seconds between successive tiers materialising. */
const TIER_STAGGER = 0.3
const TIER_FADE = 0.5
/** Nodes start dropping in shortly after their tier appears. */
const NODE_DELAY = 0.25
const NODE_DROP = 0.45
const EDGE_DRAW = 0.7

function smoothstep(edge0: number, edge1: number, value: number): number {
  const t = Math.min(1, Math.max(0, (value - edge0) / (edge1 - edge0)))
  return t * t * (3 - 2 * t)
}

function safeSeconds(seconds: number): number {
  return Number.isFinite(seconds) ? Math.max(0, seconds) : 0
}

/** 0 → 1 as tier `tierIndex` (0 = top) materialises. Tiers build from the bottom up. */
export function tierReveal(seconds: number, tierIndex: number, tierCount: number): number {
  const order = Math.max(0, tierCount - 1 - tierIndex)
  const start = order * TIER_STAGGER
  return smoothstep(start, start + TIER_FADE, safeSeconds(seconds))
}

/** 0 → 1 as the nodes on a tier drop into place, just after the tier itself. */
export function nodeReveal(seconds: number, tierIndex: number, tierCount: number): number {
  const order = Math.max(0, tierCount - 1 - tierIndex)
  const start = order * TIER_STAGGER + NODE_DELAY
  return smoothstep(start, start + NODE_DROP, safeSeconds(seconds))
}

/** When links start drawing: once every tier's nodes have landed. */
export function edgeDrawStart(tierCount: number): number {
  return Math.max(0, tierCount - 1) * TIER_STAGGER + NODE_DELAY + NODE_DROP
}

/** 0 → 1 as links draw themselves along their paths. */
export function edgeReveal(seconds: number, tierCount: number): number {
  const start = edgeDrawStart(tierCount)
  return smoothstep(start, start + EDGE_DRAW, safeSeconds(seconds))
}

/** Total length of the build-in sequence. */
export function buildDuration(tierCount: number): number {
  return edgeDrawStart(tierCount) + EDGE_DRAW
}
