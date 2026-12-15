import { Link } from 'react-router-dom'
import { Button } from '@/shared/ui/button'

export function MissingPage() {
  return <div className="mx-auto max-w-7xl px-4 pt-12 sm:px-8"><h1 className="text-4xl font-bold">Không có trang này</h1><p className="my-5">Địa chỉ có thể đã đổi hoặc gõ nhầm.</p><Button asChild><Link to="/">Về trang Khám phá</Link></Button></div>
}
/** Shown when a page crashes or its code cannot be loaded. */
export function CrashPage() {
  return <div className="mx-auto max-w-7xl px-4 pt-12 sm:px-8"><h1 className="text-4xl font-bold">Trang này gặp lỗi</h1><p className="my-5">Thư viện của bạn vẫn còn nguyên. Tải lại để tiếp tục.</p><Button onClick={() => location.reload()}>Tải lại trang</Button></div>
}
