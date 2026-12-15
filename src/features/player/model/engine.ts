import { streamUrl } from '@/shared/api/audius'
import { currentEntry, usePlayer } from './store'

const FFT_SIZE = 4096
/** Enough to skip a few dead files without running through a whole queue while offline. */
const MOST_FAILURES = 3

let audio: HTMLAudioElement | undefined
let analyser: AnalyserNode | undefined
let context: AudioContext | undefined

/** Browsers only allow sound after a press, so this runs on the first play. */
function listenIn(element: HTMLAudioElement) {
  if (!context) {
    context = new AudioContext()
    analyser = new AnalyserNode(context, { fftSize: FFT_SIZE, smoothingTimeConstant: 0.78 })
    context.createMediaElementSource(element).connect(analyser).connect(context.destination)
  }
  if (context.state !== 'running') void context.resume()
}

export interface Sound { bins: Uint8Array<ArrayBuffer>; hertzPerBin: number }
let bins: Uint8Array<ArrayBuffer> | undefined
/** The spectrum right now, or null while nothing has played. */
export function readSound(): Sound | null {
  if (!analyser || !context) return null
  bins ??= new Uint8Array(analyser.frequencyBinCount)
  analyser.getByteFrequencyData(bins)
  return { bins, hertzPerBin: context.sampleRate / FFT_SIZE }
}

/** Keeps one audio element in step with the store. Returns a function that stops it. */
export function startEngine({ onFailure }: { onFailure: (title: string) => void }): () => void {
  const element = new Audio()
  audio = element
  // Needed to read the spectrum of audio from another site.
  element.crossOrigin = 'anonymous'
  element.preload = 'auto'
  let loadedKey: string | null = null
  let failures = 0
  const { getState, setState, subscribe } = usePlayer

  const play = () => {
    listenIn(element)
    element.play().catch((error: DOMException) => {
      // A newer track replaced this one while it was loading.
      if (error.name === 'AbortError') return
      if (error.name === 'NotAllowedError') getState().pause()
    })
  }
  const sync = (state: ReturnType<typeof getState>, before?: ReturnType<typeof getState>) => {
    element.volume = state.volume ** 2 // loudness is heard on a curve
    element.muted = state.muted
    const entry = currentEntry(state)
    const changed = (entry?.key ?? null) !== loadedKey
    if (changed) {
      loadedKey = entry?.key ?? null
      // Loading waits for the first play, so opening the page downloads nothing.
      if (entry && state.playing) element.src = streamUrl(entry.track.id)
      else { element.removeAttribute('src'); element.load() }
    } else if (before && state.seek !== before.seek && state.seek && element.src) element.currentTime = state.seek.to
    if (!state.playing) return element.pause()
    if (entry && !element.src) { element.src = streamUrl(entry.track.id); element.currentTime = state.time }
    if (entry && (changed || !before?.playing || state.seek !== before.seek)) play()
  }

  const on = { signal: new AbortController() }
  const listen = (type: string, handle: () => void) => element.addEventListener(type, handle, { signal: on.signal.signal })
  listen('timeupdate', () => setState({ time: element.currentTime }))
  listen('durationchange', () => Number.isFinite(element.duration) && setState({ duration: element.duration }))
  listen('waiting', () => setState({ loading: true }))
  listen('playing', () => { failures = 0; setState({ loading: false }) })
  listen('ended', () => getState().ended())
  listen('error', () => {
    const entry = currentEntry(getState())
    if (!entry || !element.hasAttribute('src')) return
    setState({ loading: false })
    onFailure(entry.track.title)
    if (++failures >= MOST_FAILURES) { failures = 0; loadedKey = null; getState().pause() } else getState().next()
  })
  const unsubscribe = subscribe(sync)
  sync(getState())

  return () => {
    unsubscribe()
    on.signal.abort()
    element.pause()
    element.removeAttribute('src')
    void context?.close()
    context = analyser = bins = undefined
    if (audio === element) audio = undefined
  }
}
