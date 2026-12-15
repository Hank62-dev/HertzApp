import { describe, expect, it } from 'vitest'
import type { Track } from '@/entities/track'
import { append, EMPTY, playNext, remove, setShuffle, start, type Queue } from '@/features/player/model/queue'

const track = (id: string): Track => ({ id, title: id, artist: { id: 'a', name: 'A' }, cover: null, duration: 60, genre: null, plays: 0 })
const list = ['1', '2', '3', '4', '5'].map(track)
const ids = (q: Queue) => q.entries.map((e) => e.track.id).join('')
const now = (q: Queue) => q.entries[q.index]?.track.id

describe('play queue', () => {
  it('plays from the chosen track', () => { const q = start(list, 2, false); expect(ids(q)).toBe('12345'); expect(now(q)).toBe('3') })
  it('starts shuffled with the chosen track first and every track once', () => {
    const q = start(list, 2, true)
    expect(now(q)).toBe('3'); expect(q.index).toBe(0); expect([...ids(q)].sort().join('')).toBe('12345')
  })
  it('goes back to the original order when shuffle is turned off', () => {
    const q = setShuffle(start(list, 2, true, () => 0), false)
    expect(ids(q)).toBe('12345'); expect(now(q)).toBe('3')
  })
  it('shuffling leaves what already played alone', () => {
    const q = setShuffle(start(list, 2, false), true, () => 0)
    expect(ids(q).slice(0, 3)).toBe('123'); expect(now(q)).toBe('3')
  })
  it('keeps tracks queued while shuffled when shuffle is turned off', () => {
    const q = setShuffle(playNext(start(list, 0, true), track('x')), false)
    expect(ids(q)).toBe('12345x'); expect(now(q)).toBe('1')
  })
  it('queues next and last, the same track twice if asked', () => { const q = append(playNext(start(list, 0, false), track('2')), track('9')); expect(ids(q)).toBe('1223459') })
  it('removes others but never the current track', () => {
    const q = start(list, 2, false)
    expect(now(remove(q, q.entries[0]!.key))).toBe('3'); expect(ids(remove(q, q.entries[0]!.key))).toBe('2345'); expect(remove(q, q.entries[2]!.key)).toBe(q)
  })
  it('adding to an empty queue selects the track', () => expect(now(append(EMPTY, track('1')))).toBe('1'))
})
