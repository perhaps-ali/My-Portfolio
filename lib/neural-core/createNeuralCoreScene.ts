import { Group, MathUtils, PerspectiveCamera, Scene, WebGLRenderer } from 'three'
import { createCoreParticles } from './createCoreParticles'
import { createGlowTexture } from './createGlowTexture'
import { createHudRings } from './createHudRings'
import { createSynapseNetwork } from './createSynapseNetwork'
import { createSeededRandom } from './geometry'
import { readCorePalette } from '@/lib/webgl/palette'
import { scrollChoreography } from './scrollChoreography'

const MAX_PIXEL_RATIO = 1.75
const FIELD_OF_VIEW = 35
const CAMERA_DISTANCE = 8
/** Radius (scene units) the core should fill its anchor to: the synapse shell plus the inner HUD rings. */
const CORE_VISUAL_RADIUS = 2.1
const MAX_FRAME_SECONDS = 0.05
const SPIN_SPEED = 0.09
const TILT_RANGE_Y = 0.4
const TILT_RANGE_X = 0.28
const TILT_EASE = 3
const POINTER_EASE = 4
const SCROLL_EASE = 6
const PULSE_SECONDS = 1.4
const PULSE_SPEED_BOOST = 3.5
const STATIC_FRAME_TIME = 4
const NETWORK_SEED = 2026

export interface NormalizedPointer {
  /** -1 (left) … 1 (right) */
  x: number
  /** -1 (bottom) … 1 (top) */
  y: number
}

/** Where the core sits before the scroll choreography moves it, in fractions of the canvas. */
export interface CoreAnchor {
  /** 0 (left) … 1 (right) */
  x: number
  /** 0 (top) … 1 (bottom) */
  y: number
  /** Core diameter as a fraction of the canvas height. */
  diameter: number
}

const DEFAULT_ANCHOR: CoreAnchor = { x: 0.5, y: 0.5, diameter: 0.6 }

export interface NeuralCoreScene {
  start: () => void
  stop: () => void
  /** Draw a single still frame (used when the visitor prefers reduced motion). */
  renderOnce: () => void
  resize: (width: number, height: number) => void
  setPointer: (pointer: NormalizedPointer | null) => void
  setAnchor: (anchor: CoreAnchor) => void
  /** Pinned-stage scroll progress, 0–1; drives travel, growth, burst and fade. */
  setScrollProgress: (progress: number) => void
  pulse: () => void
  dispose: () => void
}

export interface NeuralCoreOptions {
  particleCount: number
}

