/** Scroll phases of the pinned hero, as fractions of the stage's scroll distance. */
export const TEXT_FADE_END = 0.15
export const TRAVEL_END = 0.22
export const BURST_END = 0.55

const GROWTH = 0.65

export const CAPTION_WORD_COUNT = 3
const CAPTION_START = 0.26
const CAPTION_STAGGER = 0.07
const CAPTION_FADE_IN = 0.06
const CAPTION_OUT_START = 0.5
const CAPTION_OUT_END = 0.58

/** The stack assembles out of the particle field after the caption clears. */
export const STACK_TITLE_START = 0.56
const STACK_TITLE_END = 0.62
export const STACK_ASSEMBLE_START = 0.58
const STACK_ASSEMBLE_STAGGER = 0.18
const STACK_ITEM_SPAN = 0.12
export const STACK_ASSEMBLED_BY = STACK_ASSEMBLE_START + STACK_ASSEMBLE_STAGGER + STACK_ITEM_SPAN

/** The particle field dims, but stays as a backdrop, while the stage releases. */
const FIELD_DIM_START = 0.9
const FIELD_MIN_OPACITY = 0.4

export interface ScrollFrame {
  /** 0 = core at its anchor, 1 = core at screen centre. */
  travel: number
  /** Core scale multiplier. */
  scale: number
  /** 0 = intact, 1 = particles fully burst into a field. */
  dissolve: number
  /** Canvas opacity. */
  fade: number
  /** Opacity of the hero copy and callouts. */
  textOpacity: number
  /** Opacity of each burst-caption word, revealed one after another during the burst. */
  caption: number[]
  /** Opacity of the stack section heading. */
  stackTitle: number
}

function smoothstep(edge0: number, edge1: number, value: number): number {
  const t = Math.min(1, Math.max(0, (value - edge0) / (edge1 - edge0)))
  return t * t * (3 - 2 * t)
}

function clampProgress(progress: number): number {
  return Number.isFinite(progress) ? Math.min(1, Math.max(0, progress)) : 0
}

/** Maps pinned-scroll progress (0–1, clamped) to the hero's choreography. */
export function scrollChoreography(progress: number): ScrollFrame {
  const p = clampProgress(progress)
  const travel = smoothstep(0, TRAVEL_END, p)

  return {
    travel,
    scale: 1 + GROWTH * travel,
    dissolve: smoothstep(TRAVEL_END, BURST_END, p),
    fade: 1 - (1 - FIELD_MIN_OPACITY) * smoothstep(FIELD_DIM_START, 1, p),
    textOpacity: 1 - smoothstep(0, TEXT_FADE_END, p),
    caption: Array.from({ length: CAPTION_WORD_COUNT }, (_, index) => {
      const start = CAPTION_START + index * CAPTION_STAGGER
      return smoothstep(start, start + CAPTION_FADE_IN, p) * (1 - smoothstep(CAPTION_OUT_START, CAPTION_OUT_END, p))
    }),
    stackTitle: smoothstep(STACK_TITLE_START, STACK_TITLE_END, p),
  }
}

/**
 * How far one stack item has flown into place, 0 (scattered in the field) – 1 (assembled).
 * Items are staggered by index so the stack builds up rather than snapping in at once.
 */
export function stackAssembly(progress: number, index: number, count: number): number {
  if (count <= 0 || index < 0 || index >= count) return 0
  const start = STACK_ASSEMBLE_START + (count === 1 ? 0 : (index / (count - 1)) * STACK_ASSEMBLE_STAGGER)
  return smoothstep(start, start + STACK_ITEM_SPAN, clampProgress(progress))
}
