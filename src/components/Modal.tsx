import { type ReactNode, useEffect, useRef } from 'react'

interface Props {
  title: string
  className: string
  onClose: () => void
  closeLabel?: string
  /** 右上の「閉じる」の代わりに置くもの。close を呼ぶと閉じる */
  closer?: (close: () => void) => ReactNode
  children: ReactNode
}

/** 標準の dialog を使うので、Esc で閉じる・背後を触れなくする・フォーカスを戻す動きはブラウザに任せる。 */
export function Modal({ title, className, onClose, closeLabel = '閉じる', closer, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (!ref.current!.open) ref.current!.showModal()
  }, [])

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onClose={onClose}
      // 中身は全面を覆うので、dialog 自身へのクリックは外側の暗い部分だけ
      onClick={(event) => event.target === event.currentTarget && ref.current!.close()}
      className={`home-modal ${className}`}
    >
      <div className="flex max-h-[88dvh] flex-col">
        <div className="flex items-center justify-between gap-4 px-5 pt-4 pb-3">
          <h2 className="font-display text-2xl font-bold">{title}</h2>
          {closer ? (
            closer(() => ref.current!.close())
          ) : (
            <button
              onClick={() => ref.current!.close()}
              className="cursor-pointer rounded-md border border-current px-4 py-1.5 text-sm font-bold transition hover:bg-black/15"
            >
              {closeLabel}
            </button>
          )}
        </div>
        {children}
      </div>
    </dialog>
  )
}
