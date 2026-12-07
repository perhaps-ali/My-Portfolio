'use client'
import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import CursorGlow from '@/components/CursorGlow'
import GlitchText from '@/components/GlitchText'
import HeroCallout from '@/components/HeroCallout'
import NeonButton from '@/components/NeonButton'
import CoreGlowOrb from '@/components/neural-core/CoreGlowOrb'
import NeuralCoreLazy from '@/components/neural-core/NeuralCoreLazy'
import StackConstellation from './StackConstellation'
import { scrollChoreography } from '@/lib/neural-core/scrollChoreography'

const HERO_CALLOUTS = [
  { label: 'status',   value: 'available',             side: 'left',  highlight: true,  positionClassName: 'top-[10%] left-0' },
  { label: 'role',     value: 'software engineer',     side: 'right', highlight: false, positionClassName: 'top-[20%] right-0' },
  { label: 'open_to',  value: 'full-time · freelance', side: 'left',  highlight: false, positionClassName: 'bottom-[20%] left-0' },
  { label: 'location', value: 'Lahore, PK · GMT+5',    side: 'right', highlight: false, positionClassName: 'bottom-[8%] right-0' },
] as const

const NAME_LINES = [
  { word: 'Muhammad', gradient: 'text-gradient-cerulean' },
  { word: 'Ali',      gradient: 'text-gradient-rose' },
]

const CAPTION_WORDS = [
  { text: 'Interfaces.',     className: 'text-gradient-cerulean' },
  { text: 'Infrastructure.', className: 'text-ink' },
  { text: 'Intelligence.',   className: 'text-gradient-rose' },
]

const COPY_LIFT_PX = 70
const HINT_FADE_END = 0.06
const HIDDEN_BELOW_OPACITY = 0.02

/**
 * Pinned hero: the copy fades as you scroll while the neural core travels to centre and bursts.
 * The stage is taller than the viewport; its sticky inner layer stays on screen for the whole sequence.
 */
export default function HeroStage() {
  const stageRef = useRef<HTMLElement>(null)
  const reduceMotion = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: stageRef, offset: ['start start', 'end end'] })

  const copyOpacity = useTransform(scrollYProgress, (p) => scrollChoreography(p).textOpacity)
  const copyY = useTransform(copyOpacity, (opacity) => (1 - opacity) * -COPY_LIFT_PX)
  // Faded copy must not stay clickable or focus-reachable.
  const copyVisibility = useTransform(copyOpacity, (opacity) => (opacity < HIDDEN_BELOW_OPACITY ? 'hidden' : 'visible'))
  // Function mappings keep these on the JS path; Framer's native scroll-timeline path misreads the pinned stage.
  const hintOpacity = useTransform(scrollYProgress, (p) => Math.max(0, 1 - p / HINT_FADE_END))
  const captionWord0 = useTransform(scrollYProgress, (p) => scrollChoreography(p).caption[0])
  const captionWord1 = useTransform(scrollYProgress, (p) => scrollChoreography(p).caption[1])
  const captionWord2 = useTransform(scrollYProgress, (p) => scrollChoreography(p).caption[2])
  const captionOpacities = [captionWord0, captionWord1, captionWord2]

  const copyStyle = reduceMotion ? undefined : { opacity: copyOpacity, y: copyY, visibility: copyVisibility }

  return (
    <section ref={stageRef} data-scroll-stage className="relative h-[340vh] motion-reduce:h-auto">
      <div className="sticky top-0 h-screen min-h-[640px] overflow-hidden grid-bg border-b border-line motion-reduce:relative motion-reduce:h-auto">
        <CursorGlow />
        <NeuralCoreLazy className="absolute inset-0 cursor-crosshair" />

        <motion.div
          style={copyStyle}
          className="relative z-10 h-full grid grid-cols-1 lg:grid-cols-2 gap-8 items-center px-5 md:px-8 pt-24 pb-16 pointer-events-none"
        >
          <div className="pointer-events-auto self-end lg:self-center">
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

            <h1 className="font-display font-bold uppercase leading-[0.98] tracking-[0.02em] mb-7 text-[clamp(36px,9vw,72px)] lg:text-[clamp(52px,5.4vw,92px)]">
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

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.45 }}
              className="font-sans text-18 md:text-22 leading-[1.5] text-ink-mute max-w-[540px] mb-9"
            >
              2–3 years building interfaces for finance, automotive, and data systems —
              the kind that <span className="text-accent font-medium">must not fail.</span>
            </motion.p>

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

          {/* The core renders full-screen; this box tells it where to sit and how big to be before the scroll sequence */}
          <div data-core-anchor className="relative hidden lg:block w-[min(500px,64vh)] aspect-square justify-self-center">
            <CoreGlowOrb />
            {HERO_CALLOUTS.map((callout, i) => (
              <HeroCallout key={callout.label} {...callout} delay={0.9 + i * 0.12} />
            ))}
          </div>
        </motion.div>

        {!reduceMotion && (
          <p className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-1 md:gap-2 pointer-events-none text-center">
            {CAPTION_WORDS.map((word, index) => (
              <motion.span
                key={word.text}
                style={{ opacity: captionOpacities[index] }}
                className={`font-display font-bold uppercase tracking-[0.04em] leading-none text-[clamp(30px,6.5vw,88px)] ${word.className}`}
              >
                {word.text}
              </motion.span>
            ))}
          </p>
        )}

        <StackConstellation progress={scrollYProgress} isStatic={Boolean(reduceMotion)} />

        <motion.div
          aria-hidden
          style={reduceMotion ? { display: 'none' } : { opacity: hintOpacity }}
          className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 hidden md:flex flex-col items-center gap-2 pointer-events-none"
        >
          <span className="font-mono text-[9px] tracking-[0.3em] uppercase text-ink-mute">scroll</span>
          <span className="relative block w-px h-10 overflow-hidden" style={{ background: 'var(--line-strong)' }}>
            <span className="scroll-hint-dot absolute left-0 top-0 w-px h-3 bg-accent" style={{ boxShadow: '0 0 6px var(--accent)' }} />
          </span>
        </motion.div>
      </div>
    </section>
  )
}
