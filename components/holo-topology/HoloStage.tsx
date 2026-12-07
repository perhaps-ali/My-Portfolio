'use client'
import { useCallback, useEffect, useMemo, useRef, type MutableRefObject } from 'react'
import { useWebGLScene, type SceneAttach } from '@/hooks/useWebGLScene'
import { createHoloTopologyScene, type HoloTopologyScene } from '@/lib/holo-topology/createHoloTopologyScene'
import { connectedIds, type HoloLayout } from '@/lib/holo-topology/layout'
import type { TraceSpan } from '@/lib/holo-topology/traceSchedule'

/** Pointer travel (px) after which a press counts as a drag, not a click. */
const DRAG_THRESHOLD_PX = 4

interface HoloStageProps {
  layout: HoloLayout
  /** Node lit up by hover/focus or selection. */
  activeId: string | null
  /** Node the camera is flown in to. */
  focusedId: string | null
  /** Filled in by the stage so the request trace can animate spans in the scene. */
  fireRef: MutableRefObject<((span: TraceSpan) => void) | null>
  onHoverChange: (id: string | null) => void
  onSelect: (id: string) => void
}

/** WebGL hologram plus HTML labels that the scene keeps pinned above each node. Drag to rotate, click a label to inspect. */
export default function HoloStage({ layout, activeId, focusedId, fireRef, onHoverChange, onSelect }: HoloStageProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const sceneRef = useRef<HoloTopologyScene | null>(null)
  const labelRefs = useRef(new Map<string, HTMLElement>())
  const draggedRef = useRef(false)

  const create = useCallback((canvas: HTMLCanvasElement) => createHoloTopologyScene(canvas, layout), [layout])

  const attach = useCallback<SceneAttach<HoloTopologyScene>>((scene, container) => {
    scene.setLabelElements(labelRefs.current)
    const allowTilt = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let pressed: { id: number; x: number; y: number; lastX: number; lastY: number } | null = null

    const handlePointerDown = (event: PointerEvent) => {
      if (event.button !== 0) return
      pressed = { id: event.pointerId, x: event.clientX, y: event.clientY, lastX: event.clientX, lastY: event.clientY }
      draggedRef.current = false
    }
    const handlePointerMove = (event: PointerEvent) => {
      if (pressed && event.pointerId === pressed.id) {
        const travelled = Math.hypot(event.clientX - pressed.x, event.clientY - pressed.y)
        if (!draggedRef.current && travelled > DRAG_THRESHOLD_PX) {
          draggedRef.current = true
          // Capture only once it's a real drag, so plain clicks still reach the labels.
          container.setPointerCapture(event.pointerId)
        }
        if (draggedRef.current) scene.drag(event.clientX - pressed.lastX, event.clientY - pressed.lastY)
        pressed.lastX = event.clientX
        pressed.lastY = event.clientY
        return
      }
      if (!allowTilt || event.pointerType !== 'mouse') return
      const rect = container.getBoundingClientRect()
      scene.setPointer({
        x: ((event.clientX - rect.left) / rect.width) * 2 - 1,
        y: -(((event.clientY - rect.top) / rect.height) * 2 - 1),
      })
    }
    const endPress = (event: PointerEvent) => {
      if (!pressed || event.pointerId !== pressed.id) return
      if (container.hasPointerCapture(event.pointerId)) container.releasePointerCapture(event.pointerId)
      scene.release()
      pressed = null
    }
    const handlePointerLeave = (event: PointerEvent) => {
      if (!pressed) scene.setPointer(null)
      else if (!container.hasPointerCapture(event.pointerId)) endPress(event)
    }

    container.addEventListener('pointerdown', handlePointerDown)
    container.addEventListener('pointermove', handlePointerMove)
    container.addEventListener('pointerup', endPress)
    container.addEventListener('pointercancel', endPress)
    container.addEventListener('lostpointercapture', endPress)
    container.addEventListener('pointerleave', handlePointerLeave)
    return () => {
      container.removeEventListener('pointerdown', handlePointerDown)
      container.removeEventListener('pointermove', handlePointerMove)
      container.removeEventListener('pointerup', endPress)
      container.removeEventListener('pointercancel', endPress)
      container.removeEventListener('lostpointercapture', endPress)
      container.removeEventListener('pointerleave', handlePointerLeave)
    }
  }, [])

  useWebGLScene(canvasRef, { create, attach, label: 'System hologram', sceneRef })

  useEffect(() => {
    sceneRef.current?.setHighlight(activeId)
  }, [activeId])

  useEffect(() => {
    sceneRef.current?.setFocus(focusedId)
  }, [focusedId])

  useEffect(() => {
    fireRef.current = (span) => sceneRef.current?.traceHop(span.from, span.to, span.duration, span.phase)
    return () => {
      fireRef.current = null
    }
  }, [fireRef])

  const connected = useMemo(() => (activeId ? connectedIds(activeId, layout.edges) : null), [activeId, layout.edges])

  return (
    // pan-y: vertical swipes still scroll the page on touch; sideways drags rotate the hologram.
    <div className="absolute inset-0 cursor-grab active:cursor-grabbing" style={{ touchAction: 'pan-y' }}>
      <canvas ref={canvasRef} aria-hidden className="absolute inset-0 w-full h-full" />
      {layout.nodes.map((node) => {
        const isActive = node.id === activeId
        const isDimmed = connected !== null && !connected.has(node.id)
        return (
          <button
            key={node.id}
            type="button"
            ref={(element) => {
              if (element) labelRefs.current.set(node.id, element)
              else labelRefs.current.delete(node.id)
            }}
            onPointerEnter={() => onHoverChange(node.id)}
            onPointerLeave={() => onHoverChange(null)}
            onFocus={() => onHoverChange(node.id)}
            onBlur={() => onHoverChange(null)}
            onClick={() => {
              if (!draggedRef.current) onSelect(node.id)
            }}
            aria-label={`${node.label}: ${node.sub}. Open details`}
            aria-pressed={node.id === focusedId}
            className="absolute left-0 top-0 z-10 opacity-0 px-2 py-[3px] font-mono text-left whitespace-nowrap border cursor-pointer transition-[border-color,color,background-color] duration-200 focus-visible:outline-none"
            style={{
              borderColor: isActive || node.accent ? 'var(--accent)' : 'var(--line-strong)',
              background: isActive ? 'rgb(var(--accent-rgb) / 0.16)' : 'rgb(10 10 10 / 0.78)',
              color: isDimmed ? 'var(--ink-mute)' : 'var(--ink)',
              filter: isDimmed ? 'opacity(0.45)' : undefined,
              boxShadow: isActive ? '0 0 16px rgb(var(--accent-rgb) / 0.45)' : undefined,
            }}
          >
            <span className="block text-[10px] md:text-[11px] leading-tight">{node.label}</span>
            <span className="hidden md:block text-[8px] uppercase tracking-[0.12em] text-ink-mute leading-tight mt-[2px]">{node.sub}</span>
          </button>
        )
      })}
    </div>
  )
}
