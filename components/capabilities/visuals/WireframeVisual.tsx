import type { CSSProperties } from 'react'

const BLOCK_STEP_SECONDS = 0.22

function delay(step: number): CSSProperties {
  return { '--delay': `${step * BLOCK_STEP_SECONDS}s` } as CSSProperties
}

/** A mini browser whose layout assembles block by block, on a loop. */
export default function WireframeVisual() {
  return (
    <div aria-hidden className="absolute inset-3 flex flex-col rounded-[3px] border border-line-strong overflow-hidden" style={{ background: 'rgb(10 10 10 / 0.6)' }}>
      <div className="flex items-center gap-[5px] px-2 py-[6px] border-b border-line">
        {['var(--accent)', 'var(--accent-2-bright)', 'var(--ink-mute)'].map((color) => (
          <span key={color} className="w-[5px] h-[5px] rounded-full" style={{ background: color }} />
        ))}
        <span className="ml-2 h-[6px] flex-1 max-w-[60%] rounded-full" style={{ background: 'var(--fill-2)' }} />
      </div>

      <div className="flex-1 p-3 flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <span className="wire-block h-[7px] w-10 rounded-sm" style={{ ...delay(0), background: 'var(--accent-2-bright)' }} />
          <span className="flex-1" />
          {[1, 2, 3].map((i) => (
            <span key={i} className="wire-block h-[5px] w-6 rounded-sm" style={{ ...delay(i * 0.5), background: 'var(--line-strong)' }} />
          ))}
        </div>
        <span className="wire-block mt-1 h-[11px] w-[70%] rounded-sm" style={{ ...delay(2), background: 'linear-gradient(90deg, var(--accent-2-bright), var(--accent))' }} />
        <span className="wire-block h-[6px] w-[50%] rounded-sm" style={{ ...delay(2.6), background: 'var(--line-strong)' }} />
        <span className="wire-block h-[14px] w-16 rounded-full" style={{ ...delay(3.2), background: 'var(--accent)', boxShadow: '0 0 10px rgb(var(--accent-rgb) / 0.5)' }} />
        <div className="mt-auto grid grid-cols-3 gap-2">
          {[0, 1, 2].map((i) => (
            <span key={i} className="wire-block h-10 rounded-sm border border-line-strong" style={{ ...delay(4 + i * 0.6), background: 'var(--fill)' }} />
          ))}
        </div>
      </div>
    </div>
  )
}
