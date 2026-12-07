import type { CSSProperties } from 'react'

const MAIN_PATH = 'M 16 78 H 284'
const BRANCH_PATH = 'M 70 78 C 96 78 96 38 122 38 H 196 C 222 38 222 78 248 78'

const COMMITS = [
  { x: 40,  y: 78, color: 'var(--accent-2-bright)', delay: 0.2 },
  { x: 70,  y: 78, color: 'var(--accent-2-bright)', delay: 0.6 },
  { x: 140, y: 38, color: 'var(--accent)',          delay: 1.4 },
  { x: 176, y: 38, color: 'var(--accent)',          delay: 1.9 },
  { x: 248, y: 78, color: 'var(--accent-2-bright)', delay: 2.6 },
  { x: 276, y: 78, color: 'var(--accent-2-bright)', delay: 2.9 },
]

/** A feature branch drawing off main and merging back, on a loop. */
export default function CommitGraphVisual() {
  return (
    <svg viewBox="0 0 300 116" className="absolute inset-0 w-full h-full" aria-hidden preserveAspectRatio="xMidYMid meet">
      <path d={MAIN_PATH} pathLength={1} className="graph-path" fill="none" stroke="var(--accent-2-bright)" strokeWidth={2} strokeLinecap="round" style={{ '--delay': '0s' } as CSSProperties} />
      <path d={BRANCH_PATH} pathLength={1} className="graph-path" fill="none" stroke="var(--accent)" strokeWidth={2} strokeLinecap="round" style={{ '--delay': '0.8s', filter: 'drop-shadow(0 0 4px var(--accent))' } as CSSProperties} />

      {COMMITS.map((commit) => (
        <circle
          key={`${commit.x}-${commit.y}`}
          className="commit-dot"
          cx={commit.x}
          cy={commit.y}
          r={5}
          fill="var(--bg)"
          stroke={commit.color}
          strokeWidth={2}
          style={{ '--delay': `${commit.delay}s` } as CSSProperties}
        />
      ))}

      <text x={16} y={102} fontSize={9} letterSpacing={1} fill="var(--accent-2-bright)" fontFamily="var(--font-mono), monospace">main</text>
      <text x={122} y={26} fontSize={9} letterSpacing={1} fill="var(--accent)" fontFamily="var(--font-mono), monospace">feat/neon-ui</text>
    </svg>
  )
}
