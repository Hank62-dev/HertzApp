import { motion } from 'motion/react'
import type { Track } from '@/entities/track'
import { Button } from '@/shared/ui/button'
import { IconHeart } from '@/shared/ui/icons'
import { useLibrary } from '../model/store'

export function LikeButton({ track, className }: { track: Track; className?: string }) {
  const liked = useLibrary((s) => s.liked.some((t) => t.id === track.id))
  const toggle = useLibrary((s) => s.toggleLike)
  return (
    <Button variant="ghost" size="icon" aria-pressed={liked} aria-label={`Thích ${track.title}`} className={className} onClick={() => toggle(track)}>
      <motion.span key={String(liked)} initial={{ scale: liked ? 0.3 : 1 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 14 }}>
        <IconHeart filled={liked} className="size-6" />
      </motion.span>
    </Button>
  )
}