/** Builds the WebGL neural core. Throws if WebGL cannot be initialised. */
export function createNeuralCoreScene(canvas: HTMLCanvasElement, { particleCount }: NeuralCoreOptions): NeuralCoreScene {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'high-performance' })
  renderer.setClearColor(0x000000, 0)

  const scene = new Scene()
  const camera = new PerspectiveCamera(FIELD_OF_VIEW, 1, 0.1, 50)

  const random = createSeededRandom(NETWORK_SEED)
  const palette = readCorePalette()
  const glowTexture = createGlowTexture()
  const core = createCoreParticles(particleCount, palette, random)
  const network = createSynapseNetwork(palette, glowTexture, random)
  const rings = createHudRings(palette)

  const spinGroup = new Group()
  spinGroup.add(core.points, network.group)
  const tiltGroup = new Group()
  tiltGroup.add(spinGroup, rings.group)
  const placementGroup = new Group()
  placementGroup.add(tiltGroup)
  scene.add(placementGroup)
  camera.position.z = CAMERA_DISTANCE

  let pointer: NormalizedPointer | null = null
  let pointerStrength = 0
  let anchor = DEFAULT_ANCHOR
  let scrollTarget = 0
  let scrollCurrent = 0
  let appliedFade = -1
  let pulseStartedAt: number | null = null
  let elapsed = 0
  let lastFrame = 0
  let running = false

  function halfHeightAtOrigin() {
    return Math.tan(MathUtils.degToRad(FIELD_OF_VIEW / 2)) * camera.position.z
  }

  function step(deltaSeconds: number) {
    elapsed += deltaSeconds
    core.uniforms.uTime.value = elapsed

    spinGroup.rotation.y += SPIN_SPEED * deltaSeconds
    spinGroup.rotation.x = Math.sin(elapsed * 0.13) * 0.12

    const tiltEase = Math.min(1, deltaSeconds * TILT_EASE)
    const targetTiltY = pointer ? pointer.x * TILT_RANGE_Y : 0
    const targetTiltX = pointer ? -pointer.y * TILT_RANGE_X : 0
    tiltGroup.rotation.y += (targetTiltY - tiltGroup.rotation.y) * tiltEase
    tiltGroup.rotation.x += (targetTiltX - tiltGroup.rotation.x) * tiltEase

    pointerStrength += ((pointer ? 1 : 0) - pointerStrength) * Math.min(1, deltaSeconds * POINTER_EASE)
    core.uniforms.uPointerStrength.value = pointerStrength
    if (pointer) {
      const halfHeight = halfHeightAtOrigin()
      core.uniforms.uPointer.value.set(pointer.x * halfHeight * camera.aspect, pointer.y * halfHeight, 0)
    }

    let speedBoost = 1
    if (pulseStartedAt !== null) {
      const progress = (elapsed - pulseStartedAt) / PULSE_SECONDS
      if (progress >= 1) {
        pulseStartedAt = null
        core.uniforms.uPulse.value = 0
      } else {
        core.uniforms.uPulse.value = progress
        speedBoost += PULSE_SPEED_BOOST * (1 - progress)
      }
    }

    scrollCurrent += (scrollTarget - scrollCurrent) * (deltaSeconds === 0 ? 1 : Math.min(1, deltaSeconds * SCROLL_EASE))
    applyChoreography()

    network.update(deltaSeconds, speedBoost)
    rings.update(deltaSeconds)
    renderer.render(scene, camera)
  }

  function applyChoreography() {
    const frame = scrollChoreography(scrollCurrent)
    const halfHeight = halfHeightAtOrigin()
    const halfWidth = halfHeight * camera.aspect
    const anchorX = (anchor.x * 2 - 1) * halfWidth
    const anchorY = -(anchor.y * 2 - 1) * halfHeight
    const anchorScale = (anchor.diameter * halfHeight) / CORE_VISUAL_RADIUS

    placementGroup.position.set(anchorX * (1 - frame.travel), anchorY * (1 - frame.travel), 0)
    placementGroup.scale.setScalar(anchorScale * frame.scale)

    core.uniforms.uDissolve.value = frame.dissolve
    network.setOpacity(1 - frame.dissolve)
    rings.setOpacity(1 - frame.dissolve)

    if (Math.abs(frame.fade - appliedFade) > 0.001) {
      appliedFade = frame.fade
      canvas.style.opacity = String(frame.fade)
    }
  }

  function onFrame(now: number) {
    const deltaSeconds = lastFrame === 0 ? 0 : Math.min((now - lastFrame) / 1000, MAX_FRAME_SECONDS)
    lastFrame = now
    step(deltaSeconds)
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
      elapsed = STATIC_FRAME_TIME
      step(0)
    },
    resize: (width, height) => {
      if (width <= 0 || height <= 0) return
      const pixelRatio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO)
      renderer.setPixelRatio(pixelRatio)
      renderer.setSize(width, height, false)
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      core.uniforms.uPixelRatio.value = pixelRatio
      applyChoreography()
      if (!running) renderer.render(scene, camera)
    },
    setPointer: (next) => {
      pointer = next
    },
    setAnchor: (next) => {
      anchor = next
      applyChoreography()
    },
    setScrollProgress: (progress) => {
      scrollTarget = MathUtils.clamp(Number.isFinite(progress) ? progress : 0, 0, 1)
    },
    pulse: () => {
      pulseStartedAt = elapsed
    },
    dispose: () => {
      renderer.setAnimationLoop(null)
      core.dispose()
      network.dispose()
      rings.dispose()
      glowTexture.dispose()
      renderer.dispose()
    },
  }
}
