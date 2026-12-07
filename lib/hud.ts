import type { CSSProperties } from 'react'

/** Corner-cut size for elements using the `.hud-clip` class. */
export function hudCut(px: number): CSSProperties {
  return { '--cut': `${px}px` } as CSSProperties
}
