import type { CSSProperties, ReactNode } from 'react'

const LINE_SECONDS = 1.1

interface QueryLine {
  plain: string
  rendered: ReactNode
}

const KEYWORD = 'text-accent-2-bright'
const STRING = 'text-accent'

const QUERY: QueryLine[] = [
  { plain: 'SELECT name, status, total', rendered: <><span className={KEYWORD}>SELECT</span> name, status, total</> },
  { plain: "FROM orders WHERE status = 'open'", rendered: <><span className={KEYWORD}>FROM</span> orders <span className={KEYWORD}>WHERE</span> status = <span className={STRING}>&apos;open&apos;</span></> },
  { plain: 'ORDER BY total DESC LIMIT 3;', rendered: <><span className={KEYWORD}>ORDER BY</span> total <span className={KEYWORD}>DESC LIMIT</span> 3;</> },
]

// Illustrative sample rows.
const ROWS = [
  ['NOOR-1042', 'open', '248.00'],
  ['NOOR-1039', 'open', '131.50'],
  ['NOOR-1031', 'open', '96.20'],
]

/** A SQL query typing itself out, then its result rows appearing, on a loop. */
export default function QueryVisual() {
  return (
    <div aria-hidden className="absolute inset-0 flex flex-col justify-center gap-3 px-4 font-mono text-[11px] md:text-[12px] leading-[1.7]">
      <div className="text-ink">
        {QUERY.map((line, index) => (
          <div
            key={line.plain}
            className="sql-line"
            style={{ '--chars': `${line.plain.length}ch`, '--steps': line.plain.length, '--delay': `${index * LINE_SECONDS}s` } as CSSProperties}
          >
            {line.rendered}
          </div>
        ))}
      </div>

      <div className="border-t border-line pt-2">
        {ROWS.map((row, index) => (
          <div key={row[0]} className="sql-row grid grid-cols-[1.4fr_1fr_1fr] text-ink-mute" style={{ '--delay': `${index * 0.15}s` } as CSSProperties}>
            <span className="text-ink">{row[0]}</span>
            <span className="text-accent-2-bright">{row[1]}</span>
            <span className="text-right tabular-nums">{row[2]}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
