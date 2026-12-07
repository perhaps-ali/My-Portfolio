import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  type Color,
  type Curve,
  Points,
  PointsMaterial,
  type Texture,
  Vector3,
} from 'three'

const PACKETS_PER_EDGE = 2
const TRAIL_SAMPLES = 5
const TRAIL_GAP = 0.028
const SPEED = 0.32
const SIZE = 0.42

export interface PacketTrails {
  points: Points
  /** Advances every packet; `onArrive` fires with the edge index each time a packet reaches its target. */
  update: (elapsedSeconds: number, onArrive: (edgeIndex: number) => void) => void
  setOpacity: (opacity: number) => void
  dispose: () => void
}

/** Light packets flowing along each edge, each with a fading comet tail. */
export function createPacketTrails(curves: ReadonlyArray<Curve<Vector3>>, color: Color, texture: Texture): PacketTrails {
  const packetCount = curves.length * PACKETS_PER_EDGE
  const positions = new Float32Array(packetCount * TRAIL_SAMPLES * 3)
  const colors = new Float32Array(packetCount * TRAIL_SAMPLES * 3)
  for (let packet = 0; packet < packetCount; packet++) {
    for (let sample = 0; sample < TRAIL_SAMPLES; sample++) {
      // Additive blending: darker colour reads as a fainter tail.
      const falloff = (1 - sample / TRAIL_SAMPLES) ** 1.6
      colors.set([color.r * falloff, color.g * falloff, color.b * falloff], (packet * TRAIL_SAMPLES + sample) * 3)
    }
  }

  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(positions, 3))
  geometry.setAttribute('color', new BufferAttribute(colors, 3))
  const material = new PointsMaterial({
    size: SIZE, map: texture, vertexColors: true, transparent: true, blending: AdditiveBlending, depthWrite: false,
  })

  const previousHead = new Float32Array(packetCount).fill(-1)
  const point = new Vector3()

  return {
    points: new Points(geometry, material),
    update: (elapsedSeconds, onArrive) => {
      curves.forEach((curve, edgeIndex) => {
        for (let k = 0; k < PACKETS_PER_EDGE; k++) {
          const packet = edgeIndex * PACKETS_PER_EDGE + k
          const head = (elapsedSeconds * SPEED + k / PACKETS_PER_EDGE + edgeIndex * 0.13) % 1
          if (previousHead[packet] >= 0 && head < previousHead[packet]) onArrive(edgeIndex)
          previousHead[packet] = head

          for (let sample = 0; sample < TRAIL_SAMPLES; sample++) {
            curve.getPoint(Math.max(0, head - sample * TRAIL_GAP), point)
            positions.set([point.x, point.y, point.z], (packet * TRAIL_SAMPLES + sample) * 3)
          }
        }
      })
      geometry.attributes.position.needsUpdate = true
    },
    setOpacity: (opacity) => {
      material.opacity = opacity
    },
    dispose: () => {
      geometry.dispose()
      material.dispose()
    },
  }
}
