'use client'
import { useEffect, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import type { TraceRun } from '@/hooks/useRequestTrace'
import type { TraceSpan } from '@/lib/holo-topology/traceSchedule'

const INDENT_PX = 12
const TICKS = 4
/** Spans ending past this share of the timeline put their duration label on the left so it isn't clipped. */
const LABEL_FLIP_SHARE = 0.8

interface TraceWaterfallProps {
  run: TraceRun
  labels: ReadonlyMap<string, string>
}

function spanProgress(span: TraceSpan, elapsed: number): number {
  return Math.min(1, Math.max(0, (elapsed - span.start) / span.duration))
}

function formatMs(seconds: number): string {
  return `${Math.round(seconds * 1000)}ms`
}

/** Distributed-tracing style waterfall of the simulated request, with a live playhead. */
export default function TraceWaterfall({ run, labels }: TraceWaterfallProps) {
  const reduceMotion = useReducedMotion()
  const { schedule, startedAt, traceId } = run
  const [elapsed, setElapsed] = useState(0)

  // Drives the playhead from wall-clock time; stops once the trace has finished.
  useEffect(() => {
    let frame = 0
    const tick = () => {
      const seconds = reduceMotion ? schedule.total : (performance.now() - startedAt) / 1000
      setElapsed(Math.min(seconds, schedule.total))
      if (seconds < schedule.total) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [schedule.total, startedAt, reduceMotion])

  const isDone = elapsed >= schedule.total
  const percent = (seconds: number) => `${(seconds / schedule.total) * 100}%`

  return (
    <section aria-label="Request trace" className="overflow-hidden border-t border-line px-4 py-4 font-mono" style={{ background: 'rgb(10 10 10 / 0.92)' }}>
      <header className="flex flex-wrap items-center gap-x-4 gap-y-1 mb-3 text-[9px] tracking-[0.16em] uppercase">
        <span className="text-accent-2-bright">trace {traceId}</span>
        <span className="text-ink-mute">{schedule.spans.length} spans</span>
        <span className={isDone ? 'text-accent' : 'text-ink'}>{isDone ? `✓ ${formatMs(schedule.total)}` : formatMs(elapsed)}</span>
        <span className="ml-auto px-[6px] py-[1px] border border-line text-ink-mute">simulated timings</span>
      </header>

      <div className="grid grid-cols-[minmax(0,42%)_1fr] gap-x-3 text-[10px]">
        <div aria-hidden />
        <div className="relative h-4 mb-1 text-[8px] text-ink-mute">
          {Array.from({ length: TICKS + 1 }, (_, i) => (
            <span
              key={i}
              className={`absolute -translate-x-1/2 first:translate-x-0 last:-translate-x-full ${i % 2 === 1 ? 'hidden sm:inline' : ''}`}
              style={{ left: `${(i / TICKS) * 100}%` }}
            >
              {formatMs((schedule.total * i) / TICKS)}
            </span>
          ))}
        </div>

        {schedule.spans.map((span) => {
          const progress = spanProgress(span, elapsed)
          const isActive = progress > 0 && progress < 1
          const isRequest = span.phase === 'request'
          const color = isRequest ? 'var(--accent)' : 'var(--accent-2-bright)'
          return (
            <div key={span.id} className="contents">
              <div
                className="truncate leading-[22px]"
                style={{ paddingLeft: span.depth * INDENT_PX, color: progress > 0 ? 'var(--ink)' : 'var(--ink-mute)' }}
                title={`${labels.get(span.from)} → ${labels.get(span.to)}`}
              >
                <span style={{ color }}>{isRequest ? '→' : '←'}</span> {labels.get(span.from) ?? span.from}
                <span className="text-ink-mute"> › {labels.get(span.to) ?? span.to}</span>
              </div>
              <div className="relative h-[22px]">
                <div className="absolute inset-y-[9px] inset-x-0 bg-line" aria-hidden />
                <div
                  className="absolute top-[5px] h-3 border"
                  style={{ left: percent(span.start), width: percent(span.duration), borderColor: color, opacity: progress > 0 ? 1 : 0.35 }}
                >
                  <div
                    className="h-full"
                    style={{ width: `${progress * 100}%`, background: color, boxShadow: isActive ? `0 0 10px ${color}` : undefined }}
                  />
                </div>
                {(span.start + span.duration) / schedule.total > LABEL_FLIP_SHARE ? (
                  <span className="absolute top-[5px] text-[8px] leading-3 text-ink-mute pr-1" style={{ right: `calc(100% - ${percent(span.start)})` }}>
                    {formatMs(span.duration)}
                  </span>
                ) : (
                  <span className="absolute top-[5px] text-[8px] leading-3 text-ink-mute pl-1" style={{ left: percent(span.start + span.duration) }}>
                    {formatMs(span.duration)}
                  </span>
                )}
              </div>
            </div>
          )
        })}

        <div aria-hidden />
        <div className="relative h-0">
          {!isDone && (
            <span
              aria-hidden
              className="absolute bottom-0 w-px bg-ink"
              style={{ left: percent(elapsed), height: `${schedule.spans.length * 22 + 20}px`, boxShadow: '0 0 6px var(--ink)' }}
            />
          )}
        </div>
      </div>
    </section>
  )
}
