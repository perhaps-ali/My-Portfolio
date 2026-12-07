'use client'
import dynamic from 'next/dynamic'

// three.js loads in its own chunk after hydration so it never delays the hero text.
const NeuralCore = dynamic(() => import('./NeuralCore'), { ssr: false })

interface NeuralCoreLazyProps {
  /** Must position the box (e.g. `absolute inset-0`); the canvas fills it. */
  className: string
}

export default function NeuralCoreLazy({ className }: NeuralCoreLazyProps) {
  return (
    <div className={className}>
      <NeuralCore />
    </div>
  )
}
