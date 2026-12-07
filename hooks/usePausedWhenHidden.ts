'use client'
import { useRef } from 'react'
import { useInView } from 'framer-motion'

/**
 * Returns a ref and a `data-paused` value for decorative CSS-animated visuals,
 * so they stop animating while scrolled off screen (see `.paused-when-hidden` in globals.css).
 */
export function usePausedWhenHidden<Element extends HTMLElement = HTMLDivElement>() {
  const ref = useRef<Element>(null)
  const isVisible = useInView(ref, { amount: 0.15 })
  return { ref, paused: isVisible ? 'false' : 'true' } as const
}
