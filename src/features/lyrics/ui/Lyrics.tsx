import { useQuery } from '@tanstack/react-query'
import { useReducedMotion } from 'motion/react'
import { useEffect, useMemo, useRef } from 'react'
import type { Track } from '@/entities/track'
import { Button } from '@/shared/ui/button'
import { lyricsQuery } from '../api/query'
import { lineAt, namesOf, pickLyrics, type Line } from '../model/lyrics'

/** After someone scrolls by hand, the words stay where they are for a while. */
const HANDS_OFF_MS = 4_000
const LONGEST_SWEEP_S = 6

function Karaoke({ lines, time, onSeek }: { lines: Line[]; time: number; onSeek: (seconds: number) => void }) {
  const still = useReducedMotion()
  const list = useRef<HTMLOListElement>(null)
  const touched = useRef(0)
  const at = lineAt(lines, time)
  useEffect(() => {
    const line = list.current!.children[Math.max(at, 0)] as HTMLElement | undefined
    if (!line || performance.now() - touched.current < HANDS_OFF_MS) return
    list.current!.scrollTo({ top: line.offsetTop - list.current!.clientHeight * 0.32, behavior: still ? 'auto' : 'smooth' })
  }, [at, still])
  const touch = () => { touched.current = performance.now() }
  return (
    <ol ref={list} onWheel={touch} onTouchMove={touch} className="relative h-full overflow-y-auto overscroll-contain pb-[45%] [scrollbar-width:none]">
      {lines.map((line, i) => {
        const length = Math.min(LONGEST_SWEEP_S, (lines[i + 1]?.at ?? line.at + LONGEST_SWEEP_S) - line.at)
        const sung = i < at ? 1 : i > at ? 0 : Math.min(1, (time - line.at) / length)
        return (
          <li key={i} aria-current={i === at || undefined} className="lyric" style={{ '--sung': `${(sung * 100).toFixed(1)}%` } as React.CSSProperties}>
            {line.text ? <button type="button" onClick={() => { touched.current = 0; onSeek(line.at) }} className="w-full py-2 text-left"><span>{line.text}</span></button> : <span aria-hidden className="block h-8" />}
          </li>
        )
      })}
    </ol>
  )
}

interface Props { track: Track; time: number; duration: number; onSeek: (seconds: number) => void }
/** The words, filling with colour as they are sung when their timing is known. Pressing a line goes there. */
export function Lyrics({ track, time, duration, onSeek }: Props) {
  const { data, error, refetch } = useQuery(lyricsQuery(track))
  const lyrics = useMemo(() => data && pickLyrics(data, namesOf(track), duration), [data, track, duration])
  if (error) return <div className="grid justify-items-start gap-4"><p>Không kết nối được với kho lời bài hát.</p><Button variant="outline" onClick={() => void refetch()}>Thử lại</Button></div>
  if (lyrics === undefined) return <p role="status" className="text-muted-foreground">Đang tìm lời bài hát</p>
  if (lyrics === null) return <p className="text-muted-foreground">Chưa có lời cho bài này. Nhạc không lời và bản remix thường không có.</p>
  if (lyrics.timed) return <Karaoke key={track.id} lines={lyrics.lines} time={time} onSeek={onSeek} />
  return (
    <div className="h-full overflow-y-auto overscroll-contain pb-10">
      <p className="mb-6 text-sm text-muted-foreground">Lời này thuộc một bản thu dài ngắn khác, nên không chạy theo nhạc được.</p>
      {lyrics.lines.map((line, i) => <p key={i} className="min-h-5 py-1 text-xl font-semibold">{line}</p>)}
    </div>
  )
}
