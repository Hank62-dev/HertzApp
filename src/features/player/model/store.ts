import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Track } from '@/entities/track'
import { append, EMPTY, playNext, remove, reorderUpcoming, setShuffle, start, type Entry, type Queue } from './queue'

export type Repeat = 'off' | 'all' | 'one'
const NEXT_REPEAT: Record<Repeat, Repeat> = { off: 'all', all: 'one', one: 'off' }
/** Pressing "previous" this far into a track starts it again instead. */
const RESTART_AFTER_S = 3

interface State {
  queue: Queue; playing: boolean; loading: boolean; time: number; duration: number
  volume: number; muted: boolean; repeat: Repeat; shuffle: boolean
  /** A new object each time someone seeks. */
  seek: { to: number } | null
}
interface Actions {
  play: (tracks: Track[], index?: number) => void
  toggle: () => void
  pause: () => void
  next: () => void
  previous: () => void
  jumpTo: (key: string) => void
  ended: () => void
  seekTo: (seconds: number) => void
  setVolume: (volume: number) => void
  toggleMute: () => void
  toggleShuffle: () => void
  cycleRepeat: () => void
  playNext: (track: Track) => void
  append: (track: Track) => void
  remove: (key: string) => void
  reorderUpcoming: (entries: Entry[]) => void
}
const restart = { time: 0, seek: { to: 0 } }

export const usePlayer = create<State & Actions>()(persist((set, get) => {
  const goTo = (index: number) => set((s) => ({ queue: { ...s.queue, index }, playing: true, duration: s.queue.entries[index]!.track.duration, ...restart }))
  return {
    queue: EMPTY, playing: false, loading: false, time: 0, duration: 0, volume: 0.8, muted: false, repeat: 'off', shuffle: false, seek: null,

    play: (tracks, index = 0) => {
      const track = tracks[index]
      if (track) set((s) => ({ queue: start(tracks, index, s.shuffle), playing: true, duration: track.duration, ...restart }))
    },
    toggle: () => set((s) => ({ playing: s.queue.index >= 0 && !s.playing })),
    pause: () => set({ playing: false }),
    next: () => {
      const { queue, repeat } = get()
      if (queue.index + 1 < queue.entries.length) goTo(queue.index + 1)
      else if (repeat === 'all' && queue.entries.length > 0) goTo(0)
      else set({ playing: false })
    },
    previous: () => {
      const { queue, time, repeat } = get()
      if (time <= RESTART_AFTER_S && queue.index > 0) goTo(queue.index - 1)
      else if (time <= RESTART_AFTER_S && repeat === 'all' && queue.entries.length > 1) goTo(queue.entries.length - 1)
      else set(restart)
    },
    jumpTo: (key) => {
      const index = get().queue.entries.findIndex((e) => e.key === key)
      if (index >= 0) goTo(index)
    },
    ended: () => (get().repeat === 'one' ? set({ ...restart, playing: true }) : get().next()),
    seekTo: (seconds) => { const to = Math.min(Math.max(seconds, 0), get().duration); set({ time: to, seek: { to } }) },
    setVolume: (volume) => set({ volume: Math.min(Math.max(volume, 0), 1), muted: false }),
    toggleMute: () => set((s) => ({ muted: !s.muted })),
    toggleShuffle: () => set((s) => ({ shuffle: !s.shuffle, queue: setShuffle(s.queue, !s.shuffle) })),
    cycleRepeat: () => set((s) => ({ repeat: NEXT_REPEAT[s.repeat] })),
    playNext: (track) => (get().queue.index < 0 ? get().play([track]) : set((s) => ({ queue: playNext(s.queue, track) }))),
    append: (track) => (get().queue.index < 0 ? get().play([track]) : set((s) => ({ queue: append(s.queue, track) }))),
    remove: (key) => set((s) => ({ queue: remove(s.queue, key) })),
    reorderUpcoming: (entries) => set((s) => ({ queue: reorderUpcoming(s.queue, entries) })),
  }
}, {
  name: 'hertz-player',
  version: 1,
  partialize: ({ queue, duration, volume, muted, repeat, shuffle }) => ({ queue, duration, volume, muted, repeat, shuffle }),
}))

export const currentEntry = ({ queue }: State) => queue.entries[queue.index] ?? null
export const currentTrack = (state: State) => currentEntry(state)?.track ?? null
