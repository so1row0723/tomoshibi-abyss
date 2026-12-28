import { type ReactNode, useEffect, useId, useRef, useState } from 'react'
import { Floating } from './Floating'

interface Props {
  title: string
  /** 名前と説明の間に出す小さな行 */
  note?: ReactNode
  text: ReactNode
  className?: string
  children: ReactNode
}

/** ホバー・フォーカス・タップで出る説明 */
export function Tooltip({ title, note, text, className = '', children }: Props) {
  const id = useId()
  const anchor = useRef<HTMLSpanElement>(null)
  const [open, setOpen] = useState(false)

  // 指で開いたものは、ほかの場所に触れたら閉じる
  useEffect(() => {
    if (!open) return
    const close = (event: PointerEvent) => {
      if (!anchor.current!.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [open])

  return (
    <span
      ref={anchor}
      tabIndex={0}
      aria-label={title}
      aria-describedby={open ? id : undefined}
      onPointerEnter={() => setOpen(true)}
      onPointerLeave={(event) => event.pointerType === 'mouse' && setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
      className={`cursor-help rounded outline-lamp focus-visible:outline-2 ${className}`}
    >
      {children}
      {open && (
        <Floating id={id} anchor={anchor}>
          <div className="floating-title">{title}</div>
          {note && <div className="text-xs font-bold">{note}</div>}
          <div className="mt-1">{text}</div>
        </Floating>
      )}
    </span>
  )
}
