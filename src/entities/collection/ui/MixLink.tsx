import { Link } from 'react-router-dom'
import { Cover } from '@/entities/track/@x/collection'
import type { Mix } from '../model/collection'

/** A sleeve with its record inside. Pointing at it slides the record out. */
export function MixLink({ mix }: { mix: Mix }) {
  return (
    <Link to={`/tuyen-tap/${mix.id}`} viewTransition className="group block">
      <span className="relative block">
        <span aria-hidden className="absolute inset-[3%] transition-[translate,rotate] duration-700 ease-out group-hover:translate-x-[28%] group-hover:rotate-180 group-focus-visible:translate-x-[28%]">
          <span className="record block shadow-[0_0_0_2px_#fffaf033]"><span className="absolute inset-[32%] rounded-full bg-pop" /><span className="absolute inset-[48%] rounded-full bg-ink" /></span>
        </span>
        <Cover picture={mix.cover} className="relative w-full transition-transform duration-700 ease-out group-hover:-translate-x-[6%] group-hover:-rotate-2" />
      </span>
      <span className="wide mt-5 line-clamp-2 pb-1 text-xl transition-[font-stretch] duration-500 ease-out group-hover:[font-stretch:118%] @2xl:text-2xl">{mix.title}</span>
      <span className="mt-1 block truncate text-muted-foreground">{mix.by}</span>
    </Link>
  )
}
