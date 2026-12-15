import { Link } from 'react-router-dom'
import { Cover } from '@/entities/track/@x/collection'
import type { Mix } from '../model/collection'

export function MixLink({ mix }: { mix: Mix }) {
  return (
    <Link to={`/tuyen-tap/${mix.id}`} className="group block rounded-lg">
      <Cover picture={mix.cover} className="w-full rounded-lg" />
      <span className="mt-3 line-clamp-2 font-semibold group-hover:underline">{mix.title}</span>
      <span className="block truncate text-sm text-muted-foreground">{mix.by}</span>
    </Link>
  )
}
