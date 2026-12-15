import type { Track } from '@/entities/track'

/** One place in the queue. The key stays unique when a track is queued twice. */
export interface Entry { key: string; track: Track }
export interface Queue {
  /** What plays, in order. */
  entries: Entry[]
  index: number
  /** Keys in the order before shuffling. Null when not shuffled. */
  unshuffled: string[] | null
}
export const EMPTY: Queue = { entries: [], index: -1, unshuffled: null }

const toEntry = (track: Track): Entry => ({ key: crypto.randomUUID(), track })

function shuffled<T>(items: T[], random: () => number): T[] {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[result[i], result[j]] = [result[j]!, result[i]!]
  }
  return result
}

export function start(tracks: Track[], index: number, shuffle: boolean, random = Math.random): Queue {
  const queue = { entries: tracks.map(toEntry), index, unshuffled: null }
  return shuffle ? shuffleRest({ ...queue, entries: [queue.entries[index]!, ...queue.entries.filter((_, i) => i !== index)], index: 0 }, queue.entries, random) : queue
}

/** Mixes up what comes after the current track. What already played stays put, so "previous" still works. */
function shuffleRest(queue: Queue, original: Entry[], random: () => number): Queue {
  const played = queue.entries.slice(0, queue.index + 1)
  return { entries: [...played, ...shuffled(queue.entries.slice(queue.index + 1), random)], index: queue.index, unshuffled: original.map((e) => e.key) }
}
export function setShuffle(queue: Queue, on: boolean, random = Math.random): Queue {
  if (on) return queue.unshuffled ? queue : shuffleRest(queue, queue.entries, random)
  if (!queue.unshuffled) return queue
  const place = new Map(queue.unshuffled.map((key, i) => [key, i]))
  const entries = queue.entries.toSorted((a, b) => (place.get(a.key) ?? Infinity) - (place.get(b.key) ?? Infinity))
  return { entries, index: entries.indexOf(queue.entries[queue.index]!), unshuffled: null }
}

export const append = (queue: Queue, track: Track): Queue => ({ ...queue, entries: [...queue.entries, toEntry(track)], index: Math.max(queue.index, 0) })
export function playNext(queue: Queue, track: Track): Queue {
  return { ...queue, entries: queue.entries.toSpliced(queue.index + 1, 0, toEntry(track)), index: Math.max(queue.index, 0) }
}
/** The current track cannot be removed this way. */
export function remove(queue: Queue, key: string): Queue {
  const at = queue.entries.findIndex((e) => e.key === key)
  if (at < 0 || at === queue.index) return queue
  return { ...queue, entries: queue.entries.toSpliced(at, 1), index: at < queue.index ? queue.index - 1 : queue.index }
}
/** Replaces the order of everything after the current track. */
export const reorderUpcoming = (queue: Queue, upcoming: Entry[]): Queue => ({ ...queue, entries: [...queue.entries.slice(0, queue.index + 1), ...upcoming] })
