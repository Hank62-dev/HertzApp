/** Hertz's own icons: heavy strokes with cut ends, like pieces of a printed pattern. */
const line = (shape: React.ReactNode) => function Icon(props: React.ComponentProps<'svg'>) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="miter" aria-hidden {...props}>{shape}</svg>
}
const solid = (shape: React.ReactNode) => function Icon(props: React.ComponentProps<'svg'>) {
  return <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>{shape}</svg>
}
export const IconPlay = solid(<path d="M4 1.5 22 12 4 22.5z" />)
export const IconPause = solid(<path d="M3 2h7v20H3zM14 2h7v20h-7z" />)
export const IconNext = solid(<path d="M2 3l14 9-14 9zM17 3h5v18h-5z" />)
export const IconPrevious = solid(<path d="M22 3 8 12l14 9zM2 3h5v18H2z" />)
export const IconShuffle = line(<path d="M1 6h4.5c6 0 7 12 13 12H22M1 18h4.5c2 0 3.3-1.3 4.3-3M13.5 9c1-1.7 2.5-3 5-3H22M18.5 2 22.5 6l-4 4M18.5 14l4 4-4 4" />)
export const IconRepeat = line(<path d="M2.5 12V5.5h17M15.5 1.5l4 4-4 4M21.5 12v6.5h-17M8.5 22.5l-4-4 4-4" />)
export const IconRepeatOne = line(<><path d="M2.5 12V5.5h17M15.5 1.5l4 4-4 4M21.5 12v6.5h-17M8.5 22.5l-4-4 4-4" /><path d="M10 10h2.5v5.5" strokeWidth="2.4" /></>)
export const IconSound = line(<><path d="M1 8.5h4L11 3.5v17l-6-5H1z" fill="currentColor" stroke="none" /><path d="M14.5 8a5.5 5.5 0 0 1 0 8M18 4.5a10.5 10.5 0 0 1 0 15" /></>)
export const IconMute = line(<><path d="M1 8.5h4L11 3.5v17l-6-5H1z" fill="currentColor" stroke="none" /><path d="m14.5 8.5 7 7M21.5 8.5l-7 7" /></>)
export const IconExpand = line(<path d="M14 2.5h7.5V10M10 21.5H2.5V14M21 3l-7 7M3 21l7-7" />)
export const IconClose = line(<path d="m3.5 3.5 17 17M20.5 3.5l-17 17" />)
export const IconMore = solid(<><circle cx="4" cy="12" r="2.7" /><circle cx="12" cy="12" r="2.7" /><circle cx="20" cy="12" r="2.7" /></>)
export const IconPlus = line(<path d="M12 2v20M2 12h20" />)
export const IconPlayNext = line(<><path d="M2 12h20M2 19.5h20" /><path d="M8 1.5 16 5 8 8.5z" fill="currentColor" stroke="none" /></>)
export const IconPlayLast = line(<><path d="M2 4.5h20M2 12h20" /><path d="M8 15.5 16 19l-8 3.5z" fill="currentColor" stroke="none" /></>)
export const IconAddToList = line(<path d="M2 5h20M2 12h11M2 19h8M18 11.5v11M12.5 17h11" />)
export const IconPencil = line(<path d="M3 21l1.5-6L16 3.5 20.5 8 9 19.5zM13 6.5l4.5 4.5" />)
export const IconTrash = line(<path d="M2 5.5h20M9 5V2h6v3M5 6l1.5 15.5h11L19 6M12 10v7.5" />)
export const IconDisc = line(<><circle cx="12" cy="12" r="9.5" /><circle cx="12" cy="12" r="3.5" /></>)
export const IconGrip = solid(<path d="M3 5h18v3H3zM3 10.5h18v3H3zM3 16h18v3H3z" />)
export const IconCheck = line(<path d="m2.5 12.5 6.5 6.5L21.5 5" />)
export const IconRight = line(<path d="m8 3 9 9-9 9" />)
export const IconLeft = line(<path d="m16 3-9 9 9 9" />)
export const IconSearch = line(<><circle cx="10" cy="10" r="7.5" /><path d="m15.5 15.5 7 7" /></>)
/** Rings with one half shifted. */
export const IconExplore = line(<path d="M12 2a10 10 0 0 0 0 20M12 8a4 4 0 0 0 0 8M12 5a7 7 0 0 1 0 14M12 11a1 1 0 0 1 0 2" />)
export const IconLibrary = line(<path d="M3.5 2v20M9.5 2v20M14.5 3l6 18.5" />)
export function IconHeart({ filled = false, ...props }: React.ComponentProps<'svg'> & { filled?: boolean }) {
  return <svg viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2.8" aria-hidden {...props}><path d="M12 21 2.5 11.5a5.4 5.4 0 0 1 0-7.4 5.2 5.2 0 0 1 7.4 0L12 6.2l2.1-2.1a5.2 5.2 0 0 1 7.4 0 5.4 5.4 0 0 1 0 7.4z" /></svg>
}
