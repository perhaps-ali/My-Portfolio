import { describe, expect, it } from 'vitest'
import {
  PARTICLES_DESKTOP,
  PARTICLES_LOW_END,
  PARTICLES_MOBILE,
  PARTICLES_TABLET,
  pickParticleBudget,
} from './particleBudget'

describe('pickParticleBudget', () => {
  it('scales the count with viewport width', () => {
    expect(pickParticleBudget({ viewportWidth: 375 })).toBe(PARTICLES_MOBILE)
    expect(pickParticleBudget({ viewportWidth: 800 })).toBe(PARTICLES_TABLET)
    expect(pickParticleBudget({ viewportWidth: 1440 })).toBe(PARTICLES_DESKTOP)
  })

  it('uses the larger tier exactly at each breakpoint', () => {
    expect(pickParticleBudget({ viewportWidth: 640 })).toBe(PARTICLES_TABLET)
    expect(pickParticleBudget({ viewportWidth: 1024 })).toBe(PARTICLES_DESKTOP)
  })

  it('caps low-core devices', () => {
    expect(pickParticleBudget({ viewportWidth: 1440, hardwareConcurrency: 4 })).toBe(PARTICLES_LOW_END)
    expect(pickParticleBudget({ viewportWidth: 1440, hardwareConcurrency: 8 })).toBe(PARTICLES_DESKTOP)
  })

  it('ignores an unknown or zero core count', () => {
    expect(pickParticleBudget({ viewportWidth: 1440, hardwareConcurrency: 0 })).toBe(PARTICLES_DESKTOP)
  })

  it('falls back to the mobile budget for invalid widths', () => {
    expect(pickParticleBudget({ viewportWidth: 0 })).toBe(PARTICLES_MOBILE)
    expect(pickParticleBudget({ viewportWidth: Number.NaN })).toBe(PARTICLES_MOBILE)
  })
})
