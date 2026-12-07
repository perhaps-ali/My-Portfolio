'use client'
import { useState } from 'react'
import { motion } from 'framer-motion'
import SectionHeader from '@/components/SectionHeader'
import SchematicStrip from '@/components/SchematicStrip'
import ProjectGrid from '@/components/ProjectGrid'
import HorizontalTimeline from '@/components/HorizontalTimeline'
import Footer from '@/components/Footer'
import CursorGlow from '@/components/CursorGlow'
import NeonGrid from '@/components/NeonGrid'
import NeonFrame from '@/components/NeonFrame'
import NeonButton from '@/components/NeonButton'
import GlitchText from '@/components/GlitchText'
import { projects } from '@/lib/projects'

const statusFields = [
  { key: 'status',    val: 'available',              highlight: true },
  { key: 'location',  val: 'Lahore, PK · GMT+5',    highlight: false },
  { key: 'role',      val: 'software engineer',      highlight: false },
  { key: 'exp',       val: '2–3 yrs production',      highlight: false },
  { key: 'open_to',   val: 'full-time · freelance',  highlight: false },
  { key: 'stack',     val: 'Next.js / FastAPI / DRF', highlight: false },
  { key: 'avail',     val: 'Q3 2026',                highlight: false },
]

const aboutItems = [
  { label: 'Stack',    value: 'React · Next.js · FastAPI · Django' },
  { label: 'Location', value: 'Lahore, Pakistan · GMT+5' },
  { label: 'Process',  value: 'Design-led, clean components, ship daily.' },
  { label: 'Contact',  value: 'muhammaddali908@gmail.com' },
]

const NAME_LINES = [
  { word: 'Muhammad', gradient: 'text-gradient-cerulean' },
  { word: 'Ali',      gradient: 'text-gradient-rose' },
]

const TERMINAL_DOTS = ['var(--accent)', 'var(--accent-2-bright)', 'var(--ink-mute)']

export default function Home() {
  const [hoveredAbout, setHoveredAbout] = useState<string | null>(null)

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
    >
      {/* ── Hero ── */}
      <section className="grid-bg relative border-b border-line overflow-hidden px-5 md:px-8 pt-12 pb-0 md:pt-16 md:pb-0">
        <CursorGlow />

        {/* Two-column layout on desktop */}
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-0 lg:gap-12 items-start">

          {/* Left — name block */}
          <div>
            {/* Eyebrow */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05, duration: 0.4 }}
              className="flex items-center gap-2 mb-6"
            >
              <span className="neon-flicker inline-block w-[6px] h-[6px] rounded-full bg-accent shrink-0" style={{ boxShadow: '0 0 8px var(--accent)' }} />
              <span className="font-mono text-10 tracking-[0.18em] uppercase text-accent-2-bright">
                engineer.portfolio · build 2026
              </span>
            </motion.div>

            {/* Name */}
            <h1
              className="font-display font-bold uppercase leading-[0.98] tracking-[0.02em] mb-7"
              style={{ fontSize: 'clamp(36px, 7.8vw, 120px)' }}
            >
              {NAME_LINES.map(({ word, gradient }, wi) => (
                <span key={word} className="block">
                  <GlitchText text={word} playOnMount={wi === 1} className="cursor-default">
                    {word.split('').map((letter, li) => (
                      <motion.span
                        key={`${wi}-${li}`}
                        initial={{ opacity: 0, y: 24, filter: 'blur(6px)' }}
                        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                        transition={{ delay: 0.08 + wi * 0.12 + li * 0.025, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                        className={`inline-block ${gradient}`}
                      >
                        {letter}
                      </motion.span>
                    ))}
                  </GlitchText>
                </span>
              ))}
            </h1>

            {/* Tagline */}
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.45 }}
              className="font-sans text-18 md:text-22 leading-[1.5] text-ink-mute max-w-[540px] mb-9"
            >
              2–3 years building interfaces for finance, automotive, and data systems —
              the kind that <span className="text-accent font-medium">must not fail.</span>
            </motion.p>

            {/* Actions */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.62, duration: 0.45 }}
              className="flex flex-wrap items-center gap-x-8 gap-y-4"
            >
              <NeonButton href="/work">View my work</NeonButton>
              <NeonButton href="#contact" variant="ghost" withArrow={false}>Get in touch</NeonButton>
            </motion.div>
          </div>

          {/* Right — terminal status panel */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.55, duration: 0.5 }}
            className="hidden lg:block self-start mt-1"
            style={{ filter: 'drop-shadow(0 0 22px rgb(var(--accent-2-bright-rgb) / 0.12))' }}
          >
            <NeonFrame cut={14} innerClassName="bg-bg/90 backdrop-blur-sm">
              {/* Title bar — terminal chrome */}
              <div
                className="flex items-center gap-2 px-4 py-[9px] border-b"
                style={{ borderColor: 'var(--line-strong)', background: 'var(--bg-soft)' }}
              >
                {TERMINAL_DOTS.map((color) => (
                  <span key={color} className="w-[8px] h-[8px] rounded-full" style={{ background: color, boxShadow: `0 0 6px ${color}` }} />
                ))}
                <span className="flex-1" />
                <span className="font-mono text-[9px] tracking-[0.18em] text-accent-2-bright">sys.status</span>
                <span className="flex-1" />
              </div>

              {/* Prompt line */}
              <div className="px-4 pt-3 pb-1">
                <span className="font-mono text-[10px] text-accent">$ </span>
                <span className="font-mono text-[10px] text-ink-mute">whoami --verbose</span>
              </div>

              {/* Output rows */}
              <div className="px-4 pb-4">
                {statusFields.map((f, i) => (
                  <motion.div
                    key={f.key}
                    initial={{ opacity: 0, x: -4 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.7 + i * 0.07 }}
                    className="flex gap-0 leading-[1.85]"
                  >
                    <span className="font-mono text-[10px] w-[80px] shrink-0 text-accent-2-bright">
                      {f.key}
                    </span>
                    <span className="font-mono text-[10px] mr-2 text-ink-mute">:</span>
                    <span
                      className="font-mono text-[10px]"
                      style={{ color: f.highlight ? 'var(--accent)' : 'var(--ink)' }}
                    >
                      {f.val}
                    </span>
                  </motion.div>
                ))}

                {/* Blinking cursor */}
                <motion.div
                  className="flex items-center gap-1 mt-1"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1.25 }}
                >
                  <span className="font-mono text-[10px] text-accent">$ </span>
                  <span
                    className="inline-block w-[6px] h-[12px]"
                    style={{
                      background: 'var(--accent)',
                      boxShadow: '0 0 8px var(--accent)',
                      animation: 'cursor-blink 1.1s step-end infinite',
                    }}
                  />
                </motion.div>
              </div>
            </NeonFrame>
          </motion.div>
        </div>

        {/* Horizon band — grid floor sits below the copy so it never runs under text */}
        <div className="relative h-24 md:h-36 -mx-5 md:-mx-8 mt-6 overflow-hidden">
          <NeonGrid className="h-full" />
        </div>

        {/* SchematicStrip — full width, below name, inside hero */}
        <SchematicStrip />
      </section>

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
