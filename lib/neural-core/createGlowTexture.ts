import { CanvasTexture } from 'three'

const TEXTURE_SIZE = 64

/** Soft white radial dot used as the sprite for network nodes and pulses. */
export function createGlowTexture(): CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = TEXTURE_SIZE
  canvas.height = TEXTURE_SIZE

  const context = canvas.getContext('2d')
  if (!context) throw new Error('2D canvas context unavailable for glow texture')

  const centre = TEXTURE_SIZE / 2
  const gradient = context.createRadialGradient(centre, centre, 0, centre, centre, centre)
  gradient.addColorStop(0, 'rgba(255,255,255,1)')
  gradient.addColorStop(0.25, 'rgba(255,255,255,0.75)')
  gradient.addColorStop(1, 'rgba(255,255,255,0)')
  context.fillStyle = gradient
  context.fillRect(0, 0, TEXTURE_SIZE, TEXTURE_SIZE)

  return new CanvasTexture(canvas)
}
