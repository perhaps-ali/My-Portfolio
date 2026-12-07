'use client'
import { useRef } from 'react'
import { useWebGLScene, type SceneAttach } from '@/hooks/useWebGLScene'
import { createNeuralCoreScene, type CoreAnchor, type NeuralCoreScene } from '@/lib/neural-core/createNeuralCoreScene'
import { pickParticleBudget } from '@/lib/neural-core/particleBudget'

const POINTER_OVERSHOOT = 1.5
/** Used when no visible `[data-core-anchor]` exists, e.g. on small screens where the anchor column is hidden. */
const FALLBACK_ANCHOR: CoreAnchor = { x: 0.5, y: 0.34, diameter: 0.42 }

function clamp(value: number, limit: number) {
  return Math.max(-limit, Math.min(limit, value))
}

function createScene(canvas: HTMLCanvasElement): NeuralCoreScene {
  return createNeuralCoreScene(canvas, {
    particleCount: pickParticleBudget({
      viewportWidth: window.innerWidth,
      hardwareConcurrency: navigator.hardwareConcurrency,
    }),
  })
}

function measureAnchor(anchorElement: Element | null, container: HTMLElement): CoreAnchor {
  const canvasRect = container.getBoundingClientRect()
  const rect = anchorElement?.getBoundingClientRect()
  if (!rect || rect.width === 0 || canvasRect.height === 0) return FALLBACK_ANCHOR
  return {
    x: (rect.left + rect.width / 2 - canvasRect.left) / canvasRect.width,
    y: (rect.top + rect.height / 2 - canvasRect.top) / canvasRect.height,
    diameter: rect.width / canvasRect.height,
  }
}

// The core lives in a pinned scroll stage: progress through the stage drives its travel, growth and burst.
const attachInteractions: SceneAttach<NeuralCoreScene> = (scene, container) => {
  const stage = container.closest<HTMLElement>('[data-scroll-stage]') ?? container
  const anchorElement = stage.querySelector('[data-core-anchor]')
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  let scrollFrame = 0

  const syncAnchor = () => scene.setAnchor(measureAnchor(anchorElement, container))

  const handlePointerMove = (event: PointerEvent) => {
    const rect = container.getBoundingClientRect()
    scene.setPointer({
      x: clamp(((event.clientX - rect.left) / rect.width) * 2 - 1, POINTER_OVERSHOOT),
      y: clamp(-(((event.clientY - rect.top) / rect.height) * 2 - 1), POINTER_OVERSHOOT),
    })
  }
  const handlePointerLeave = () => scene.setPointer(null)
  const handleClick = () => scene.pulse()
  const handleScroll = () => {
    cancelAnimationFrame(scrollFrame)
    scrollFrame = requestAnimationFrame(() => {
      const rect = stage.getBoundingClientRect()
      const scrollable = rect.height - window.innerHeight
      scene.setScrollProgress(scrollable > 0 ? -rect.top / scrollable : 0)
    })
  }

  const resizeObserver = new ResizeObserver(syncAnchor)
  resizeObserver.observe(container)
  if (anchorElement) resizeObserver.observe(anchorElement)

  stage.addEventListener('pointermove', handlePointerMove)
  stage.addEventListener('pointerleave', handlePointerLeave)
  container.addEventListener('click', handleClick)
  if (!reduceMotion) window.addEventListener('scroll', handleScroll, { passive: true })
  syncAnchor()
  handleScroll()

  return () => {
    resizeObserver.disconnect()
    stage.removeEventListener('pointermove', handlePointerMove)
    stage.removeEventListener('pointerleave', handlePointerLeave)
    container.removeEventListener('click', handleClick)
    window.removeEventListener('scroll', handleScroll)
    cancelAnimationFrame(scrollFrame)
  }
}

/** WebGL neural core. Fills its parent. */
export default function NeuralCore() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  useWebGLScene(canvasRef, { create: createScene, attach: attachInteractions, label: 'Neural core' })
  return <canvas ref={canvasRef} aria-hidden className="absolute inset-0 w-full h-full" />
}
