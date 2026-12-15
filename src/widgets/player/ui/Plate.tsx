import { lazy, Suspense, useState } from 'react'
import { Cover, type Track } from '@/entities/track'
import { hasWebGL } from '@/shared/lib/webgl'

const PlateScene = lazy(() => import('./PlateScene'))

/** Sand that forms the figure of whatever is playing. Without WebGL the artwork takes its place. */
export function Plate({ track, hue, tilt = 0.82, paused = false, onHertz }: { track: Track; hue: number; tilt?: number; paused?: boolean; onHertz?: (hertz: number | null) => void }) {
  const [webgl] = useState(hasWebGL)
  if (!webgl) return <Cover picture={track.cover} size="large" className="mx-auto h-full max-w-full rounded-lg" />
  return <Suspense fallback={null}><PlateScene trackId={track.id} hue={hue} tilt={tilt} paused={paused} onHertz={onHertz} /></Suspense>
}
