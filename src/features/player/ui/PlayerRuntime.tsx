import { useEffect } from 'react'
import { toast } from 'sonner'
import { startEngine } from '../model/engine'
import { currentTrack, usePlayer } from '../model/store'

const SEEK_STEP_S = 10
const USES_KEYS = 'button, a, input, textarea, select, [role="slider"], [role="menuitem"], [contenteditable]'

/** Sound, lock-screen controls and the space bar. Draws nothing. */
export function PlayerRuntime() {
  const track = usePlayer(currentTrack)
  const playing = usePlayer((s) => s.playing)

  useEffect(() => startEngine({ onFailure: (title) => toast.error(`Không phát được “${title}”.`) }), [])

  useEffect(() => {
    const media = navigator.mediaSession
    if (!media) return
    media.metadata = track && new MediaMetadata({ title: track.title, artist: track.artist.name, artwork: track.cover ? [{ src: track.cover.medium, sizes: '480x480' }] : [] })
    const { toggle, pause, next, previous, seekTo } = usePlayer.getState()
    const handlers: [MediaSessionAction, MediaSessionActionHandler][] = [['play', toggle], ['pause', pause], ['nexttrack', next], ['previoustrack', previous], ['seekto', (d) => d.seekTime !== undefined && seekTo(d.seekTime)]]
    for (const [action, handler] of handlers) media.setActionHandler(action, handler)
  }, [track])
  useEffect(() => {
    if (navigator.mediaSession) navigator.mediaSession.playbackState = playing ? 'playing' : 'paused'
    document.title = track && playing ? `${track.title}, ${track.artist.name}` : 'Hertz'
  }, [track, playing])

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.ctrlKey || event.metaKey || event.altKey || (event.target as Element).closest(USES_KEYS)) return
      const { toggle, seekTo, time } = usePlayer.getState()
      if (event.key === ' ') toggle()
      else if (event.key === 'ArrowRight') seekTo(time + SEEK_STEP_S)
      else if (event.key === 'ArrowLeft') seekTo(time - SEEK_STEP_S)
      else return
      event.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  return null
}
