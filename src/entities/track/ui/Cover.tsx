import { cn } from 'cn'
import { useEffect, useRef, useState } from 'react'
import { markDown, sources, type Picture, type PictureSize } from '@/shared/api/picture'
import { IconDisc } from '@/shared/ui/icons'

/** How long a server gets to send a picture that is on screen. */
const PATIENCE_MS = 5_000

function Artwork({ urls }: { urls: string[] }) {
  // Fixed on mount, so a server going down later does not reload pictures that already arrived.
  const [left, setLeft] = useState(urls)
  const image = useRef<HTMLImageElement>(null)
  const src = left[0]

  useEffect(() => {
    if (left.length < 2) return
    let timer: ReturnType<typeof setTimeout> | undefined
    const observer = new IntersectionObserver(([entry]) => {
      clearTimeout(timer)
      if (entry!.isIntersecting) timer = setTimeout(() => { if (!image.current?.complete) { markDown(left[0]!); setLeft(left.slice(1)) } }, PATIENCE_MS)
    })
    observer.observe(image.current!)
    return () => { clearTimeout(timer); observer.disconnect() }
  }, [left])

  if (!src) return <IconDisc className="size-1/3" />
  return <img ref={image} key={src} src={src} alt="" loading="lazy" decoding="async" className="size-full object-cover" onError={() => { markDown(src); setLeft(left.slice(1)) }} />
}

/** Artwork that moves on to the next mirror when a server fails or takes too long. */
export function Cover({ picture, size = 'medium', className }: { picture: Picture | null; size?: PictureSize; className?: string }) {
  return (
    <span className={cn('grid aspect-square shrink-0 place-items-center overflow-hidden bg-ink/10 text-ink/40', className)}>
      {picture ? <Artwork key={picture[size]} urls={sources(picture, size)} /> : <IconDisc className="size-1/3" />}
    </span>
  )
}
