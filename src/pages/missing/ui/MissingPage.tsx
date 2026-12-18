import { Link } from 'react-router-dom'
import { Button } from '@/shared/ui/button'

function Notice({ title, note, children }: { title: string; note: string; children: React.ReactNode }) {
  return (
    <div className="bleed pt-6">
      <div aria-hidden className="beats relative h-[38svh] overflow-hidden" />
      <h1 className="mt-10 text-[clamp(3rem,9cqw,9rem)]">{title}</h1><p className="my-7 text-xl">{note}</p>{children}
    </div>
  )
}
export function MissingPage() {
  return <Notice title="Không có trang này" note="Địa chỉ có thể đã đổi hoặc gõ nhầm."><Button asChild size="lg"><Link to="/" viewTransition>Về trang Khám phá</Link></Button></Notice>
}
/** Shown when a page crashes or its code cannot be loaded. */
export function CrashPage() {
  return <Notice title="Trang này gặp lỗi" note="Thư viện của bạn vẫn còn nguyên. Tải lại để tiếp tục."><Button size="lg" onClick={() => location.reload()}>Tải lại trang</Button></Notice>
}
