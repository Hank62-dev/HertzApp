/**
 * Ernst Chladni's figures: sand on a vibrating plate gathers where the plate stays still.
 * Each figure is a pair of wave counts (n, m) and a sign. Higher notes make finer patterns.
 */
export type Figure = readonly [n: number, m: number, sign: 1 | -1]
export const FIGURES: Figure[] = [
  [1, 2, -1], [1, 3, 1], [2, 3, -1], [1, 4, -1], [2, 4, 1], [1, 5, 1], [3, 4, -1], [2, 5, -1], [3, 5, 1], [1, 6, -1], [2, 6, 1], [4, 5, -1],
  [3, 6, -1], [1, 7, 1], [4, 6, 1], [3, 7, 1], [5, 6, -1], [2, 8, 1], [5, 7, 1], [4, 8, 1], [3, 9, 1], [6, 8, 1], [5, 9, 1], [7, 9, 1],
]
const LOWEST_HZ = 55
const HIGHEST_HZ = 3_500

export function figureFor(hertz: number): number {
  const place = Math.log(hertz / LOWEST_HZ) / Math.log(HIGHEST_HZ / LOWEST_HZ)
  return Math.min(FIGURES.length - 1, Math.max(0, Math.floor(place * FIGURES.length)))
}
/** A resting figure that belongs to one track. */
export function figureOf(id: string): number {
  let hash = 0
  for (const char of id) hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  return hash % FIGURES.length
}

export interface Reading { hertz: number; level: number }
/** The strongest frequency and the overall loudness (0 to 1). Null when it is silent. */
export function analyse({ bins, hertzPerBin }: { bins: Uint8Array; hertzPerBin: number }): Reading | null {
  const from = Math.ceil(LOWEST_HZ / hertzPerBin)
  const to = Math.min(bins.length, Math.floor(HIGHEST_HZ / hertzPerBin))
  let best = from
  let strongest = 0
  let sum = 0
  for (let i = from; i < to; i++) {
    const value = bins[i]!
    sum += value
    // Bass always carries more energy, so higher notes get a head start.
    const weighted = value * (1 + 0.16 * Math.log2(i / from))
    if (weighted > strongest) { strongest = weighted; best = i }
  }
  if (strongest < 12) return null
  return { hertz: best * hertzPerBin, level: Math.min(1, sum / (to - from) / 150) }
}
