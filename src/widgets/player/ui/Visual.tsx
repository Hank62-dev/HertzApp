import { lazy, Suspense, useState } from 'react'
import { Cover, type Track } from '@/entities/track'
import { hasWebGL } from '@/shared/lib/webgl'
import { LOOKS, useLook } from '../model/look'

const PlateScene = lazy(() => import('./PlateScene'))
const IllusionScene = lazy(() => import('./IllusionScene'))

interface Props { track: Track; hue: number; tilt?: number; paused?: boolean; /** Leaves the top clear for words. */ fade?: boolean; onHertz?: (hertz: number | null) => void }

/** The music in the chosen look. Without WebGL the artwork takes its place. */
export function Visual({ track, hue, tilt = 0.82, paused = false, fade = false, onHertz }: Props) {
  const [webgl] = useState(hasWebGL)
  const look = useLook((s) => s.look)
  if (!webgl) return <Cover picture={track.cover} size="large" className="mx-auto h-full max-w-full" />
  return (
    <Suspense fallback={null}>
      {look === 'sand' ? <PlateScene trackId={track.id} hue={hue} tilt={tilt} paused={paused} onHertz={onHertz} /> : <IllusionScene look={LOOKS.findIndex((l) => l.id === look)} hue={hue} fade={fade} paused={paused} onHertz={onHertz} />}
    </Suspense>
  )
}
