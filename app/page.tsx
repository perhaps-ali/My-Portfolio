'use client'
import { useState } from 'react'
import { motion } from 'framer-motion'
import SectionHeader from '@/components/SectionHeader'
import ProjectGrid from '@/components/ProjectGrid'
import HorizontalTimeline from '@/components/HorizontalTimeline'
import Footer from '@/components/Footer'
import HeroStage from '@/components/hero/HeroStage'
import CapabilitiesSection from '@/components/capabilities/CapabilitiesSection'
import { projects } from '@/lib/projects'

const aboutItems = [
  { label: 'Stack',    value: 'React · Next.js · FastAPI · Django' },
  { label: 'Location', value: 'Lahore, Pakistan · GMT+5' },
  { label: 'Process',  value: 'Design-led, clean components, ship daily.' },
  { label: 'Contact',  value: 'muhammaddali908@gmail.com' },
]

export default function Home() {
  const [hoveredAbout, setHoveredAbout] = useState<string | null>(null)

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="relative"
    >
      <HeroStage />
      <CapabilitiesSection />

      {/* ── About ── */}
      <section className="px-5 md:px-8 py-14 md:py-20">
        <SectionHeader label="about" title="A short introduction." meta="~60 words" />
        <div className="grid grid-cols-1 md:grid-cols-about gap-8 md:gap-[60px]">
          <div>
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.5 }}
              className="font-sans text-18 md:text-22 leading-[1.6] text-ink mb-6 max-w-[640px]"
            >
              Software engineer based in Lahore with 2–3 years building production-grade interfaces.
              I specialise in React and Next.js — with full-stack capability in FastAPI, Django REST
              Framework, and SQL/NoSQL databases.
            </motion.p>
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ delay: 0.1, duration: 0.5 }}
              className="font-sans text-18 md:text-22 leading-[1.6] text-ink-mute max-w-[640px]"
            >
              My work spans finance platforms, automotive systems, data dashboards, and event management —
              always focused on clean architecture and real-world usability.
            </motion.p>
          </div>

          <motion.div
            initial={{ opacity: 0, x: 16 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.5 }}
            className="md:border-l md:border-line md:pl-8 content-start pt-6 md:pt-0 border-t md:border-t-0 border-line"
          >
            {aboutItems.map((item) => (
              <motion.div
                key={item.label}
                onHoverStart={() => setHoveredAbout(item.label)}
                onHoverEnd={() => setHoveredAbout(null)}
                className="grid grid-cols-[80px_1fr] py-[12px] px-2 -mx-2 border-b border-line cursor-default gap-3 items-start transition-colors duration-150 hover:bg-fill"
              >
                <span className="font-mono text-[10px] tracking-[0.14em] uppercase text-accent pt-[1px]">{item.label}</span>
                <span
                  className="font-mono text-11 leading-[1.6] transition-colors duration-150"
                  style={{ color: hoveredAbout === item.label ? 'var(--ink)' : 'var(--ink-mute)' }}
                >
                  {item.value}
                </span>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── Projects ── */}
      <section className="px-5 md:px-8 py-14 md:py-20 border-t border-line">
        <SectionHeader label="work" title="Selected projects." meta={`${projects.length} total`} />
        <ProjectGrid />
      </section>

      {/* ── Timeline ── */}
      <section className="px-5 md:px-8 py-14 md:py-20 border-t border-line">
        <SectionHeader label="path" title="Trajectory." meta="2022 → present" />
        <HorizontalTimeline />
      </section>

      <Footer />
    </motion.div>
  )
}
