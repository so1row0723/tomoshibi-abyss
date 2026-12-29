import { type ComponentProps, type CSSProperties, type KeyboardEvent, type ReactNode, useRef } from 'react'

/** 「絶対押すなボタン」の、どのステージでも使う部品 */
export interface StageProps {
  /** 本物を押せた */
  onPass: () => void
  /** 罠にかかった。ステージ1に戻される。why は、からかうせりふ */
  onFail: (why: string) => void
  /** 画面を逆さまにする・戻す */
  onFlip: (flipped: boolean) => void
}

/** 枠の幅と高さに対する割合（%） */
export interface Spot {
  x: number
  y: number
}

export const shuffled = <T,>(items: readonly T[]) => {
  const list = [...items]
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[list[i], list[j]] = [list[j], list[i]]
  }
  return list
}
export const place = ({ x, y }: Spot) => ({ left: `${x}%`, top: `${y}%` }) as CSSProperties

/** 赤い「押すな」ボタン。size は rem、paint は赤以外に塗るときの色 */
export function RedButton({ at = { x: 50, y: 50 }, size = 9, paint, className = '', children = '押すな', ...rest }: { at?: Spot; size?: number; paint?: string; className?: string; children?: ReactNode } & ComponentProps<'button'>) {
  return (
    <button type="button" {...rest} className={`nope ${paint ? 'nope-painted' : ''} ${className}`} style={{ ...place(at), '--size': `${size}rem`, '--paint': paint, ...rest.style } as CSSProperties}>
      {children}
    </button>
  )
}

/** 長押しの始まりと終わりを、指・マウス・キーのどれでも1回ずつ伝える */
export function useHold(onStart: () => void, onEnd: () => void): ComponentProps<'button'> {
  const down = useRef(false)
  const start = () => {
    if (down.current) return
    down.current = true
    onStart()
  }
  const end = () => {
    if (!down.current) return
    down.current = false
    onEnd()
  }
  const isKey = ({ key }: KeyboardEvent) => key === ' ' || key === 'Enter'
  return {
    onPointerDown: (event) => {
      if (event.button !== 0) return
      event.currentTarget.setPointerCapture(event.pointerId)
      start()
    },
    onPointerUp: end,
    onPointerCancel: end,
    onKeyDown: (event) => isKey(event) && start(),
    onKeyUp: (event) => isKey(event) && end(),
    onBlur: end,
    onContextMenu: (event) => event.preventDefault(),
  }
}

/** 偽のシステム画面 */
export function SystemDialog({ title, at, answers, onAnswer, children }: { title: string; at: Spot; answers: readonly string[]; onAnswer: (answer: string) => void; children: ReactNode }) {
  return (
    <div role="group" aria-label={title} className="nope-dialog" style={place(at)}>
      <p className="nope-dialog-bar">{title}</p>
      <p className="px-4 py-4 text-center font-bold">{children}</p>
      <div className="flex justify-center gap-4 pb-4">
        {answers.map((answer) => (
          <button key={answer} type="button" onClick={() => onAnswer(answer)} className="nope-answer">
            {answer}
          </button>
        ))}
      </div>
    </div>
  )
}
