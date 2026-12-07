import Link from 'next/link'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import type { CSSProperties } from 'react'
import NeonFrame from '@/components/NeonFrame'
import HoloTopology from '@/components/holo-topology/HoloTopology'
import Footer from '@/components/Footer'
import SectionHeader from '@/components/SectionHeader'
import { projects, getProject } from '@/lib/projects'

export async function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }))
}

export default async function CaseStudyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const project = getProject(slug)
  if (!project) notFound()

  const idx = projects.indexOf(project)
  const prevProject = idx > 0 ? projects[idx - 1] : null
  const nextProject = idx < projects.length - 1 ? projects[idx + 1] : null

  return (
    <div>
      {/* Hero */}
      <section className="grid-bg grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] gap-8 lg:gap-12 items-center px-5 md:px-8 py-12 md:py-[60px] border-b border-line">
        <div className="min-w-0">
          <div className="text-10 uppercase tracking-[0.14em] text-ink-mute mb-4 font-mono">
            Work / {project.year} / <span className="text-accent">{slug}</span>
          </div>
          {/* Orbitron is wide and titles are single words, so size the title from its length to keep it inside its column */}
          <h1
            className="font-display font-bold uppercase leading-[0.95] tracking-[0.01em] mb-5 text-gradient-cerulean break-words text-[clamp(28px,calc(100vw/var(--title-chars)),84px)] lg:text-[clamp(32px,calc(44vw/var(--title-chars)),96px)]"
            style={{ '--title-chars': project.title.length + 1 } as CSSProperties}
          >
            {project.title}.
          </h1>
          <p className="font-sans text-18 md:text-20 max-w-[540px] text-ink-mute mb-6 leading-[1.55]">{project.tagline}</p>
          <div className="flex items-center gap-3 flex-wrap">
            <span className="text-10 uppercase tracking-[0.12em] text-accent font-mono">{project.role}</span>
            {project.url && (
              <a
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-10 uppercase tracking-[0.1em] text-ink-mute border border-line px-[10px] py-[4px] hover:border-accent hover:text-accent transition-colors font-mono"
              >
                {project.urlLabel ?? 'Visit →'}
              </a>
            )}
            {!project.url && (
              <span className="text-10 uppercase tracking-[0.1em] text-ink-mute border border-line px-[10px] py-[4px] font-mono">
                Private / NDA
              </span>
            )}
          </div>
        </div>

        {/* Cover frame: the screenshot is shown whole (contain) over a blurred copy of itself, so any aspect ratio fits */}
        <NeonFrame tone="muted" cut={14} innerClassName="p-[14px] flex flex-col">
          <div className="flex items-center gap-2 pb-[10px] border-b border-line mb-[10px] font-mono text-[10px] tracking-[0.12em] text-ink-mute">
            {['var(--accent)', 'var(--accent-2-bright)', 'var(--ink-mute)'].map((color) => (
              <span key={color} className="w-[7px] h-[7px] rounded-full inline-block" style={{ background: color }} />
            ))}
            <span className="ml-auto truncate">{slug}.muhammadali.dev</span>
          </div>
          <div className="relative aspect-[16/10] border border-line overflow-hidden bg-bg-soft">
            <Image src={project.cover} alt="" aria-hidden fill sizes="(min-width: 1024px) 55vw, 100vw" quality={75} className="object-cover scale-110 blur-2xl opacity-40" />
            <Image src={project.cover} alt={`${project.title} screenshot`} fill priority sizes="(min-width: 1024px) 55vw, 100vw" quality={90} className="object-contain" />
          </div>
        </NeonFrame>
      </section>

      {/* Overview */}
      <section className="px-5 md:px-8 py-14 md:py-20">
        <SectionHeader label="Overview" title="The brief." meta="3 lenses" />
        <div className="grid grid-cols-1 md:grid-cols-3-even gap-px bg-line border border-line">
          {[
            { label: 'Problem', text: project.problem  },
            { label: 'Role',    text: project.roleDesc  },
            { label: 'Stack',   text: project.stackDesc },
          ].map((cell) => (
            <div key={cell.label} className="bg-bg p-6 md:p-8">
              <h4 className="font-mono text-10 tracking-[0.16em] uppercase text-accent mb-[14px]">
                {cell.label}
              </h4>
              <p className="font-display italic text-18 md:text-20 leading-[1.5] text-ink">{cell.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* System hologram */}
      <section className="px-5 md:px-8 py-14 md:py-20">
        <SectionHeader label="Architecture" title="System hologram." meta={project.topology.figLabel.split(' — ')[0]} />
        <HoloTopology topology={project.topology} />
      </section>

      {/* Prev / Next */}
      <div className="flex justify-between items-center px-5 md:px-8 py-12 md:py-[60px] border-t border-line">
        {prevProject ? (
          <Link href={`/work/${prevProject.slug}`} className="text-ink">
            <small className="text-10 tracking-018 uppercase text-ink-mute block mb-[6px]">← prev</small>
            <span className="font-display italic text-24 md:text-32">
              {prevProject.title}
            </span>
          </Link>
        ) : (
          <div />
        )}
        {nextProject ? (
          <Link href={`/work/${nextProject.slug}`} className="text-ink text-right">
            <small className="text-10 tracking-018 uppercase text-ink-mute block mb-[6px]">next →</small>
            <span className="font-display italic text-24 md:text-32">
              {nextProject.title}
            </span>
          </Link>
        ) : (
          <div />
        )}
      </div>

      <Footer />
    </div>
  )
}
