import type { Sound } from './engine'

const LOWEST_HZ = 60
const HIGHEST_HZ = 7_000
/** High notes carry less energy. This evens them out so every band moves about as much. */
const TILT = 0.9

/** The spectrum as `count` values from 0 to 1, from low to high, spaced the way pitch is heard. */
export function bandsOf({ bins, hertzPerBin }: Sound, count: number): number[] {
  const edge = (i: number) => (LOWEST_HZ * (HIGHEST_HZ / LOWEST_HZ) ** (i / count)) / hertzPerBin
  return Array.from({ length: count }, (_, band) => {
    const from = Math.min(bins.length - 1, Math.floor(edge(band)))
    const to = Math.min(bins.length, Math.max(from + 1, Math.ceil(edge(band + 1))))
    let sum = 0
    for (let i = from; i < to; i++) sum += bins[i]!
    return Math.min(1, (sum / (to - from) / 255) * (1 + (TILT * band) / count))
  })
}
