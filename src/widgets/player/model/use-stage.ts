import { useOutletContext } from 'react-router-dom'
import type { Track } from '@/entities/track'

export interface Stage {
  /** What the plate shows: the current track, or the top trending one before anything plays. */
  featured: Track | null
  hue: number
  /** The full-screen plate is open, so others can rest. */
  covered: boolean
}
/** Provided by the app layout to every page. */
export const useStage = () => useOutletContext<Stage>()
