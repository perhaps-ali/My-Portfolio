const FADE_TO_HORIZON = 'linear-gradient(to bottom, transparent 0%, black 45%, black 100%)'

interface NeonGridProps {
  /** Height (and any extra) classes; the floor is pinned to the parent's bottom edge. */
  className?: string
}

/** Perspective grid floor with a rose horizon glow. Parent must be `relative overflow-hidden`. */
export default function NeonGrid({ className = 'h-[55%]' }: NeonGridProps) {
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-x-0 bottom-0 ${className}`}>
      <div
        className="absolute inset-x-0 top-0 h-24 -translate-y-1/2"
        style={{ background: 'radial-gradient(ellipse 50% 50% at 50% 50%, rgb(var(--accent-rgb) / 0.22), transparent 70%)' }}
      />
      <div
        className="absolute inset-0 overflow-hidden"
        style={{ perspective: '320px', maskImage: FADE_TO_HORIZON, WebkitMaskImage: FADE_TO_HORIZON }}
      >
        <div className="neon-grid-plane" />
      </div>
    </div>
  )
}
