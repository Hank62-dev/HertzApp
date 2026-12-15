import { expect, it } from 'vitest'
import { bandsOf } from '@/features/player/model/bands'

const sound = (fill: (bin: number) => number) => ({ bins: Uint8Array.from({ length: 2048 }, (_, i) => fill(i)), hertzPerBin: 44_100 / 4096 })

it('keeps every band between 0 and 1', () => {
  expect(bandsOf(sound(() => 0), 8)).toEqual(Array(8).fill(0))
  expect(Math.max(...bandsOf(sound(() => 255), 32))).toBe(1)
})
it('puts low notes first and high notes last', () => {
  const strongest = (bands: number[]) => bands.indexOf(Math.max(...bands))
  expect(strongest(bandsOf(sound((i) => (i * 10.77 < 90 ? 255 : 0)), 8))).toBe(0)
  expect(strongest(bandsOf(sound((i) => (i * 10.77 > 5_000 ? 255 : 0)), 8))).toBe(7)
})
