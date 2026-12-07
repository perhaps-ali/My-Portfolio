import type { HoloLayout } from '@/lib/holo-topology/layout'

interface TopologyPanelProps {
  layout: HoloLayout
  stats: ReadonlyArray<{ label: string; value: string }>
  stack: readonly string[]
  activeId: string | null
  onActiveChange: (id: string | null) => void
  onSelect: (id: string) => void
}

/** Readable companion to the hologram: every node with its connections, plus stats and stack. */
export default function TopologyPanel({ layout, stats, stack, activeId, onActiveChange, onSelect }: TopologyPanelProps) {
  const labelById = new Map(layout.nodes.map((node) => [node.id, node.label]))

  return (
    <aside className="flex flex-col border-t lg:border-t-0 lg:border-l border-line" style={{ background: 'rgb(14 18 23 / 0.6)' }}>
      <div className="px-5 py-4 border-b border-line flex-1">
        <div className="font-mono text-[9px] tracking-[0.2em] uppercase text-accent-2-bright mb-3">nodes</div>
        <ul className="flex flex-col">
          {layout.nodes.map((node) => {
            const isActive = node.id === activeId
            const connections = layout.edges
              .filter((edge) => edge.from === node.id || edge.to === node.id)
              .map((edge) => labelById.get(edge.from === node.id ? edge.to : edge.from))
              .filter(Boolean)
            return (
              <li key={node.id}>
                <button
                  type="button"
                  onPointerEnter={() => onActiveChange(node.id)}
                  onPointerLeave={() => onActiveChange(null)}
                  onFocus={() => onActiveChange(node.id)}
                  onBlur={() => onActiveChange(null)}
                  onClick={() => onSelect(node.id)}
                  className="w-full text-left py-[7px] border-b border-line transition-[padding,background-color] duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
                  style={{ paddingLeft: isActive ? 8 : 0, background: isActive ? 'var(--fill-2)' : 'transparent' }}
                >
                  <span className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-[6px] font-mono text-[11px]" style={{ color: isActive || node.accent ? 'var(--accent)' : 'var(--ink)' }}>
                      <span aria-hidden className="w-[5px] h-[5px] rounded-full" style={{ background: node.accent ? 'var(--accent)' : 'var(--accent-2-bright)' }} />
                      {node.label}
                    </span>
                    <span className="font-mono text-[9px] text-ink-mute shrink-0">tier {node.tier + 1}</span>
                  </span>
                  {isActive && connections.length > 0 && (
                    <span className="block font-mono text-[9px] text-ink-mute mt-[3px]">↳ {connections.join(' · ')}</span>
                  )}
                </button>
              </li>
            )
          })}
        </ul>
      </div>

      {stats.length > 0 && (
        <dl className="px-5 py-4 border-b border-line grid grid-cols-2 gap-3">
          {stats.map((stat) => (
            <div key={stat.label}>
              <dt className="font-mono text-[9px] uppercase tracking-[0.16em] text-ink-mute mb-[3px]">{stat.label}</dt>
              <dd className="font-mono text-[13px] text-accent">{stat.value}</dd>
            </div>
          ))}
        </dl>
      )}

      {stack.length > 0 && (
        <div className="px-5 py-4">
          <div className="font-mono text-[9px] uppercase tracking-[0.18em] text-accent-2-bright mb-3">stack</div>
          <ul className="flex flex-wrap gap-[5px]">
            {stack.map((item) => (
              <li key={item} className="font-mono text-[9px] uppercase tracking-[0.08em] px-2 py-[4px] border border-line text-ink-mute">{item}</li>
            ))}
          </ul>
        </div>
      )}
    </aside>
  )
}
