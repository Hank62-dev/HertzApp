import type { Track } from '@/entities/track'

/** One version of the words, as a lyrics site gives it. */
export interface Version { title: string; artist: string; /** Seconds. 0 when unknown. */ duration: number; plain: string | null; timed: string | null }
export interface Line { /** Seconds. */ at: number; text: string }
export type Lyrics = { timed: true; lines: Line[] } | { timed: false; lines: string[] }

/** A recording this much longer or shorter is another cut, so its timing would drift from the sound. */
const SAME_RECORDING_S = 3

/** Without accents, case or punctuation, because people write names in many ways. */
export const fold = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/gi, 'd').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()

const BRACKETS = /[([{【「][^)\]}】」]*[)\]}】」]/g
const GUESTS = /\s(?:ft|feat|featuring|prod|x)\b\.?\s.*$/i
/** What video titles add to the name of the song. */
const EXTRA = /\b(?:official|music|lyrics?|audio|video|visuali[sz]er|mv|m\/v|4k|hd|teaser|live|performance|karaoke)\b/gi
const CHANNEL_EXTRA = /\s*-\s*topic$|\bofficial\b|vevo$|\bmusic\b/gi

export interface Names { /** Parts of the title, one of which is the song. */ parts: string[]; artist: string }
/** Finds the song and the artist in titles such as "NƠI NÀY CÓ ANH | OFFICIAL MUSIC VIDEO | SƠN TÙNG M-TP". */
export function namesOf({ title, artist }: Pick<Track, 'title' | 'artist'>): Names {
  const tidy = (part: string) => part.replace(EXTRA, ' ').replace(GUESTS, '').replace(/["“”'‘’]/g, '').replace(/\s+/g, ' ').trim()
  const parts = title.replace(BRACKETS, ' ').split(/[|｜]|\s[-–—]\s|\/\//).map(tidy).filter((part) => fold(part) !== '')
  return { parts: parts.length ? parts : [title], artist: artist.name.replace(CHANNEL_EXTRA, '').trim() }
}
/** What to search for, the most exact first. */
export function searchesFor({ parts, artist }: Names): string[] {
  const known = fold(artist)
  const songs = parts.filter((part) => !known.includes(fold(part)) && !fold(part).includes(known || '\0'))
  const song = songs[0] ?? parts[0]!
  return [...new Set([`${song} ${artist}`, ...(parts.length > 1 ? [parts.slice(0, 2).join(' ')] : [])].map((s) => s.trim()))]
}

function parseTimed(text: string): Line[] {
  return text.split('\n').flatMap((row) => {
    const stamps = [...row.matchAll(/\[(\d+):(\d+(?:\.\d+)?)\]/g)]
    const words = row.replace(/\[[^\]]*\]|<[^>]*>/g, '').trim()
    return stamps.map((s) => ({ at: Number(s[1]) * 60 + Number(s[2]), text: words }))
  }).sort((a, b) => a.at - b.at)
}

/** The version that fits this recording: timed when the length agrees, otherwise only the words. Null when none is the same song. */
export function pickLyrics(versions: Version[], { parts, artist }: Names, duration: number): Lyrics | null {
  const songs = parts.map(fold)
  const everyone = ` ${[...songs, fold(artist)].join(' ')} `
  const fitting = versions.filter((v) => {
    // Some entries repeat the artist in the title.
    const names = v.title.split(/\s[-–—]\s/).map((n) => fold(n.replace(BRACKETS, ' ')))
    const sameSong = names.some((name) => name !== '' && songs.some((song) => song === name || song.startsWith(`${name} `) || name.startsWith(`${song} `)))
    const singers = v.artist.split(/,|&|\/|;|\sft\.?\s|\sfeat\.?\s|\sx\s/i).map(fold).filter(Boolean)
    return sameSong && singers.some((singer) => everyone.includes(` ${singer} `))
  })
  const off = (v: Version) => Math.abs(v.duration - duration)
  const timed = fitting.filter((v) => v.timed && off(v) <= SAME_RECORDING_S).sort((a, b) => off(a) - off(b))[0]
  if (timed) return { timed: true, lines: parseTimed(timed.timed!) }
  const plain = fitting.find((v) => v.plain)?.plain
  return plain ? { timed: false, lines: plain.split('\n').map((line) => line.trim()) } : null
}
/** The line being sung, or -1 before the first one. */
export const lineAt = (lines: Line[], time: number) => lines.findLastIndex((line) => line.at <= time)
