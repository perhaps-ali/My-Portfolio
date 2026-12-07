import type { CSSProperties } from 'react'

const WIDTH = 400
const HEIGHT = 230
const LAYER_X = [50, 150, 250, 350]
const LAYER_SIZES = [3, 5, 5, 2]
const LAYER_LABELS = ['prompt', 'retrieve', 'reason', 'respond']
const PLOT_TOP = 24
const PLOT_BOTTOM = 182
const PULSE_SECONDS = 2.2

interface Node { layer: number; x: number; y: number }
interface Edge { from: Node; to: Node }

const NODES: Node[][] = LAYER_SIZES.map((size, layer) =>
  Array.from({ length: size }, (_, i) => ({
    layer,
    x: LAYER_X[layer],
    y: PLOT_TOP + ((i + 1) * (PLOT_BOTTOM - PLOT_TOP)) / (size + 1),
  })),
)

const EDGES: Edge[] = NODES.slice(0, -1).flatMap((layer, index) =>
  layer.flatMap((from) => NODES[index + 1].map((to) => ({ from, to }))),
)

// A deterministic subset of edges carries pulses, staggered so signals ripple left to right.
const PULSES = EDGES.filter((_, index) => index % 4 === 1).map((edge, index) => ({
  edge,
  delay: edge.from.layer * (PULSE_SECONDS / 3) + (index % 3) * 0.35,
}))

function nodeColor(layer: number) {
  if (layer === 0) return 'var(--accent-2-bright)'
  if (layer === LAYER_X.length - 1) return 'var(--accent)'
  return layer === 1 ? '#7fd8f5' : '#ff8cc8'
}

/** Layered network with signals firing from prompt to response. */
export default function NeuralNetVisual() {
  return (
    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="absolute inset-0 w-full h-full" aria-hidden preserveAspectRatio="xMidYMid meet">
      <g stroke="rgb(140 200 235 / 0.16)" strokeWidth={0.8}>
        {EDGES.map(({ from, to }) => (
          <line key={`${from.x}-${from.y}-${to.x}-${to.y}`} x1={from.x} y1={from.y} x2={to.x} y2={to.y} />
        ))}
      </g>

      {PULSES.map(({ edge, delay }) => (
        <circle
          key={`p-${edge.from.x}-${edge.from.y}-${edge.to.y}`}
          className="edge-pulse"
          cx={edge.from.x}
          cy={edge.from.y}
          r={2.6}
          fill={nodeColor(edge.to.layer)}
          style={{
            '--dx': `${edge.to.x - edge.from.x}px`,
            '--dy': `${edge.to.y - edge.from.y}px`,
            '--dur': `${PULSE_SECONDS}s`,
            '--delay': `${delay}s`,
            filter: `drop-shadow(0 0 4px ${nodeColor(edge.to.layer)})`,
          } as CSSProperties}
        />
      ))}

      {NODES.flat().map((node, index) => (
        <g key={`n-${node.x}-${node.y}`}>
          <circle cx={node.x} cy={node.y} r={9} fill="var(--bg)" stroke={nodeColor(node.layer)} strokeWidth={1.2} strokeOpacity={0.7} />
          <circle
            className="node-glow"
            cx={node.x}
            cy={node.y}
            r={4}
            fill={nodeColor(node.layer)}
            style={{ '--delay': `${(index % 5) * 0.4}s`, filter: `drop-shadow(0 0 6px ${nodeColor(node.layer)})` } as CSSProperties}
          />
        </g>
      ))}

      {LAYER_LABELS.map((label, layer) => (
        <text key={label} x={LAYER_X[layer]} y={HEIGHT - 14} textAnchor="middle" fontSize={10} letterSpacing={1.2} fill="var(--ink-mute)" fontFamily="var(--font-mono), monospace">
          {label.toUpperCase()}
        </text>
      ))}
    </svg>
  )
}
