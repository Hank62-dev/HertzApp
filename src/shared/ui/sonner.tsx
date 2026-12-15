import { Toaster as Sonner, type ToasterProps } from 'sonner'

export function Toaster(props: ToasterProps) {
  return <Sonner theme="dark" position="top-center" {...props} style={{ '--normal-bg': 'var(--popover)', '--normal-text': 'var(--popover-foreground)', '--normal-border': 'var(--border)', '--border-radius': '0px', fontFamily: 'inherit', fontSize: '1rem' } as React.CSSProperties} />
}
