import {
  AdditiveBlending,
  BufferGeometry,
  type Color,
  EllipseCurve,
  Group,
  Line,
  LineDashedMaterial,
  LineLoop,
  Vector3,
} from 'three'
import type { CorePalette } from '@/lib/webgl/palette'

const RING_SEGMENTS = 180

interface RingSpec {
  radius: number
  tilt: readonly [number, number, number]
  spin: number
  dash: number
  gap: number
  opacity: number
  tone: 'cool' | 'hot'
  /** Arc length in radians; omitted for a full ring. */
  arc?: number
}

const RINGS: readonly RingSpec[] = [
  { radius: 1.95, tilt: [1.25, 0.2, 0],    spin: 0.12,  dash: 0.05, gap: 0.06, opacity: 0.38, tone: 'cool' },
  { radius: 2.25, tilt: [1.45, -0.4, 0.3], spin: -0.07, dash: 0.18, gap: 0.12, opacity: 0.22, tone: 'cool' },
  { radius: 2.25, tilt: [1.45, -0.4, 0.3], spin: 0.32,  dash: 1,    gap: 0,    opacity: 0.75, tone: 'hot', arc: Math.PI * 0.45 },
  { radius: 2.55, tilt: [0.35, 1.2, 0],    spin: 0.05,  dash: 0.02, gap: 0.09, opacity: 0.3,  tone: 'hot' },
]

export interface HudRings {
  group: Group
  update: (deltaSeconds: number) => void
  setOpacity: (opacity: number) => void
  dispose: () => void
}

function ringPoints(spec: RingSpec): Vector3[] {
  const curve = new EllipseCurve(0, 0, spec.radius, spec.radius, 0, spec.arc ?? Math.PI * 2, false, 0)
  return curve.getPoints(RING_SEGMENTS).map(({ x, y }) => new Vector3(x, y, 0))
}

/** Tilted dashed orbit rings plus one bright rose arc that sweeps faster than the rest. */
export function createHudRings(palette: CorePalette): HudRings {
  const group = new Group()
  const spinners: Array<{ pivot: Group; spin: number }> = []
  const materials: Array<{ material: LineDashedMaterial; baseOpacity: number }> = []
  const geometries: BufferGeometry[] = []

  for (const spec of RINGS) {
    const color: Color = spec.tone === 'cool' ? palette.cool : palette.hot
    const geometry = new BufferGeometry().setFromPoints(ringPoints(spec))
    const material = new LineDashedMaterial({
      color, dashSize: spec.dash, gapSize: spec.gap, transparent: true, opacity: spec.opacity,
      blending: AdditiveBlending, depthWrite: false,
    })
    const line = spec.arc ? new Line(geometry, material) : new LineLoop(geometry, material)
    line.computeLineDistances()

    const tiltFrame = new Group()
    tiltFrame.rotation.set(...spec.tilt)
    const pivot = new Group()
    pivot.add(line)
    tiltFrame.add(pivot)
    group.add(tiltFrame)

    spinners.push({ pivot, spin: spec.spin })
    materials.push({ material, baseOpacity: spec.opacity })
    geometries.push(geometry)
  }

  return {
    group,
    update: (deltaSeconds) => {
      for (const { pivot, spin } of spinners) pivot.rotation.z += spin * deltaSeconds
    },
    setOpacity: (opacity) => {
      for (const { material, baseOpacity } of materials) material.opacity = baseOpacity * opacity
    },
    dispose: () => {
      geometries.forEach((geometry) => geometry.dispose())
      materials.forEach(({ material }) => material.dispose())
    },
  }
}
