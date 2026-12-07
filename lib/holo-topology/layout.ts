import type { TopoEdge, TopoNode } from '@/lib/projects'

/** Width (scene units) the columns are spread across. */
export const TIER_SPAN = 9
/** Vertical distance between stacked tiers. */
export const TIER_GAP = 3.1

export type Vec3 = readonly [number, number, number]

export interface HoloNode {
  id: string
  label: string
  sub: string
  accent: boolean
  tier: number
  position: Vec3
}

export interface HoloEdge {
  from: string
  to: string
  /** True when the edge links two different tiers. */
  crossTier: boolean
}

export interface HoloTier {
  index: number
  y: number
}

export interface HoloLayout {
  nodes: HoloNode[]
  edges: HoloEdge[]
  tiers: HoloTier[]
}

function round(value: number) {
  return Math.round(value * 1000) / 1000
}

/**
 * Turns a 2D topology (pixel `top`/`left`) into stacked 3D tiers: each distinct row becomes a tier
 * (first row on top), columns spread evenly across TIER_SPAN, centred on the origin.
 * Edges that reference unknown nodes are dropped.
 */
export function computeHoloLayout(nodes: readonly TopoNode[], edges: readonly TopoEdge[]): HoloLayout {
  if (nodes.length === 0) return { nodes: [], edges: [], tiers: [] }

  const rows = [...new Set(nodes.map((node) => node.top))].sort((a, b) => a - b)
  const centreOffset = (rows.length - 1) / 2
  const tiers = rows.map((_, index) => ({ index, y: round((centreOffset - index) * TIER_GAP) }))

  const lefts = nodes.map((node) => node.left)
  const minLeft = Math.min(...lefts)
  const leftRange = Math.max(...lefts) - minLeft

  const holoNodes = nodes.map((node) => {
    const tier = rows.indexOf(node.top)
    const x = leftRange === 0 ? 0 : ((node.left - minLeft) / leftRange - 0.5) * TIER_SPAN
    return {
      id: node.id,
      label: node.label,
      sub: node.sub,
      accent: Boolean(node.accent),
      tier,
      position: [round(x), tiers[tier].y, 0] as const,
    }
  })

  const tierById = new Map(holoNodes.map((node) => [node.id, node.tier]))
  const holoEdges = edges.flatMap((edge) => {
    const fromTier = tierById.get(edge.from)
    const toTier = tierById.get(edge.to)
    if (fromTier === undefined || toTier === undefined) return []
    return [{ from: edge.from, to: edge.to, crossTier: fromTier !== toTier }]
  })

  return { nodes: holoNodes, edges: holoEdges, tiers }
}

/** Ids of the nodes directly connected to `id`, including `id` itself. */
export function connectedIds(id: string, edges: readonly HoloEdge[]): Set<string> {
  const ids = new Set([id])
  for (const edge of edges) {
    if (edge.from === id) ids.add(edge.to)
    if (edge.to === id) ids.add(edge.from)
  }
  return ids
}
