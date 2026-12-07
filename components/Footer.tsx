'use client'
import { useState } from 'react'
import ContactOverlay from './ContactOverlay'
import TechOrbit from './TechOrbit'
import NeonButton from './NeonButton'
import NeonFrame from './NeonFrame'
import NeonGrid from './NeonGrid'
import GlitchText from './GlitchText'

const contacts = [
  { label: 'email',    value: 'muhammaddali908@gmail.com', href: 'mailto:muhammaddali908@gmail.com' },
  { label: 'phone',    value: '(+92) 3238890511',          href: 'tel:+923238890511' },
  { label: 'linkedin', value: 'linkedin.com/in/muhammad-ali908', href: 'https://linkedin.com/in/muhammad-ali908' },
  { label: 'github',   value: 'github.com/perhaps-ali',    href: 'https://github.com/perhaps-ali' },
]

export default function Footer() {
  const [contactOpen, setContactOpen] = useState(false)

  return (
    <>
      <footer className="border-t border-line">

        {/* ── CTA ── */}
        <div id="contact" className="grid-bg border-b border-line px-5 md:px-8 pt-16 md:pt-20 pb-12 md:pb-16 relative overflow-hidden scroll-mt-16">
          <div
            aria-hidden
            className="pointer-events-none absolute top-0 left-0 w-[560px] h-[560px]"
            style={{ background: 'radial-gradient(circle at top left, rgb(var(--accent-2-bright-rgb) / 0.10), transparent 60%)' }}
          />
          <NeonGrid className="h-[55%] opacity-60" />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center gap-10 lg:gap-16">
            <div className="max-w-[560px] shrink-0">
              {/* Status tag */}
              <div className="flex items-center gap-2 mb-8">
                <span className="neon-flicker inline-block w-[6px] h-[6px] rounded-full bg-accent shrink-0" style={{ boxShadow: '0 0 8px var(--accent)' }} />
                <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-ink-mute">
                  status: available · Q3 2026
                </span>
              </div>

              <h2
                className="font-display font-bold uppercase leading-[0.98] tracking-[0.01em] mb-6"
                style={{ fontSize: 'clamp(36px, 6.5vw, 84px)' }}
              >
                <span className="block text-ink">Let&apos;s build</span>
                <span className="block text-gradient-cerulean">something</span>
                <GlitchText text="real." className="text-gradient-rose" />
              </h2>

              <p className="font-sans text-[16px] md:text-18 text-ink-mute max-w-[460px] leading-[1.6] mb-10">
                Got a project or an idea? Send a message and I&apos;ll reply within 24 hours.
              </p>

              <NeonButton onClick={() => setContactOpen(true)}>Get in touch</NeonButton>
            </div>

            {/* Tech orbit — desktop: beside the CTA, aligned to the right edge; mobile: centered below */}
            <div className="hidden lg:flex flex-1 items-center justify-end min-w-0 pr-6">
              <div className="w-full max-w-[600px]">
                <TechOrbit />
              </div>
            </div>
          </div>

          <div className="lg:hidden flex justify-center pt-10">
            <TechOrbit />
          </div>
        </div>

        {/* ── Contact manifest ── */}
        <NeonFrame tone="muted" cut={10} className="mx-5 md:mx-8 my-6">
          {/* Header */}
          <div className="grid grid-cols-[80px_1fr] border-b border-line bg-bg-soft">
            <div className="px-4 py-2 border-r border-line">
              <span className="font-mono text-[9px] tracking-[0.2em] uppercase text-ink-mute">field</span>
            </div>
            <div className="px-4 py-2">
              <span className="font-mono text-[9px] tracking-[0.2em] uppercase text-ink-mute">value</span>
            </div>
          </div>
          {contacts.map((c) => (
            <div key={c.label} className="grid grid-cols-[80px_1fr] border-b border-line last:border-b-0">
              <div className="px-4 py-3 border-r border-line">
                <span className="font-mono text-[10px] text-accent-2-bright">{c.label}</span>
              </div>
              <div className="px-4 py-3">
                <a
                  href={c.href}
                  target={c.href.startsWith('http') ? '_blank' : undefined}
                  rel={c.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                  className="font-mono text-[11px] text-ink-mute hover:text-accent transition-colors duration-150"
                >
                  {c.value}
                </a>
              </div>
            </div>
          ))}
        </NeonFrame>

        {/* ── Bottom bar ── */}
        <div className="px-5 md:px-8 py-4 flex items-center justify-between border-t border-line">
          <span className="font-mono text-[10px] tracking-[0.1em] text-ink-mute uppercase">Muhammad Ali · 2026</span>
          <span className="font-mono text-[10px] tracking-[0.1em] text-ink-mute uppercase">Lahore, Pakistan</span>
        </div>
      </footer>

      <ContactOverlay open={contactOpen} onClose={() => setContactOpen(false)} />
    </>
  )
}
