import { cn } from 'cn'
import { Heart } from 'lucide-react'
import { motion } from 'motion/react'
import type { Track } from '@/entities/track'
import { Button } from '@/shared/ui/button'
import { useLibrary } from '../model/store'

export function LikeButton({ track, className }: { track: Track; className?: string }) {
  const liked = useLibrary((s) => s.liked.some((t) => t.id === track.id))
  const toggle = useLibrary((s) => s.toggleLike)
  return (
    <Button variant="ghost" size="icon" aria-pressed={liked} aria-label={`Thích ${track.title}`} className={className} onClick={() => toggle(track)}>
      <motion.span key={String(liked)} initial={{ scale: liked ? 0.6 : 1 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 14 }}>
        <Heart className={cn('size-5', liked && 'fill-current')} />
      </motion.span>
    </Button>
  )
}
