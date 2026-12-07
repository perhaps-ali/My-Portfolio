const HEX_PATTERN = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i
const DEFAULT_MIN_LUMINANCE = 0.2
const MIX_STEP = 0.05

type Rgb = readonly [number, number, number]

function parseHex(hex: string): Rgb | null {
  if (!HEX_PATTERN.test(hex)) return null
  const digits = hex.slice(1)
  const full = digits.length === 3 ? [...digits].map((d) => d + d).join('') : digits
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16)) as unknown as Rgb
}

function toHex([r, g, b]: Rgb): string {
  return `#${[r, g, b].map((c) => Math.round(c).toString(16).padStart(2, '0')).join('')}`
}

/** WCAG relative luminance, 0 (black) – 1 (white). */
export function relativeLuminance(rgb: Rgb): number {
  const [r, g, b] = rgb.map((channel) => {
    const c = channel / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/**
 * Lightens a brand color toward white just enough to stay visible on the near-black theme.
 * Colors already bright enough, and values that aren't hex, are returned unchanged.
 */
export function readableOnDark(hex: string, minLuminance = DEFAULT_MIN_LUMINANCE): string {
  const rgb = parseHex(hex)
  if (!rgb || relativeLuminance(rgb) >= minLuminance) return hex

  for (let mix = MIX_STEP; mix <= 1; mix += MIX_STEP) {
    const lifted = rgb.map((c) => c + (255 - c) * mix) as unknown as Rgb
    if (relativeLuminance(lifted) >= minLuminance) return toHex(lifted)
  }
  return '#ffffff'
}
