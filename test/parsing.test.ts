import { describe, expect, it } from 'vitest'
import { tracksSchema } from '@/entities/track'
import { useLibrary } from '@/features/library'
import { markDown, sources } from '@/shared/api/picture'
import { dominantHue, oklch } from '@/shared/lib/color'
import { formatLength, formatTime } from '@/shared/lib/format'
import { analyse, FIGURES, figureFor } from '@/widgets/player/model/figures'

const raw = { id: 'a', title: ' Song ', duration: 90, user: { id: 'u', name: 'Artist' }, artwork: { '480x480': 'https://one.test/x/480.jpg', mirrors: ['https://two.test'] } }

describe('Audius data', () => {
  it('reads a track', () => expect(tracksSchema.parse([raw])[0]).toMatchObject({ id: 'a', title: 'Song', artist: { name: 'Artist' }, duration: 90 }))
  it('leaves out gated, removed and malformed tracks', () => expect(tracksSchema.parse([{ ...raw, is_stream_gated: true }, { ...raw, is_streamable: false }, { id: 1 }, null, raw])).toHaveLength(1))
  it('lists the mirrors of a picture', () => expect(sources(tracksSchema.parse([raw])[0]!.cover!, 'large')).toEqual(['https://one.test/x/480.jpg', 'https://two.test/x/480.jpg']))
  it('tries a server that is down last', () => {
    const { cover } = tracksSchema.parse([{ ...raw, artwork: { '480x480': 'https://dead.test/x/480.jpg', mirrors: ['https://alive.test'] } }])[0]!
    markDown('https://dead.test/other.jpg')
    expect(sources(cover!, 'large')).toEqual(['https://alive.test/x/480.jpg', 'https://dead.test/x/480.jpg'])
  })
})
describe('plate', () => {
  it('finds the strongest note', () => { const bins = new Uint8Array(2048); bins[41] = 220; expect(analyse({ bins, hertzPerBin: 10.75 })?.hertz).toBeCloseTo(440, -1) })
  it('reports silence', () => expect(analyse({ bins: new Uint8Array(2048), hertzPerBin: 10.75 })).toBeNull())
  it('gives higher notes later figures, always inside the list', () => { expect(figureFor(1)).toBe(0); expect(figureFor(440)).toBeGreaterThan(figureFor(110)); expect(figureFor(99_999)).toBe(FIGURES.length - 1) })
})
describe('color', () => {
  it('finds the hue of a picture and none in grey', () => {
    const [r, g, b] = oklch(0.6, 0.15, 250).map((v) => Math.round(v * 255))
    expect(Math.abs(dominantHue(new Uint8ClampedArray([r!, g!, b!, 255]))! - 250)).toBeLessThanOrEqual(15)
    expect(dominantHue(new Uint8ClampedArray([128, 128, 128, 255]))).toBeNull()
  })
})
describe('library', () => {
  it('likes, unlikes, and adds a track to a playlist once', () => {
    const track = tracksSchema.parse([raw])[0]!
    const { toggleLike, createPlaylist, addToPlaylist } = useLibrary.getState()
    toggleLike(track); expect(useLibrary.getState().liked).toHaveLength(1); toggleLike(track); expect(useLibrary.getState().liked).toHaveLength(0)
    const id = createPlaylist('Mix'); expect(addToPlaylist(id, track)).toBe(true); expect(addToPlaylist(id, track)).toBe(false)
  })
})
it('formats time', () => { expect(formatTime(65)).toBe('1:05'); expect(formatTime(3725)).toBe('1:02:05'); expect(formatTime(NaN)).toBe('0:00') })
it('puts a length in words', () => { expect(formatLength(20)).toBe('1 phút'); expect(formatLength(1680)).toBe('28 phút'); expect(formatLength(7200)).toBe('2 giờ'); expect(formatLength(24_300)).toBe('6 giờ 45 phút') })
