import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  Group,
  LineBasicMaterial,
  LineSegments,
  Points,
  PointsMaterial,
  type Texture,
} from 'three'
import { buildNearestEdges, fibonacciSphere, type Edge, type Vec3 } from './geometry'
import type { CorePalette } from '@/lib/webgl/palette'

const NODE_COUNT = 110
const SHELL_RADIUS = 1.5
const NODE_JITTER = 0.09
const NEIGHBOURS = 3
const PULSE_COUNT = 36
const PULSE_MIN_SPEED = 0.45
const PULSE_SPEED_RANGE = 0.9
const LINE_OPACITY = 0.26
const NODE_SIZE = 0.07
const PULSE_SIZE = 0.13

interface Pulse {
  edge: number
  /** 0 → 1 along the edge, in the direction given by `forward`. */
  progress: number
  speed: number
  forward: boolean
}

export interface SynapseNetwork {
  group: Group
  update: (deltaSeconds: number, speedBoost: number) => void
  setOpacity: (opacity: number) => void
  dispose: () => void
}

function jitterNodes(nodes: Vec3[], random: () => number): Vec3[] {
  return nodes.map(([x, y, z]) => [
    x + (random() - 0.5) * 2 * NODE_JITTER,
    y + (random() - 0.5) * 2 * NODE_JITTER,
    z + (random() - 0.5) * 2 * NODE_JITTER,
  ] as const)
}

function buildAdjacency(nodeCount: number, edges: Edge[]): number[][] {
  const adjacency: number[][] = Array.from({ length: nodeCount }, () => [])
  edges.forEach(([a, b], index) => {
    adjacency[a].push(index)
    adjacency[b].push(index)
  })
  return adjacency
}

function heightTint(y: number, palette: CorePalette): Color {
  const t = (y / SHELL_RADIUS + 1) / 2
  return palette.cool.clone().lerp(palette.hot, Math.min(1, Math.max(0, t)))
}

/** Outer shell of nodes joined to their nearest neighbours, with light pulses hopping edge to edge. */
export function createSynapseNetwork(palette: CorePalette, glowTexture: Texture, random: () => number): SynapseNetwork {
  const nodes = jitterNodes(fibonacciSphere(NODE_COUNT, SHELL_RADIUS), random)
  const edges = buildNearestEdges(nodes, NEIGHBOURS)
  const adjacency = buildAdjacency(nodes.length, edges)

  const linePositions = new Float32Array(edges.length * 6)
  const lineColors = new Float32Array(edges.length * 6)
  edges.forEach(([a, b], i) => {
    linePositions.set([...nodes[a], ...nodes[b]], i * 6)
    const tintA = heightTint(nodes[a][1], palette)
    const tintB = heightTint(nodes[b][1], palette)
    lineColors.set([tintA.r, tintA.g, tintA.b, tintB.r, tintB.g, tintB.b], i * 6)
  })

  const lineGeometry = new BufferGeometry()
  lineGeometry.setAttribute('position', new BufferAttribute(linePositions, 3))
  lineGeometry.setAttribute('color', new BufferAttribute(lineColors, 3))
  const lineMaterial = new LineBasicMaterial({
    vertexColors: true, transparent: true, opacity: LINE_OPACITY, blending: AdditiveBlending, depthWrite: false,
  })

  const nodePositions = new Float32Array(nodes.flat())
  const nodeColors = new Float32Array(nodes.flatMap(([, y]) => heightTint(y, palette).toArray()))
  const nodeGeometry = new BufferGeometry()
  nodeGeometry.setAttribute('position', new BufferAttribute(nodePositions, 3))
  nodeGeometry.setAttribute('color', new BufferAttribute(nodeColors, 3))
  const nodeMaterial = new PointsMaterial({
    size: NODE_SIZE, map: glowTexture, vertexColors: true, transparent: true, blending: AdditiveBlending, depthWrite: false,
  })

  const pulses: Pulse[] = Array.from({ length: edges.length > 0 ? PULSE_COUNT : 0 }, () => ({
    edge: Math.floor(random() * edges.length),
    progress: random(),
    speed: PULSE_MIN_SPEED + random() * PULSE_SPEED_RANGE,
    forward: random() > 0.5,
  }))
  const pulsePositions = new Float32Array(pulses.length * 3)
  const pulseColors = new Float32Array(pulses.flatMap((_, i) => (i % 2 === 0 ? palette.hot : palette.cool).toArray()))
  const pulseGeometry = new BufferGeometry()
  pulseGeometry.setAttribute('position', new BufferAttribute(pulsePositions, 3))
  pulseGeometry.setAttribute('color', new BufferAttribute(pulseColors, 3))
  const pulseMaterial = new PointsMaterial({
    size: PULSE_SIZE, map: glowTexture, vertexColors: true, transparent: true, blending: AdditiveBlending, depthWrite: false,
  })

  const group = new Group()
  group.add(new LineSegments(lineGeometry, lineMaterial), new Points(nodeGeometry, nodeMaterial), new Points(pulseGeometry, pulseMaterial))

  // A pulse that reaches a node continues along a random edge leaving that node, so signals look like they propagate.
  function advancePulse(pulse: Pulse) {
    const [a, b] = edges[pulse.edge]
    const arrivedAt = pulse.forward ? b : a
    const options = adjacency[arrivedAt].filter((edgeIndex) => edgeIndex !== pulse.edge)
    const next = options.length > 0 ? options[Math.floor(random() * options.length)] : pulse.edge
    pulse.edge = next
    pulse.forward = edges[next][0] === arrivedAt
    pulse.progress = 0
  }

  function update(deltaSeconds: number, speedBoost: number) {
    pulses.forEach((pulse, i) => {
      pulse.progress += pulse.speed * deltaSeconds * speedBoost
      if (pulse.progress >= 1) advancePulse(pulse)

      const [a, b] = edges[pulse.edge]
      const [from, to] = pulse.forward ? [nodes[a], nodes[b]] : [nodes[b], nodes[a]]
      const t = pulse.progress
      pulsePositions.set([from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t, from[2] + (to[2] - from[2]) * t], i * 3)
    })
    pulseGeometry.attributes.position.needsUpdate = true
  }

  function setOpacity(opacity: number) {
    lineMaterial.opacity = LINE_OPACITY * opacity
    nodeMaterial.opacity = opacity
    pulseMaterial.opacity = opacity
  }

  return {
    group,
    update,
    setOpacity,
    dispose: () => {
      lineGeometry.dispose()
      lineMaterial.dispose()
      nodeGeometry.dispose()
      nodeMaterial.dispose()
      pulseGeometry.dispose()
      pulseMaterial.dispose()
    },
  }
}
