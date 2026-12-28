import { useState } from 'react'
import { isMuted, setMuted } from '../fx/sound'

/** 画面右上の、効果音のオン/オフボタン */
export function MuteButton() {
  const [muted, setLocal] = useState(isMuted)
  const toggle = () => {
    setMuted(!muted)
    setLocal(!muted)
  }
  return (
    <button
      onClick={toggle}
      aria-pressed={muted}
      aria-label="効果音をミュート"
      title={muted ? '効果音：オフ' : '効果音：オン'}
      className={`mute-button fixed top-1.5 right-2 z-50 grid size-9 sm:top-1 sm:size-10 cursor-pointer place-items-center rounded-full border bg-abyss/85 transition-colors hover:border-lamp hover:text-lamp ${
        muted ? 'border-tide text-mist' : 'border-mist/60 text-foam'
      }`}
    >
      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor" />
        {muted ? <path d="m17 9 5 6M22 9l-5 6" /> : <path d="M17 9q2 3 0 6M20 6q4 6 0 12" />}
      </svg>
    </button>
  )
}
