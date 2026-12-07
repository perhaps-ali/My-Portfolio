import { describe, expect, it } from 'vitest'
import { readableOnDark, relativeLuminance } from './color'

const luminanceOf = (hex: string) =>
  relativeLuminance([1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as unknown as [number, number, number])

describe('readableOnDark', () => {
  it('leaves already-bright colors untouched', () => {
    expect(readableOnDark('#61DAFB')).toBe('#61DAFB')
    expect(readableOnDark('#ffffff')).toBe('#ffffff')
  })

  it('lifts dark brand colors until they reach the minimum luminance', () => {
    const lifted = readableOnDark('#092E20')
    expect(lifted).not.toBe('#092E20')
    expect(luminanceOf(lifted)).toBeGreaterThanOrEqual(0.2)
  })

  it('keeps the hue family when lifting', () => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(readableOnDark('#880000').slice(i, i + 2), 16))
    expect(r).toBeGreaterThan(g)
    expect(r).toBeGreaterThan(b)
  })

  it('accepts 3-digit hex', () => {
    expect(luminanceOf(readableOnDark('#000'))).toBeGreaterThanOrEqual(0.2)
  })

  it('returns non-hex values unchanged', () => {
    expect(readableOnDark('var(--ink)')).toBe('var(--ink)')
    expect(readableOnDark('#12345')).toBe('#12345')
  })
})
