'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Search, Menu, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import SearchModal from './SearchModal'
import ContactOverlay from './ContactOverlay'
import GlitchText from './GlitchText'
import { hudCut } from '@/lib/hud'

const links = [
  { label: 'Home',  href: '/' },
  { label: 'Work',  href: '/work' },
  { label: 'About', href: '/about' },
]

export default function Nav() {
  const pathname = usePathname()
  const [menuOpen,    setMenuOpen]    = useState(false)
  const [searchOpen,  setSearchOpen]  = useState(false)
  const [contactOpen, setContactOpen] = useState(false)

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setSearchOpen((v) => !v)
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  return (
    <>
      <nav
        className="sticky top-0 z-50 grid items-center px-5 md:px-8 py-[14px] backdrop-blur-12
          grid-cols-[auto_auto] md:grid-cols-nav md:gap-8"
        style={{ background: 'rgb(10 10 10 / 0.86)' }}
      >
        <div aria-hidden className="neon-rule absolute inset-x-0 bottom-0 opacity-70" />
        {/* Brand */}
        <div className="flex items-center gap-[10px]">
          <div className="flex items-center gap-[3px]">
            <span className="glow-pulse w-[7px] h-[7px] rounded-full block" style={{ backgroundColor: 'var(--accent)' }} />
          </div>
          <Link href="/" className="font-display text-12 font-bold uppercase tracking-[0.12em] text-ink hover:text-accent transition-colors">
            <GlitchText text="muhammadali" />
          </Link>
          <span className="text-11 text-accent-2-bright hidden sm:inline">/v6.2026</span>
        </div>

        {/* Command Bar */}
        <button
          onClick={() => setSearchOpen(true)}
          className="hidden md:flex items-center gap-2 w-full max-w-480 mx-auto px-3 py-[6px] border border-line text-ink-mute cursor-pointer hover:border-accent-2-bright hover:text-ink hover:shadow-[0_0_16px_rgb(var(--accent-2-bright-rgb)/0.18)] transition active:scale-[0.98]"
          style={{ background: 'var(--fill)' }}
        >
          <Search size={12} />
          <span className="text-11 flex-1 text-left">Search projects…</span>
          <kbd className="border border-line px-[5px] py-[1px] text-10 tracking-005 font-mono">⌘K</kbd>
        </button>

        {/* Nav Links */}
        <div className="hidden md:flex gap-1 items-center">
          {links.map((l) => {
            const active = pathname === l.href || (l.href !== '/' && pathname.startsWith(l.href))
            return (
              <Link
                key={l.href}
                href={l.href}
                aria-current={active ? 'page' : undefined}
                className="relative text-11 tracking-005 px-3 py-[6px] transition-colors duration-200 hover:text-ink active:scale-[0.96] inline-block"
                style={{ color: active ? 'var(--ink)' : 'var(--ink-mute)' }}
              >
                {l.label}
                {active && (
                  <motion.span
                    layoutId="nav-active"
                    aria-hidden
                    className="absolute left-3 right-3 -bottom-[2px] h-[2px] bg-accent"
                    style={{ boxShadow: '0 0 10px var(--accent)' }}
                  />
                )}
              </Link>
            )
          })}
          <button
            onClick={() => setContactOpen(true)}
            className="hud-clip text-11 tracking-005 px-4 py-[6px] text-bg bg-accent cursor-pointer border-0 transition duration-200 hover:brightness-110 hover:shadow-[0_0_20px_rgb(var(--accent-rgb)/0.55)] ml-2 active:scale-[0.96]"
            style={hudCut(6)}
          >
            Contact
          </button>
        </div>

        {/* Status */}
        <div className="hidden md:flex items-center gap-[6px]">
          <span className="neon-flicker w-[7px] h-[7px] rounded-full block bg-accent-2-bright" style={{ boxShadow: '0 0 8px var(--accent-2-bright)' }} />
          <span className="text-11 tracking-005 text-ink-mute">Available</span>
        </div>

        {/* Mobile */}
        <div className="md:hidden justify-self-end flex items-center gap-2">
          <button
            onClick={() => setContactOpen(true)}
            className="hud-clip text-10 tracking-005 px-3 py-[5px] text-bg bg-accent cursor-pointer border-0 transition-transform active:scale-[0.94]"
            style={hudCut(5)}
          >
            Contact
          </button>
          <button
            className="bg-transparent border-0 text-ink cursor-pointer leading-none p-[10px] -m-[10px] transition-transform active:scale-90"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
          >
            <Menu size={20} />
          </button>
        </div>
      </nav>

      {/* Mobile overlay */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="grid-bg fixed inset-0 z-[100] flex flex-col justify-center items-center gap-8 bg-bg"
          >
            <button
              onClick={() => setMenuOpen(false)}
              className="absolute top-5 right-8 bg-transparent border-0 text-ink cursor-pointer p-[10px] -m-[10px] transition-transform active:scale-90"
              aria-label="Close menu"
            >
              <X size={22} />
            </button>
            <button
              onClick={() => { setMenuOpen(false); setSearchOpen(true) }}
              className="flex items-center gap-2 border border-line px-4 py-2 text-ink-mute text-12 cursor-pointer bg-transparent transition-transform active:scale-95"
            >
              <Search size={13} />
              Search…
            </button>
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setMenuOpen(false)}
                className="font-display font-bold uppercase tracking-[0.06em] text-36 text-ink hover:text-accent transition active:scale-95 inline-block"
              >
                <GlitchText text={l.label} />
              </Link>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
      <ContactOverlay open={contactOpen} onClose={() => setContactOpen(false)} />
    </>
  )
}
