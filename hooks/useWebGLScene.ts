'use client'
import { useEffect, type MutableRefObject, type RefObject } from 'react'

export interface WebGLSceneController {
  start: () => void
  stop: () => void
  /** Draw a single still frame (used when the visitor prefers reduced motion). */
  renderOnce: () => void
  resize: (width: number, height: number) => void
  dispose: () => void
}

/** Extra wiring a scene needs (pointer, scroll…). Returns its own cleanup. */
export type SceneAttach<Scene> = (scene: Scene, container: HTMLElement) => (() => void) | void

interface UseWebGLSceneOptions<Scene extends WebGLSceneController> {
  /** Must be stable (module-level or memoised): changing it rebuilds the scene. */
  create: (canvas: HTMLCanvasElement) => Scene
  attach?: SceneAttach<Scene>
  /** Used in the warning logged when WebGL is unavailable. */
  label: string
  /** Receives the live scene (null when torn down) so components can drive it, e.g. on hover. */
  sceneRef?: MutableRefObject<Scene | null>
}

/**
 * Owns a WebGL scene's lifecycle on the canvas's parent element: sizing, pausing offscreen or in hidden tabs,
 * a single still frame under reduced motion, and full disposal. If creation throws, the parent's fallback stays visible.
 */
export function useWebGLScene<Scene extends WebGLSceneController>(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  { create, attach, label, sceneRef }: UseWebGLSceneOptions<Scene>,
) {
  useEffect(() => {
    const canvas = canvasRef.current
    const container = canvas?.parentElement
    if (!canvas || !container) return

    let scene: Scene
    try {
      scene = create(canvas)
    } catch (error) {
      console.warn(`${label} disabled: WebGL is unavailable.`, error)
      return
    }

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let isOnScreen = true

    const syncRunning = () => {
      if (reduceMotion) return
      if (isOnScreen && document.visibilityState === 'visible') scene.start()
      else scene.stop()
    }

    const handleResize = () => {
      scene.resize(container.clientWidth, container.clientHeight)
      if (reduceMotion) scene.renderOnce()
    }

    const resizeObserver = new ResizeObserver(handleResize)
    resizeObserver.observe(container)
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      isOnScreen = entry.isIntersecting
      syncRunning()
    })
    visibilityObserver.observe(container)
    document.addEventListener('visibilitychange', syncRunning)

    if (sceneRef) sceneRef.current = scene
    const detach = attach?.(scene, container)
    handleResize()
    syncRunning()

    return () => {
      detach?.()
      resizeObserver.disconnect()
      visibilityObserver.disconnect()
      document.removeEventListener('visibilitychange', syncRunning)
      if (sceneRef) sceneRef.current = null
      scene.dispose()
    }
  }, [canvasRef, create, attach, label, sceneRef])
}
