import type { HoloEdge, HoloLayout } from './layout'

export interface TraceHop {
  from: string
  to: string
}

/**
 * The order a request travels through the system: breadth-first along edge direction, starting from
 * nodes nothing points into (the entry points). Every edge appears once; edges unreachable from an
 * entry point are appended at the end so nothing is skipped.
 */
export function tracePath(layout: HoloLayout): TraceHop[] {
  const { nodes, edges } = layout
  if (nodes.length === 0 || edges.length === 0) return []

  const outgoing = new Map<string, HoloEdge[]>()
  const hasInbound = new Set<string>()
  for (const edge of edges) {
    outgoing.set(edge.from, [...(outgoing.get(edge.from) ?? []), edge])
    hasInbound.add(edge.to)
  }

  const entries = nodes.map((node) => node.id).filter((id) => !hasInbound.has(id) && outgoing.has(id))
  const queue = entries.length > 0 ? [...entries] : [edges[0].from]
  const visitedNodes = new Set(queue)
  const usedEdges = new Set<HoloEdge>()
  const hops: TraceHop[] = []

  while (queue.length > 0) {
    const current = queue.shift() as string
    for (const edge of outgoing.get(current) ?? []) {
      if (usedEdges.has(edge)) continue
      usedEdges.add(edge)
      hops.push({ from: edge.from, to: edge.to })
      if (!visitedNodes.has(edge.to)) {
        visitedNodes.add(edge.to)
        queue.push(edge.to)
      }
    }
  }

  for (const edge of edges) {
    if (!usedEdges.has(edge)) hops.push({ from: edge.from, to: edge.to })
  }
  return hops
}
