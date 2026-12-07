import {
  AdditiveBlending,
  BoxGeometry,
  BufferGeometry,
  type Curve,
  DoubleSide,
  EdgesGeometry,
  GridHelper,
  Group,
  Line,
  LineBasicMaterial,
  LineCurve3,
  LineSegments,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  QuadraticBezierCurve3,
  RingGeometry,
  Scene,
  Sprite,
  SpriteMaterial,
  Vector3,
  WebGLRenderer,
} from 'three'
import type { WebGLSceneController } from '@/hooks/useWebGLScene'
import { createGlowTexture } from '@/lib/neural-core/createGlowTexture'
import { readCorePalette } from '@/lib/webgl/palette'
import { buildDuration, edgeReveal, nodeReveal, tierReveal } from './buildSequence'
import { createAmbientDust } from './createAmbientDust'
import { createPacketTrails } from './createPacketTrails'
import { createSlabMaterial, type SlabMaterial } from './createSlabMaterial'
import { TIER_GAP, TIER_SPAN, connectedIds, type HoloLayout } from './layout'

const MAX_PIXEL_RATIO = 1.75
const FIELD_OF_VIEW = 30
const SLAB_WIDTH = TIER_SPAN + 2.6
const SLAB_DEPTH = 3.4
const NODE_SIZE = { width: 1.5, height: 0.34, depth: 0.95 }
const LABEL_LIFT = 0.62
const NODE_DROP_HEIGHT = 1.4
const CROSS_TIER_BULGE = 1.5
const CURVE_SEGMENTS = 40
const RIPPLE_SECONDS = 0.9
const RIPPLE_COOLDOWN = 0.45
const RIPPLE_GROWTH = 1.8
const TRACE_GLOW_SCALE = 1.4
const TRACE_POOL_SIZE = 16
/** How far the camera leans toward in-flight trace pulses (0 = ignore, 1 = centre on them). */
const TRACE_CHASE = 0.5
const TRACE_DISTANCE_SCALE = 0.82
const BASE_AZIMUTH = -0.3
const BASE_POLAR = 1.2
const DRIFT = 0.12
const POINTER_YAW = 0.22
const POINTER_PITCH = 0.06
const CAMERA_EASE = 2.5
const FIT_MARGIN = 0.8
const FOCUS_DISTANCE_SCALE = 0.5
/** Shifts the focused node left of centre so the inspector card (on the right) doesn't cover it. */
const FOCUS_SIDE_OFFSET = 1.7
const DRAG_RADIANS_PER_PX = 0.006
const MAX_DRAG_PITCH = 0.35
const MIN_POLAR = 0.55
const MAX_POLAR = 1.45
const INERTIA_DECAY = 3.5
const SCAN_PERIOD = 4.5
const SCAN_REACH = 0.55
const MAX_FRAME_SECONDS = 0.05

const OPACITY = {
  slab: 0.05,
  grid: 0.14,
  outline: 0.5,
  nodeFill: 0.16,
  glow: 0.55,
  edge: 0.6,
  edgeActive: 1,
  dimmed: 0.12,
  scan: 0.05,
}

export interface HoloPointer {
  x: number
  y: number
}

export interface HoloTopologyScene extends WebGLSceneController {
  setPointer: (pointer: HoloPointer | null) => void
  /** Lights up a node and its direct connections; null clears it. */
  setHighlight: (id: string | null) => void
  /** Flies the camera in to a node (null returns to the overview). */
  setFocus: (id: string | null) => void
  /** Rotates the hologram by a pointer drag of (dx, dy) pixels. */
  drag: (dx: number, dy: number) => void
  /** Ends a drag; the rotation keeps some momentum. */
  release: () => void
  /** HTML labels to keep pinned above their nodes, keyed by node id. */
  setLabelElements: (labels: Map<string, HTMLElement>) => void
  /**
   * Sends one bright pulse from → to over `seconds`, rippling the target on arrival. Works along an edge in
   * either direction, so responses can travel back up the edge their request came down.
   */
  traceHop: (from: string, to: string, seconds: number, phase: 'request' | 'response') => void
}

