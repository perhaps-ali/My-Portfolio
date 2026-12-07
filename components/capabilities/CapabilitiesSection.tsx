import type { ReactNode } from 'react'
import SectionHeader from '@/components/SectionHeader'
import { CAPABILITIES, type CapabilityId } from '@/lib/capabilities'
import CapabilityTile from './CapabilityTile'
import ApiStreamVisual from './visuals/ApiStreamVisual'
import CommitGraphVisual from './visuals/CommitGraphVisual'
import NeuralNetVisual from './visuals/NeuralNetVisual'
import QueryVisual from './visuals/QueryVisual'
import WireframeVisual from './visuals/WireframeVisual'

interface TileLayout {
  visual: ReactNode
  className: string
  visualClassName?: string
}

const LAYOUT: Record<CapabilityId, TileLayout> = {
  ai:       { visual: <NeuralNetVisual />,   className: 'md:col-span-2 lg:col-span-3 lg:row-span-2', visualClassName: 'min-h-[220px] lg:min-h-[300px]' },
  frontend: { visual: <WireframeVisual />,   className: 'lg:col-span-3' },
  backend:  { visual: <ApiStreamVisual />,   className: 'lg:col-span-3' },
  data:     { visual: <QueryVisual />,       className: 'lg:col-span-4', visualClassName: 'min-h-[170px]' },
  tools:    { visual: <CommitGraphVisual />, className: 'lg:col-span-2' },
}

// Faint drifting particles carry the hero's burst into this section.
const PARTICLE_FIELD = [
  'radial-gradient(1px 1px at 20% 30%, rgb(var(--accent-2-bright-rgb) / 0.55), transparent)',
  'radial-gradient(1px 1px at 70% 60%, rgb(var(--accent-rgb) / 0.5), transparent)',
  'radial-gradient(1.5px 1.5px at 40% 80%, rgb(var(--accent-2-bright-rgb) / 0.4), transparent)',
  'radial-gradient(1px 1px at 85% 15%, rgb(var(--accent-rgb) / 0.45), transparent)',
].join(', ')

/** Home-page capabilities bento: one tile per area, each with a live visual. */
export default function CapabilitiesSection() {
  return (
    <section className="relative overflow-hidden px-5 md:px-8 py-14 md:py-20 border-b border-line">
      <div aria-hidden className="particle-drift pointer-events-none absolute inset-x-0 -top-1/2 h-[200%]" style={{ backgroundImage: PARTICLE_FIELD, backgroundSize: '220px 220px' }} />
      <div className="relative">
        <SectionHeader label="capabilities" title="What I build with." meta={`${CAPABILITIES.length} areas`} />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4 md:gap-5">
          {CAPABILITIES.map((capability, index) => (
            <CapabilityTile key={capability.id} capability={capability} index={index} {...LAYOUT[capability.id]} />
          ))}
        </div>
      </div>
    </section>
  )
}
