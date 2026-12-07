import { describe, expect, it } from 'vitest'
import {
  BURST_END,
  CAPTION_WORD_COUNT,
  STACK_ASSEMBLED_BY,
  STACK_ASSEMBLE_START,
  TEXT_FADE_END,
  TRAVEL_END,
  scrollChoreography,
  stackAssembly,
} from './scrollChoreography'

describe('scrollChoreography', () => {
  it('starts with an intact core at its anchor and the copy fully visible', () => {
    expect(scrollChoreography(0)).toEqual({
      travel: 0, scale: 1, dissolve: 0, fade: 1, textOpacity: 1, caption: [0, 0, 0], stackTitle: 0,
    })
  })

  it('hides the copy before the core finishes travelling', () => {
    const frame = scrollChoreography(TEXT_FADE_END)
    expect(frame.textOpacity).toBe(0)
    expect(frame.travel).toBeLessThan(1)
  })

  it('reaches the centre at full size before the burst begins', () => {
    const frame = scrollChoreography(TRAVEL_END)
    expect(frame.travel).toBe(1)
    expect(frame.scale).toBeGreaterThan(1)
    expect(frame.dissolve).toBe(0)
  })

  it('is fully burst by the end of the burst phase', () => {
    expect(scrollChoreography(BURST_END).dissolve).toBe(1)
  })

  it('keeps the particle field as a dimmed backdrop at the end instead of removing it', () => {
    const { fade } = scrollChoreography(1)
    expect(fade).toBeGreaterThan(0)
    expect(fade).toBeLessThan(1)
  })

  it('reveals caption words one after another, then clears them before the stack arrives', () => {
    expect(scrollChoreography(0.2).caption).toEqual(Array(CAPTION_WORD_COUNT).fill(0))
    const partial = scrollChoreography(0.33).caption
    expect(partial[0]).toBe(1)
    expect(partial[2]).toBe(0)
    expect(scrollChoreography(0.48).caption).toEqual(Array(CAPTION_WORD_COUNT).fill(1))
    expect(scrollChoreography(STACK_ASSEMBLE_START).caption).toEqual(Array(CAPTION_WORD_COUNT).fill(0))
  })

  it('shows the stack title once the caption has gone', () => {
    expect(scrollChoreography(0.4).stackTitle).toBe(0)
    expect(scrollChoreography(0.7).stackTitle).toBe(1)
  })

  it('clamps out-of-range and non-finite progress', () => {
    expect(scrollChoreography(-3)).toEqual(scrollChoreography(0))
    expect(scrollChoreography(9)).toEqual(scrollChoreography(1))
    expect(scrollChoreography(Number.NaN)).toEqual(scrollChoreography(0))
  })

  it('never moves backwards as progress increases', () => {
    let previous = scrollChoreography(0)
    for (let p = 0.05; p <= 1; p += 0.05) {
      const frame = scrollChoreography(p)
      expect(frame.travel).toBeGreaterThanOrEqual(previous.travel)
      expect(frame.dissolve).toBeGreaterThanOrEqual(previous.dissolve)
      expect(frame.fade).toBeLessThanOrEqual(previous.fade)
      expect(frame.textOpacity).toBeLessThanOrEqual(previous.textOpacity)
      expect(frame.stackTitle).toBeGreaterThanOrEqual(previous.stackTitle)
      previous = frame
    }
  })
})

describe('stackAssembly', () => {
  it('keeps every item scattered before assembly starts', () => {
    expect(stackAssembly(STACK_ASSEMBLE_START, 0, 10)).toBe(0)
    expect(stackAssembly(0.3, 9, 10)).toBe(0)
  })

  it('assembles every item by the assembly deadline', () => {
    for (let index = 0; index < 10; index++) {
      expect(stackAssembly(STACK_ASSEMBLED_BY, index, 10)).toBe(1)
    }
  })

  it('brings earlier items in before later ones', () => {
    const p = STACK_ASSEMBLE_START + 0.1
    expect(stackAssembly(p, 0, 10)).toBeGreaterThan(stackAssembly(p, 9, 10))
  })

  it('handles a single item and invalid indices', () => {
    expect(stackAssembly(STACK_ASSEMBLED_BY, 0, 1)).toBe(1)
    expect(stackAssembly(1, 5, 3)).toBe(0)
    expect(stackAssembly(1, -1, 3)).toBe(0)
    expect(stackAssembly(1, 0, 0)).toBe(0)
  })
})
