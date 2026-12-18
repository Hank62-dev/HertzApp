import { videoOf } from '@/entities/track'
import { loadPlayerApi, PLAYER_STATE, type YouTubePlayer } from '@/shared/api/youtube'
import { currentEntry, usePlayer } from './store'

const READ_TIME_EVERY_MS = 250

/** Keeps one YouTube player in step with the store while the current track is a video. Returns a function that stops it. */
export function startVideoEngine(box: HTMLElement, { onFailure, onLoad }: { onFailure: (title: string) => void; onLoad: (key: string | null) => void }): () => void {
  const { getState, setState, subscribe } = usePlayer
  let player: YouTubePlayer | undefined
  let ready = false
  let loadedKey: string | null = null
  const load = (key: string | null) => { loadedKey = key; onLoad(key) }
  let stopped = false
  const videoEntry = (state = getState()) => { const entry = currentEntry(state); return entry && videoOf(entry.track) ? entry : null }

  function fail() {
    const entry = videoEntry()
    if (!entry) return
    setState({ loading: false })
    onFailure(entry.track.title)
    const { queue, next, pause } = getState()
    // Repeating a queue of broken videos would never end.
    if (queue.index + 1 < queue.entries.length) next(); else pause()
  }
  function applyVolume({ volume, muted } = getState()) {
    player!.setVolume(volume * 100)
    if (muted) player!.mute(); else player!.unMute()
  }
  function onStateChange({ data }: { data: number }) {
    if (!videoEntry()) return
    if (data === PLAYER_STATE.buffering) setState({ loading: true })
    if (data === PLAYER_STATE.playing) setState({ loading: false, playing: true, duration: player!.getDuration() })
    if (data === PLAYER_STATE.paused) setState({ loading: false, playing: false })
    if (data === PLAYER_STATE.ended) getState().ended()
  }
  async function create() {
    const { Player } = await loadPlayerApi()
    const entry = videoEntry()
    if (stopped || player || !entry) return
    // The player replaces the element it is given.
    const seat = box.appendChild(document.createElement('div'))
    load(entry.key)
    player = new Player(seat, {
      width: '100%', height: '100%', videoId: videoOf(entry.track)!,
      playerVars: { autoplay: 1, playsinline: 1, rel: 0, origin: location.origin, start: Math.floor(getState().time) },
      events: { onReady: () => { ready = true; applyVolume(); sync(getState()) }, onStateChange, onError: fail, onAutoplayBlocked: () => getState().pause() },
    })
  }
  function sync(state: ReturnType<typeof getState>, before?: ReturnType<typeof getState>) {
    const entry = videoEntry(state)
    if (!player) { if (entry && state.playing) create().catch(fail); return }
    if (!ready) return
    if (!before || state.volume !== before.volume || state.muted !== before.muted) applyVolume(state)
    if (!entry) { if (loadedKey) { load(null); player.stopVideo() } return }
    if (entry.key !== loadedKey) {
      if (!state.playing) return void (loadedKey && player.pauseVideo())
      load(entry.key)
      return player.loadVideoById({ videoId: videoOf(entry.track)!, startSeconds: state.time })
    }
    if (before && state.seek !== before.seek && state.seek) { player.seekTo(state.seek.to, true); if (state.playing) player.playVideo() }
    if (state.playing !== before?.playing) { if (state.playing) player.playVideo(); else player.pauseVideo() }
  }
  const unsubscribe = subscribe(sync)
  const timer = setInterval(() => { const entry = videoEntry(); if (ready && entry && entry.key === loadedKey && getState().playing) setState({ time: player!.getCurrentTime() }) }, READ_TIME_EVERY_MS)
  return () => { stopped = true; unsubscribe(); clearInterval(timer); player?.destroy(); box.replaceChildren() }
}
