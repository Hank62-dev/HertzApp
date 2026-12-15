import { describe, expect, it } from 'vitest'
import { lineAt, namesOf, pickLyrics, searchesFor, type Version } from '@/features/lyrics/model/lyrics'
import { videoIdIn } from '@/shared/api/youtube'

const names = (title: string, artist: string) => namesOf({ title, artist: { id: '', name: artist } })
const mv = names('NƠI NÀY CÓ ANH | OFFICIAL MUSIC VIDEO | SƠN TÙNG M-TP', 'Sơn Tùng M-TP Official')
const version = (over: Partial<Version>): Version => ({ title: 'Nơi Này Có Anh', artist: 'Son Tung M-TP', duration: 260, plain: 'one\ntwo', timed: '[00:10.50] one\n[01:02.00] two', ...over })

describe('finding the song in a title', () => {
  it('drops what video titles add', () => expect(searchesFor(mv)[0]).toBe('NƠI NÀY CÓ ANH Sơn Tùng M-TP'))
  it('reads "artist - song (extra)"', () => expect(searchesFor(names('Coldplay - Yellow (Official Video)', 'Coldplay'))[0]).toBe('Yellow Coldplay'))
  it('searches the title alone when the channel is a label', () => expect(searchesFor(names('SOOBIN - Phía Sau Một Cô Gái', 'SpaceSpeakers'))).toContain('SOOBIN Phía Sau Một Cô Gái'))
})
describe('choosing the words', () => {
  it('uses the timing when the length agrees, whatever the accents', () => {
    const lyrics = pickLyrics([version({ duration: 183 }), version({ duration: 261 })], mv, 260)
    expect(lyrics).toEqual({ timed: true, lines: [{ at: 10.5, text: 'one' }, { at: 62, text: 'two' }] })
  })
  it('shows only the words for another cut', () => expect(pickLyrics([version({ duration: 183 })], mv, 260)).toEqual({ timed: false, lines: ['one', 'two'] }))
  it('refuses another song and another artist', () => {
    expect(pickLyrics([version({ title: 'Lạc Trôi' })], mv, 260)).toBeNull()
    expect(pickLyrics([version({ artist: 'Someone Else' })], mv, 260)).toBeNull()
  })
  it('finds the line being sung', () => { const lines = [{ at: 5, text: 'a' }, { at: 9, text: 'b' }]; expect([2, 5, 8, 40].map((t) => lineAt(lines, t))).toEqual([-1, 0, 0, 1]) })
})
it('reads YouTube links and nothing else', () => {
  for (const link of ['https://www.youtube.com/watch?v=FN7ALfpGxiI&t=3', 'youtu.be/FN7ALfpGxiI?si=x', 'https://music.youtube.com/watch?v=FN7ALfpGxiI', 'https://youtube.com/shorts/FN7ALfpGxiI']) expect(videoIdIn(link)).toBe('FN7ALfpGxiI')
  for (const other of ['lofi', 'https://example.com/watch?v=FN7ALfpGxiI', 'https://youtube.com/@channel', 'youtube']) expect(videoIdIn(other)).toBeNull()
})