interface TierVisual {
  index: number
  group: Group
  materials: Array<{ material: { opacity: number }; base: number }>
}

interface NodeVisual {
  tier: number
  group: Group
  restY: number
  outline: LineBasicMaterial
  fill: MeshBasicMaterial
  glow: SpriteMaterial
  ring: MeshBasicMaterial
  rippleMesh: Mesh
  rippleStartedAt: number
  anchor: Vector3
}

interface EdgeVisual {
  from: string
  to: string
  curve: Curve<Vector3>
  material: LineBasicMaterial
  geometry: BufferGeometry
  pointCount: number
}

/** Builds the stacked-tier architecture hologram. Throws if WebGL cannot be initialised. */
export function createHoloTopologyScene(canvas: HTMLCanvasElement, layout: HoloLayout): HoloTopologyScene {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' })
  renderer.setClearColor(0x000000, 0)

  const scene = new Scene()
  const camera = new PerspectiveCamera(FIELD_OF_VIEW, 1, 0.1, 100)
  const palette = readCorePalette()
  const glowTexture = createGlowTexture()
  const disposables: Array<{ dispose: () => void }> = [glowTexture]
  const root = new Group()
  scene.add(root)
  const tierCount = layout.tiers.length
  const buildSeconds = buildDuration(tierCount)

  function track<T extends { dispose: () => void }>(item: T): T {
    disposables.push(item)
    return item
  }

  // Tiers: holographic glass slab, faint grid, bright outline.
  const slabs: SlabMaterial[] = []
  const tiers: TierVisual[] = layout.tiers.map((tier) => {
    const slabY = tier.y - NODE_SIZE.height / 2 - 0.02
    const group = new Group()
    group.position.y = slabY

    const slabMaterial = createSlabMaterial(palette.cool, palette.hot, OPACITY.slab)
    track(slabMaterial.material)
    slabs.push(slabMaterial)
    const slab = new Mesh(track(new PlaneGeometry(SLAB_WIDTH, SLAB_DEPTH)), slabMaterial.material)
    slab.rotation.x = -Math.PI / 2

    const grid = new GridHelper(SLAB_WIDTH, 22, palette.cool, palette.cool)
    grid.scale.z = SLAB_DEPTH / SLAB_WIDTH
    const gridMaterial = grid.material as LineBasicMaterial
    gridMaterial.transparent = true
    gridMaterial.depthWrite = false
    track(grid.geometry)
    track(gridMaterial)

    const outlineMaterial = track(new LineBasicMaterial({ color: palette.cool, transparent: true, opacity: OPACITY.outline }))
    const outline = new LineSegments(track(new EdgesGeometry(track(new BoxGeometry(SLAB_WIDTH, 0.01, SLAB_DEPTH)))), outlineMaterial)

    group.add(slab, grid, outline)
    root.add(group)
    return {
      index: tier.index,
      group,
      materials: [
        { material: slabMaterial, base: OPACITY.slab },
        { material: gridMaterial, base: OPACITY.grid },
        { material: outlineMaterial, base: OPACITY.outline },
      ],
    }
  })

  // Nodes: glassy block, glowing edges, soft halo.
  const nodeBox = track(new BoxGeometry(NODE_SIZE.width, NODE_SIZE.height, NODE_SIZE.depth))
  const nodeEdges = track(new EdgesGeometry(nodeBox))
  const ringGeometry = track(new RingGeometry(0.62, 0.7, 48))
  const nodes = new Map<string, NodeVisual>()
  for (const node of layout.nodes) {
    const color = node.accent ? palette.hot : palette.cool
    const fill = track(new MeshBasicMaterial({ color, transparent: true, opacity: OPACITY.nodeFill, depthWrite: false }))
    const outline = track(new LineBasicMaterial({ color, transparent: true, opacity: 1 }))
    const glow = track(new SpriteMaterial({ map: glowTexture, color, transparent: true, opacity: OPACITY.glow, blending: AdditiveBlending, depthWrite: false }))

    const [x, y, z] = node.position
    const halo = new Sprite(glow)
    halo.scale.setScalar(1.9)
    halo.position.y = 0.05
    const ring = track(new MeshBasicMaterial({ color: palette.hot, transparent: true, opacity: 0, side: DoubleSide, blending: AdditiveBlending, depthWrite: false }))
    const rippleMesh = new Mesh(ringGeometry, ring)
    rippleMesh.rotation.x = -Math.PI / 2
    rippleMesh.position.y = NODE_SIZE.height / 2 + 0.02
    rippleMesh.visible = false

    const group = new Group()
    group.add(new Mesh(nodeBox, fill), new LineSegments(nodeEdges, outline), halo, rippleMesh)
    group.position.set(x, y, z)
    root.add(group)

    nodes.set(node.id, {
      tier: node.tier, group, restY: y, outline, fill, glow, ring, rippleMesh, rippleStartedAt: -Infinity,
      anchor: new Vector3(x, y + LABEL_LIFT, z),
    })
  }

  // Edges: straight along a tier, arcing toward the viewer between tiers.
  const positionById = new Map(layout.nodes.map((node) => [node.id, new Vector3(...node.position)]))
  const edges: EdgeVisual[] = layout.edges.flatMap((edge) => {
    const start = positionById.get(edge.from)
    const end = positionById.get(edge.to)
    if (!start || !end) return []
    const curve: Curve<Vector3> = edge.crossTier
      ? new QuadraticBezierCurve3(start, start.clone().lerp(end, 0.5).add(new Vector3(0, 0, CROSS_TIER_BULGE)), end)
      : new LineCurve3(start, end)
    const points = curve.getPoints(CURVE_SEGMENTS)
    const geometry = track(new BufferGeometry().setFromPoints(points))
    const material = track(new LineBasicMaterial({ color: palette.cool, transparent: true, opacity: OPACITY.edge }))
    root.add(new Line(geometry, material))
    return [{ from: edge.from, to: edge.to, curve, material, geometry, pointCount: points.length }]
  })

  // Packets with comet tails flowing along every edge.
  const packets = track(createPacketTrails(edges.map((edge) => edge.curve), palette.hot, glowTexture))
  root.add(packets.points)

  // Pool of bright pulses used by traceHop; several fly at once when a request fans out.
  interface Pulse {
    sprite: Sprite
    material: SpriteMaterial
    curve: Curve<Vector3> | null
    reverse: boolean
    to: string
    startedAt: number
    seconds: number
  }
  const pulses: Pulse[] = Array.from({ length: TRACE_POOL_SIZE }, () => {
    const material = track(new SpriteMaterial({ map: glowTexture, transparent: true, blending: AdditiveBlending, depthWrite: false }))
    const sprite = new Sprite(material)
    sprite.scale.setScalar(TRACE_GLOW_SCALE)
    sprite.visible = false
    root.add(sprite)
    return { sprite, material, curve: null, reverse: false, to: '', startedAt: 0, seconds: 0 }
  })
  const chasePoint = new Vector3()

  // Scan plane sweeping up through the tiers.
  const tierExtent = Math.max(0, tierCount - 1) * TIER_GAP
  const scanBottom = -tierExtent / 2 - 0.8
  const scanTop = tierExtent / 2 + 0.8
  const scanMaterial = track(new MeshBasicMaterial({ color: palette.hot, transparent: true, opacity: OPACITY.scan, side: DoubleSide, blending: AdditiveBlending, depthWrite: false }))
  const scanPlane = new Mesh(track(new PlaneGeometry(SLAB_WIDTH + 0.6, SLAB_DEPTH + 0.6)), scanMaterial)
  scanPlane.rotation.x = -Math.PI / 2
  const scanEdgeMaterial = track(new LineBasicMaterial({ color: palette.hot, transparent: true, opacity: 0.55 }))
  const scanEdge = new LineSegments(track(new EdgesGeometry(track(new BoxGeometry(SLAB_WIDTH + 0.6, 0.01, SLAB_DEPTH + 0.6)))), scanEdgeMaterial)
  const scanGroup = new Group()
  scanGroup.add(scanPlane, scanEdge)
  root.add(scanGroup)

  const boundingRadius = Math.hypot(SLAB_WIDTH / 2, tierExtent / 2 + 1, SLAB_DEPTH / 2)

  const dust = track(createAmbientDust(SLAB_WIDTH + 2, tierExtent + 3, SLAB_DEPTH + 2, palette.cool, glowTexture))
  root.add(dust.points)

  let labels = new Map<string, HTMLElement>()
  let pointer: HoloPointer | null = null
  let highlightId: string | null = null
  let focusId: string | null = null
  let azimuth = BASE_AZIMUTH
  let polar = BASE_POLAR
  let dragYaw = 0
  let dragPitch = 0
  let yawVelocity = 0
  let isDragging = false
  let lastDragAt = 0
  let fitDistance = 0
  let distance = 0
  const lookTarget = new Vector3()
  const desiredTarget = new Vector3()
  let elapsed = 0
  let buildElapsed = 0
  let lastFrame = 0
  let running = false
  let animated = true
  let width = 1
  let height = 1

  function applyBuild() {
    const t = animated ? buildElapsed : buildSeconds
    for (const tier of tiers) {
      const reveal = tierReveal(t, tier.index, tierCount)
      tier.group.visible = reveal > 0.001
      tier.group.scale.set(0.85 + 0.15 * reveal, 1, 0.85 + 0.15 * reveal)
      for (const { material, base } of tier.materials) material.opacity = base * reveal
    }
    for (const node of nodes.values()) {
      const reveal = nodeReveal(t, node.tier, tierCount)
      node.group.visible = reveal > 0.001
      node.group.position.y = node.restY + (1 - reveal) * NODE_DROP_HEIGHT
    }
    const drawn = edgeReveal(t, tierCount)
    for (const edge of edges) edge.geometry.setDrawRange(0, Math.ceil(edge.pointCount * drawn))
    packets.setOpacity(drawn)
  }

  function ripple(id: string, force = false) {
    const node = nodes.get(id)
    if (!node || !animated) return
    if (!force && elapsed - node.rippleStartedAt < RIPPLE_COOLDOWN) return
    node.rippleStartedAt = elapsed
  }

  function updateRipples() {
    for (const node of nodes.values()) {
      const age = (elapsed - node.rippleStartedAt) / RIPPLE_SECONDS
      const isActive = age >= 0 && age < 1
      node.rippleMesh.visible = isActive
      if (!isActive) continue
      node.rippleMesh.scale.setScalar(1 + age * RIPPLE_GROWTH)
      node.ring.opacity = (1 - age) * 0.85
    }
  }

  function updateTrace() {
    for (const pulse of pulses) {
      if (!pulse.curve) continue
      const progress = (elapsed - pulse.startedAt) / pulse.seconds
      if (progress >= 1) {
        ripple(pulse.to, true)
        pulse.curve = null
        pulse.sprite.visible = false
        continue
      }
      pulse.sprite.visible = true
      pulse.curve.getPoint(pulse.reverse ? 1 - progress : progress, pulse.sprite.position)
    }
  }

  /** Midpoint of every in-flight pulse, or null when nothing is tracing. */
  function activePulseCentre(): Vector3 | null {
    let count = 0
    chasePoint.set(0, 0, 0)
    for (const pulse of pulses) {
      if (!pulse.curve) continue
      chasePoint.add(pulse.sprite.position)
      count++
    }
    return count === 0 ? null : chasePoint.divideScalar(count)
  }

  function applyHighlight() {
    const active = highlightId ? connectedIds(highlightId, layout.edges) : null
    for (const [id, node] of nodes) {
      const dimmed = active !== null && !active.has(id)
      node.outline.opacity = dimmed ? OPACITY.dimmed : 1
      node.fill.opacity = id === highlightId ? 0.4 : OPACITY.nodeFill
    }
    for (const edge of edges) {
      const isActive = highlightId !== null && (edge.from === highlightId || edge.to === highlightId)
      edge.material.color.copy(isActive ? palette.hot : palette.cool)
      edge.material.opacity = isActive ? OPACITY.edgeActive : active ? OPACITY.dimmed : OPACITY.edge
    }
  }

  function applyScan() {
    const scanY = animated ? scanBottom + ((elapsed % SCAN_PERIOD) / SCAN_PERIOD) * (scanTop - scanBottom) : scanBottom
    scanGroup.position.y = scanY
    scanGroup.visible = animated && buildElapsed >= buildSeconds
    const active = highlightId ? connectedIds(highlightId, layout.edges) : null
    for (const [id, node] of nodes) {
      const offset = (node.restY - scanY) / SCAN_REACH
      const flare = scanGroup.visible ? Math.exp(-offset * offset) : 0
      const base = active !== null && !active.has(id) ? 0.1 : id === highlightId ? 1 : OPACITY.glow
      node.glow.opacity = Math.min(1, base + flare * 0.6)
    }
  }

  function placeCamera() {
    camera.position.setFromSphericalCoords(distance, polar, azimuth).add(lookTarget)
    camera.lookAt(lookTarget)
  }

  function updatePackets() {
    const built = buildElapsed >= buildSeconds
    packets.update(elapsed, (edgeIndex) => {
      if (built) ripple(edges[edgeIndex].to)
    })
  }

  function updateLabels() {
    const projected = new Vector3()
    for (const [id, element] of labels) {
      const node = nodes.get(id)
      if (!node) continue
      projected.set(node.anchor.x, node.group.position.y + LABEL_LIFT, node.anchor.z).project(camera)
      const x = ((projected.x + 1) / 2) * width
      const y = ((1 - projected.y) / 2) * height
      element.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -100%)`
      element.style.opacity = node.group.visible && projected.z < 1 ? '1' : '0'
    }
  }

  function render() {
    applyBuild()
    applyScan()
    placeCamera()
    updatePackets()
    updateRipples()
    updateTrace()
    for (const slab of slabs) slab.setTime(elapsed)
    renderer.render(scene, camera)
    updateLabels()
  }

  // Jump the camera straight to its target (used when not animating).
  function settleCamera() {
    azimuth = BASE_AZIMUTH + dragYaw
    polar = MathUtils.clamp(BASE_POLAR + dragPitch, MIN_POLAR, MAX_POLAR)
    distance = focusId ? fitDistance * FOCUS_DISTANCE_SCALE : fitDistance
    lookLerp(1)
  }

  function lookLerp(amount: number) {
    const focused = focusId ? nodes.get(focusId) : undefined
    if (focused) {
      // Camera-right in world space for the current orbit angle; moving the target that way pushes the node left.
      desiredTarget.set(
        focused.anchor.x + Math.cos(azimuth) * FOCUS_SIDE_OFFSET,
        focused.restY,
        focused.anchor.z - Math.sin(azimuth) * FOCUS_SIDE_OFFSET,
      )
    } else {
      const centre = activePulseCentre()
      if (centre) desiredTarget.copy(centre).multiplyScalar(TRACE_CHASE)
      else desiredTarget.set(0, 0, 0)
    }
    lookTarget.lerp(desiredTarget, amount)
  }

  function step(deltaSeconds: number) {
    elapsed += deltaSeconds
    buildElapsed += deltaSeconds
    dust.update(deltaSeconds)

    if (!isDragging && Math.abs(yawVelocity) > 0.0001) {
      dragYaw += yawVelocity * deltaSeconds
      yawVelocity *= Math.exp(-INERTIA_DECAY * deltaSeconds)
    }

    const ease = Math.min(1, deltaSeconds * CAMERA_EASE)
    const drift = focusId ? 0 : Math.sin(elapsed * 0.12) * DRIFT
    const targetAzimuth = BASE_AZIMUTH + dragYaw + drift + (pointer && !isDragging ? pointer.x * POINTER_YAW : 0)
    const targetPolar = MathUtils.clamp(BASE_POLAR + dragPitch + (pointer && !isDragging ? -pointer.y * POINTER_PITCH : 0), MIN_POLAR, MAX_POLAR)
    const isTracing = pulses.some((pulse) => pulse.curve !== null)
    const targetDistance = focusId
      ? fitDistance * FOCUS_DISTANCE_SCALE
      : isTracing ? fitDistance * TRACE_DISTANCE_SCALE : fitDistance
    azimuth += (targetAzimuth - azimuth) * ease
    polar += (targetPolar - polar) * ease
    distance += (targetDistance - distance) * ease
    lookLerp(ease)
    render()
  }

  function onFrame(now: number) {
    const deltaSeconds = lastFrame === 0 ? 0 : Math.min((now - lastFrame) / 1000, MAX_FRAME_SECONDS)
    lastFrame = now
    step(deltaSeconds)
  }

  function renderIfIdle() {
    if (running) return
    settleCamera()
    render()
  }

  return {
    start: () => {
      if (running) return
      running = true
      lastFrame = 0
      renderer.setAnimationLoop(onFrame)
    },
    stop: () => {
      running = false
      renderer.setAnimationLoop(null)
    },
    renderOnce: () => {
      animated = false
      renderIfIdle()
    },
    resize: (nextWidth, nextHeight) => {
      if (nextWidth <= 0 || nextHeight <= 0) return
      width = nextWidth
      height = nextHeight
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO))
      renderer.setSize(width, height, false)
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      const halfVertical = MathUtils.degToRad(FIELD_OF_VIEW / 2)
      const halfHorizontal = Math.atan(Math.tan(halfVertical) * camera.aspect)
      fitDistance = (boundingRadius / Math.sin(Math.min(halfVertical, halfHorizontal))) * FIT_MARGIN
      if (distance === 0) distance = fitDistance
      renderIfIdle()
    },
    setPointer: (next) => {
      pointer = next
    },
    setHighlight: (id) => {
      highlightId = id
      applyHighlight()
      renderIfIdle()
    },
    setFocus: (id) => {
      focusId = id && nodes.has(id) ? id : null
      renderIfIdle()
    },
    drag: (dx, dy) => {
      const now = performance.now()
      const seconds = Math.max(0.008, (now - (lastDragAt || now)) / 1000)
      const deltaYaw = -dx * DRAG_RADIANS_PER_PX
      isDragging = true
      lastDragAt = now
      dragYaw += deltaYaw
      dragPitch = MathUtils.clamp(dragPitch - dy * DRAG_RADIANS_PER_PX * 0.5, -MAX_DRAG_PITCH, MAX_DRAG_PITCH)
      yawVelocity = deltaYaw / seconds
      renderIfIdle()
    },
    release: () => {
      isDragging = false
      lastDragAt = 0
      if (!animated) yawVelocity = 0
    },
    traceHop: (from, to, seconds, phase) => {
      const forward = edges.find((candidate) => candidate.from === from && candidate.to === to)
      const backward = forward ? undefined : edges.find((candidate) => candidate.from === to && candidate.to === from)
      const edge = forward ?? backward
      if (!edge || seconds <= 0 || !animated) return

      const pulse = pulses.find((candidate) => candidate.curve === null)
      if (!pulse) return
      pulse.material.color.copy(phase === 'request' ? palette.flare : palette.cool)
      Object.assign(pulse, { curve: edge.curve, reverse: Boolean(backward), to, startedAt: elapsed, seconds })
    },
    setLabelElements: (next) => {
      labels = next
      renderIfIdle()
    },
    dispose: () => {
      renderer.setAnimationLoop(null)
      disposables.forEach((item) => item.dispose())
      renderer.dispose()
    },
  }
}
