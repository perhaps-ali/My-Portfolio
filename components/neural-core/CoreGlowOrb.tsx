const ORB_BACKGROUND = [
  'radial-gradient(circle at 50% 50%, rgb(var(--accent-rgb) / 0.30) 0%, transparent 34%)',
  'radial-gradient(circle at 42% 40%, rgb(var(--accent-2-bright-rgb) / 0.28) 0%, transparent 48%)',
  'radial-gradient(circle at 50% 50%, rgb(var(--accent-2-rgb) / 0.18) 0%, transparent 66%)',
].join(', ')

/** Static CSS glow behind the WebGL core: shown while three.js loads and if WebGL is unavailable. */
export default function CoreGlowOrb() {
  return (
    <div aria-hidden className="absolute inset-0 flex items-center justify-center pointer-events-none">
      <div className="w-[62%] aspect-square rounded-full blur-2xl" style={{ background: ORB_BACKGROUND }} />
    </div>
  )
}
