import { beforeEach, describe, expect, it } from 'vitest'
import type { Track } from '@/entities/track'
import { currentTrack, usePlayer } from '@/features/player'

const track = (id: string): Track => ({ id, title: id, artist: { id: 'a', name: 'A' }, cover: null, duration: 60, genre: null, plays: 0 })
const list = ['1', '2', '3'].map(track)
const s = () => usePlayer.getState()
const now = () => currentTrack(s())?.id

describe('player', () => {
  beforeEach(() => usePlayer.setState(usePlayer.getInitialState(), true))
  it('stops at the end of the queue', () => { s().play(list, 2); s().ended(); expect(now()).toBe('3'); expect(s().playing).toBe(false) })
  it('wraps around when repeating the queue', () => { s().play(list, 2); s().cycleRepeat(); s().ended(); expect(now()).toBe('1'); expect(s().playing).toBe(true) })
  it('starts the track over when repeating one, but next still moves on', () => {
    s().play(list, 0); s().cycleRepeat(); s().cycleRepeat(); usePlayer.setState({ time: 60 }); s().ended()
    expect(now()).toBe('1'); expect(s().seek).toEqual({ to: 0 }); s().next(); expect(now()).toBe('2')
  })
  it('previous restarts a track that is under way, and goes back near its start', () => {
    s().play(list, 1); usePlayer.setState({ time: 20 }); s().previous(); expect(now()).toBe('2'); expect(s().time).toBe(0)
    s().previous(); expect(now()).toBe('1')
  })
  it('keeps seeking inside the track', () => { s().play(list); s().seekTo(999); expect(s().time).toBe(60); s().seekTo(-5); expect(s().time).toBe(0) })
  it('does not start without a track', () => { s().toggle(); expect(s().playing).toBe(false) })
})
