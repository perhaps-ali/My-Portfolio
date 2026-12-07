import { AdditiveBlending, BufferAttribute, BufferGeometry, type Color, Points, PointsMaterial, type Texture } from 'three'
import { createSeededRandom } from '@/lib/neural-core/geometry'

const COUNT = 240
const MIN_RISE = 0.08
const RISE_RANGE = 0.22
const SEED = 99

export interface AmbientDust {
  points: Points
  update: (deltaSeconds: number) => void
  dispose: () => void
}

/** Fine particles slowly rising through the hologram's volume for a sense of depth. */
export function createAmbientDust(width: number, height: number, depth: number, color: Color, texture: Texture): AmbientDust {
  const random = createSeededRandom(SEED)
  const positions = new Float32Array(COUNT * 3)
  const speeds = new Float32Array(COUNT)
  const bottom = -height / 2

  for (let i = 0; i < COUNT; i++) {
    positions.set([(random() - 0.5) * width, bottom + random() * height, (random() - 0.5) * depth], i * 3)
    speeds[i] = MIN_RISE + random() * RISE_RANGE
  }

  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(positions, 3))
  const material = new PointsMaterial({
    size: 0.07, map: texture, color, transparent: true, opacity: 0.55, blending: AdditiveBlending, depthWrite: false,
  })

  return {
    points: new Points(geometry, material),
    update: (deltaSeconds) => {
      for (let i = 0; i < COUNT; i++) {
        const yIndex = i * 3 + 1
        positions[yIndex] += speeds[i] * deltaSeconds
        if (positions[yIndex] > bottom + height) positions[yIndex] = bottom
      }
      geometry.attributes.position.needsUpdate = true
    },
    dispose: () => {
      geometry.dispose()
      material.dispose()
    },
  }
}
