import { AdditiveBlending, BufferAttribute, BufferGeometry, Points, ShaderMaterial, Vector3 } from 'three'
import { fibonacciSphere } from './geometry'
import type { CorePalette } from '@/lib/webgl/palette'
import { CORE_FRAGMENT_SHADER, CORE_VERTEX_SHADER } from './shaders'

const SHELL_SHARE = 0.82
const SHELL_JITTER = 0.07
const INNER_MAX_RADIUS = 0.8
const POINT_SIZE = 26

export interface CoreUniforms {
  [name: string]: { value: unknown }
  uTime: { value: number }
  uPixelRatio: { value: number }
  uSize: { value: number }
  uPointer: { value: Vector3 }
  uPointerStrength: { value: number }
  uPulse: { value: number }
  uDissolve: { value: number }
}

export interface CoreParticles {
  points: Points
  uniforms: CoreUniforms
  dispose: () => void
}

/** Dense shell of particles plus a dimmer inner volume, animated entirely on the GPU. */
export function createCoreParticles(count: number, palette: CorePalette, random: () => number): CoreParticles {
  const shellCount = Math.round(count * SHELL_SHARE)
  const positions = new Float32Array(count * 3)
  const randoms = new Float32Array(count)

  fibonacciSphere(shellCount, 1).forEach(([x, y, z], i) => {
    const scale = 1 + (random() - 0.5) * 2 * SHELL_JITTER
    positions.set([x * scale, y * scale, z * scale], i * 3)
  })

  for (let i = shellCount; i < count; i++) {
    const theta = random() * Math.PI * 2
    const phi = Math.acos(2 * random() - 1)
    const radius = Math.cbrt(random()) * INNER_MAX_RADIUS
    positions.set(
      [radius * Math.sin(phi) * Math.cos(theta), radius * Math.cos(phi), radius * Math.sin(phi) * Math.sin(theta)],
      i * 3,
    )
  }

  for (let i = 0; i < count; i++) randoms[i] = random()

  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(positions, 3))
  geometry.setAttribute('aRandom', new BufferAttribute(randoms, 1))

  const uniforms: CoreUniforms = {
    uTime: { value: 0 },
    uPixelRatio: { value: 1 },
    uSize: { value: POINT_SIZE },
    uPointer: { value: new Vector3(99, 99, 0) },
    uPointerStrength: { value: 0 },
    uPulse: { value: 0 },
    uDissolve: { value: 0 },
    uColorCool: { value: palette.cool },
    uColorHot: { value: palette.hot },
    uColorFlare: { value: palette.flare },
  }

  const material = new ShaderMaterial({
    vertexShader: CORE_VERTEX_SHADER,
    fragmentShader: CORE_FRAGMENT_SHADER,
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  })

  return {
    points: new Points(geometry, material),
    uniforms,
    dispose: () => {
      geometry.dispose()
      material.dispose()
    },
  }
}
