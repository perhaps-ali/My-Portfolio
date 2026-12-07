import { Color } from 'three'

export interface CorePalette {
  cool: Color
  coolDeep: Color
  hot: Color
  flare: Color
}

// Fallbacks mirror the tokens in app/globals.css; read at runtime so the theme stays the single source of truth.
const FALLBACK = {
  '--accent-2-bright': '#3fc5f0',
  '--accent-2': '#007ba7',
  '--accent': '#ff2d95',
} as const

const FLARE = '#ffd6ec'

function readToken(styles: CSSStyleDeclaration, token: keyof typeof FALLBACK): Color {
  const value = styles.getPropertyValue(token).trim()
  return new Color(value || FALLBACK[token])
}

export function readCorePalette(root: HTMLElement = document.documentElement): CorePalette {
  const styles = getComputedStyle(root)
  return {
    cool: readToken(styles, '--accent-2-bright'),
    coolDeep: readToken(styles, '--accent-2'),
    hot: readToken(styles, '--accent'),
    flare: new Color(FLARE),
  }
}
