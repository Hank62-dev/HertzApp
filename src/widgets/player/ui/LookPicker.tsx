import { LOOKS, useLook } from '../model/look'

/** The chosen word is wide and the others are narrow, so the row keeps its length. */
export function LookPicker({ className }: { className?: string }) {
  const { look, setLook } = useLook()
  return (
    <div role="group" aria-label="Kiểu hình" className={className}>
      {LOOKS.map(({ id, name }) => <button key={id} type="button" aria-pressed={id === look} onClick={() => setLook(id)} className="squeeze h-11 px-2 text-2xl">{name}</button>)}
    </div>
  )
}
