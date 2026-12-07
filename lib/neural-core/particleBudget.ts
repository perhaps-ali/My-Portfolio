export interface DeviceProfile {
  viewportWidth: number
  /** `navigator.hardwareConcurrency`; undefined when the browser hides it. */
  hardwareConcurrency?: number
}

export const PARTICLES_DESKTOP = 10_000
export const PARTICLES_TABLET = 7_000
export const PARTICLES_MOBILE = 4_000
export const PARTICLES_LOW_END = 3_000

const MOBILE_MAX_WIDTH = 640
const TABLET_MAX_WIDTH = 1024
const LOW_END_MAX_CORES = 4

/** Particle count for the neural core, scaled down for small screens and low-core devices. */
export function pickParticleBudget({ viewportWidth, hardwareConcurrency }: DeviceProfile): number {
  if (!Number.isFinite(viewportWidth) || viewportWidth <= 0) return PARTICLES_MOBILE

  const byWidth =
    viewportWidth < MOBILE_MAX_WIDTH ? PARTICLES_MOBILE
    : viewportWidth < TABLET_MAX_WIDTH ? PARTICLES_TABLET
    : PARTICLES_DESKTOP

  const isLowEnd = hardwareConcurrency !== undefined && hardwareConcurrency > 0 && hardwareConcurrency <= LOW_END_MAX_CORES
  return isLowEnd ? Math.min(byWidth, PARTICLES_LOW_END) : byWidth
}
