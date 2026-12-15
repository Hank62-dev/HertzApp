export function formatTime(seconds: number): string {
  const s = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0
  const [hours, minutes, rest] = [Math.floor(s / 3600), Math.floor((s % 3600) / 60), String(s % 60).padStart(2, '0')]
  return hours ? `${hours}:${String(minutes).padStart(2, '0')}:${rest}` : `${minutes}:${rest}`
}
/** A length in words, for a whole list. */
export function formatLength(seconds: number): string {
  const total = Math.max(1, Math.round(seconds / 60))
  const [hours, minutes] = [Math.floor(total / 60), total % 60]
  return [hours && `${hours} giờ`, minutes && `${minutes} phút`].filter(Boolean).join(' ')
}
const compact = new Intl.NumberFormat('vi', { notation: 'compact', maximumFractionDigits: 1 })
export const formatCount = (n: number) => compact.format(n)
export const counted = (n: number, unit: string) => `${n.toLocaleString('vi')} ${unit}`
