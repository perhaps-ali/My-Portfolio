'use client'
import { motion } from 'framer-motion'
import { X } from 'lucide-react'
import type { HoloLayout } from '@/lib/holo-topology/layout'

interface NodeInspectorProps {
  layout: HoloLayout
  nodeId: string
  onClose: () => void
}

/** Holographic detail card for the focused node: what feeds it, what it feeds, and where it sits. */
export default function NodeInspector({ layout, nodeId, onClose }: NodeInspectorProps) {
  const node = layout.nodes.find((candidate) => candidate.id === nodeId)
  if (!node) return null

  const labelById = new Map(layout.nodes.map((candidate) => [candidate.id, candidate.label]))
  const inbound = layout.edges.filter((edge) => edge.to === nodeId).map((edge) => labelById.get(edge.from) ?? edge.from)
  const outbound = layout.edges.filter((edge) => edge.from === nodeId).map((edge) => labelById.get(edge.to) ?? edge.to)

  return (
    <motion.div
      role="dialog"
      aria-label={`${node.label} details`}
      initial={{ opacity: 0, x: 16, filter: 'blur(6px)' }}
      animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
      exit={{ opacity: 0, x: 16 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="absolute right-3 top-10 bottom-10 z-30 w-[min(260px,calc(100%-24px))] flex flex-col border p-4 font-mono backdrop-blur-sm"
      style={{
        borderColor: node.accent ? 'var(--accent)' : 'var(--accent-2-bright)',
        background: 'rgb(10 10 10 / 0.82)',
        boxShadow: `0 0 28px rgb(var(${node.accent ? '--accent-rgb' : '--accent-2-bright-rgb'}) / 0.25)`,
      }}
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div>
          <div className="text-[9px] tracking-[0.2em] uppercase text-accent-2-bright mb-1">
            tier {node.tier + 1}{node.accent && <span className="text-accent"> · key node</span>}
          </div>
          <div className="font-display font-bold uppercase text-[16px] tracking-[0.06em] text-ink">{node.label}</div>
        </div>
        <button type="button" onClick={onClose} aria-label="Close details" className="text-ink-mute hover:text-accent transition-colors p-1 -m-1">
          <X size={14} />
        </button>
      </div>
      <p className="text-[11px] uppercase tracking-[0.1em] text-ink-mute mb-4">{node.sub}</p>

      <InspectorList title="receives from" items={inbound} empty="entry point" />
      <InspectorList title="sends to" items={outbound} empty="end of the line" />

      <p className="mt-auto pt-3 border-t border-line text-[9px] tracking-[0.14em] uppercase text-ink-mute">esc · close</p>
    </motion.div>
  )
}

function InspectorList({ title, items, empty }: { title: string; items: string[]; empty: string }) {
  return (
    <div className="mb-3">
      <div className="text-[9px] tracking-[0.18em] uppercase text-ink-mute mb-[6px]">{title}</div>
      {items.length === 0 ? (
        <div className="text-[11px] text-ink-mute italic">{empty}</div>
      ) : (
        <ul className="flex flex-wrap gap-[5px]">
          {items.map((item) => (
            <li key={item} className="text-[10px] px-2 py-[3px] border border-line-strong text-ink">{item}</li>
          ))}
        </ul>
      )}
    </div>
  )
}
