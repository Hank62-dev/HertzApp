import { useImperativeHandle, useState, type Ref } from 'react'

export interface HertzHandle { show: (hertz: number | null) => void }
/** The strongest frequency right now. Updates itself so the plate around it does not re-render. */
export function Hertz({ ref }: { ref: Ref<HertzHandle> }) {
  const [hertz, show] = useState<number | null>(null)
  useImperativeHandle(ref, () => ({ show }), [])
  return <p aria-hidden className="wide min-w-[4.4em] text-5xl text-sand tabular-nums sm:text-7xl">{hertz === null ? 'Đứng yên' : `${Math.round(hertz)} Hz`}</p>
}
