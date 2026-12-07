'use client'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import dynamic from 'next/dynamic'
import NeonFrame from '@/components/NeonFrame'
import { hudCut } from '@/lib/hud'
import { useRequestTrace } from '@/hooks/useRequestTrace'
import { computeHoloLayout } from '@/lib/holo-topology/layout'
import type { TraceSpan } from '@/lib/holo-topology/traceSchedule'
import type { Topology } from '@/lib/projects'
import NodeInspector from './NodeInspector'
import TopologyPanel from './TopologyPanel'
import TraceWaterfall from './TraceWaterfall'

// three.js loads in its own chunk; the panel already lists every node while it loads.
const HoloStage = dynamic(() => import('./HoloStage'), { ssr: false })

const STAGE_GLOW =
  'radial-gradient(ellipse 60% 55% at 50% 55%, rgb(var(--accent-2-bright-rgb) / 0.08), rgb(var(--accent-rgb) / 0.04) 45%, transparent 75%)'

interface HoloTopologyProps {
  topology: Topology
}

/** A project's architecture as an interactive 3D hologram of stacked tiers, with a synced node panel. */
export default function HoloTopology({ topology }: HoloTopologyProps) {
  const layout = useMemo(() => computeHoloLayout(topology.nodes, topology.edges), [topology.nodes, topology.edges])
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const fireRef = useRef<((span: TraceSpan) => void) | null>(null)
  const fireSpan = useCallback((span: TraceSpan) => fireRef.current?.(span), [])
  const trace = useRequestTrace(layout, fireSpan)
  const activeId = trace.activeNodeId ?? hoveredId ?? selectedId
  const labels = useMemo(() => new Map(layout.nodes.map((node) => [node.id, node.label])), [layout.nodes])

  const toggleSelected = useCallback((id: string) => setSelectedId((current) => (current === id ? null : id)), [])
  const clearSelected = useCallback(() => setSelectedId(null), [])

  useEffect(() => {
    if (!selectedId) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSelectedId(null)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [selectedId])

  return (
    <NeonFrame tone="muted" cut={16}>
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px]">
        <div className="min-w-0 flex flex-col">
        <div className="grid-bg relative h-[360px] sm:h-[440px] lg:h-[520px] overflow-hidden" style={{ backgroundColor: 'rgb(10 10 10 / 0.9)' }}>
          <div aria-hidden className="absolute inset-0" style={{ background: STAGE_GLOW }} />
          <div className="absolute left-4 top-3 z-20 hidden sm:flex items-center gap-2 font-mono text-[9px] tracking-[0.18em] uppercase text-ink-mute pointer-events-none">
            <span aria-hidden className="neon-flicker w-[5px] h-[5px] rounded-full bg-accent" style={{ boxShadow: '0 0 6px var(--accent)' }} />
            {topology.figLabel}
          </div>
          <div className="absolute right-4 top-3 z-20 flex items-center gap-3">
            <span className="hidden sm:inline font-mono text-[9px] tracking-[0.18em] uppercase text-accent-2-bright pointer-events-none">{topology.version}</span>
            <button
              type="button"
              onClick={trace.start}
              disabled={trace.isRunning}
              className="hud-clip inline-flex items-center gap-2 px-3 py-[6px] font-mono text-[10px] tracking-[0.14em] uppercase border-0 bg-accent text-bg transition hover:shadow-[0_0_18px_rgb(var(--accent-rgb)/0.55)] disabled:opacity-60 disabled:cursor-wait"
              style={hudCut(6)}
            >
              <span aria-hidden>{trace.isRunning ? '◌' : '▶'}</span>
              {trace.isRunning ? 'tracing…' : 'trace a request'}
            </button>
          </div>
          <HoloStage
            layout={layout}
            activeId={activeId}
            focusedId={selectedId}
            fireRef={fireRef}
            onHoverChange={setHoveredId}
            onSelect={toggleSelected}
          />
          <AnimatePresence>
            {selectedId && <NodeInspector key={selectedId} layout={layout} nodeId={selectedId} onClose={clearSelected} />}
          </AnimatePresence>
          <div className="absolute left-4 bottom-3 z-20 font-mono text-[9px] tracking-[0.14em] uppercase text-ink-mute pointer-events-none">
            {layout.tiers.length} tiers · {layout.nodes.length} nodes · {layout.edges.length} links
          </div>
          <div className="absolute right-4 bottom-3 z-20 hidden sm:block font-mono text-[9px] tracking-[0.14em] uppercase text-ink-mute pointer-events-none">
            drag to rotate · click a node
          </div>
        </div>
        {trace.run && <TraceWaterfall key={trace.run.traceId} run={trace.run} labels={labels} />}
        </div>
        <TopologyPanel
          layout={layout}
          stats={topology.stats ?? []}
          stack={topology.stack ?? []}
          activeId={activeId}
          onActiveChange={setHoveredId}
          onSelect={toggleSelected}
        />
      </div>
    </NeonFrame>
  )
}
