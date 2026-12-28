import type { ReactNode } from 'react'
import { LanternArt } from './Art'

interface Props {
  title: string
  button: string
  onClick: () => void
  children: ReactNode
}

/** 勝利・敗北で共通の画面 */
export function MessageScreen({ title, button, onClick, children }: Props) {
  return (
    <main className="sea flex min-h-dvh flex-col items-center justify-center gap-7 px-6 text-center">
      <LanternArt className="h-28 animate-sway" />
      <div className="scene-caption flex flex-col items-center gap-7">
        <h1 className="font-display text-4xl font-bold sm:text-6xl">{title}</h1>
        <p className="max-w-lg leading-8 text-mist">{children}</p>
      </div>
      <button
        onClick={onClick}
        className="cursor-pointer rounded-md bg-lamp px-8 py-3 font-bold text-abyss transition hover:bg-foam active:scale-95"
      >
        {button}
      </button>
    </main>
  )
}
