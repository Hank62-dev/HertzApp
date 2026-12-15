import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Track } from '@/entities/track'

export interface Playlist { id: string; name: string; tracks: Track[] }
interface Library {
  liked: Track[]
  playlists: Playlist[]
  toggleLike: (track: Track) => void
  createPlaylist: (name: string, tracks?: Track[]) => string
  renamePlaylist: (id: string, name: string) => void
  deletePlaylist: (id: string) => void
  restorePlaylist: (playlist: Playlist, index: number) => void
  /** Returns false when the track was already there. */
  addToPlaylist: (id: string, track: Track) => boolean
  removeFromPlaylist: (id: string, trackId: string) => void
}
const change = (playlists: Playlist[], id: string, edit: (p: Playlist) => Playlist) => playlists.map((p) => (p.id === id ? edit(p) : p))

/** Kept in this browser only. Tracks are stored whole, so the library opens without asking Audius. */
export const useLibrary = create<Library>()(persist((set, get) => ({
  liked: [],
  playlists: [],
  toggleLike: (track) => set(({ liked }) => ({ liked: liked.some((t) => t.id === track.id) ? liked.filter((t) => t.id !== track.id) : [track, ...liked] })),
  createPlaylist: (name, tracks = []) => {
    const id = crypto.randomUUID()
    set((s) => ({ playlists: [{ id, name, tracks }, ...s.playlists] }))
    return id
  },
  renamePlaylist: (id, name) => set((s) => ({ playlists: change(s.playlists, id, (p) => ({ ...p, name })) })),
  deletePlaylist: (id) => set((s) => ({ playlists: s.playlists.filter((p) => p.id !== id) })),
  restorePlaylist: (playlist, index) => set((s) => ({ playlists: s.playlists.toSpliced(index, 0, playlist) })),
  addToPlaylist: (id, track) => {
    if (get().playlists.find((p) => p.id === id)?.tracks.some((t) => t.id === track.id)) return false
    set((s) => ({ playlists: change(s.playlists, id, (p) => ({ ...p, tracks: [...p.tracks, track] })) }))
    return true
  },
  removeFromPlaylist: (id, trackId) => set((s) => ({ playlists: change(s.playlists, id, (p) => ({ ...p, tracks: p.tracks.filter((t) => t.id !== trackId) })) })),
}), { name: 'hertz-library', version: 1 }))
