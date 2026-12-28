import { useState } from 'react'
import { fakeText } from '../data/fakes'

/** 海苔の細かい筋。毎回同じ並びにする */
const FIBERS = Array.from({ length: 70 }, (_, i) => {
  const x = 16 + ((i * 47) % 156)
  const y = 12 + ((i * 83) % 252)
  return `M${x} ${y}l${((i * 13) % 17) - 8} ${((i * 7) % 11) - 5}`
}).join('')

function Nori() {
  return (
    <svg viewBox="0 0 192 288" preserveAspectRatio="none" aria-hidden>
      <path d="M4 5 40 3 78 6 120 3 160 6 188 4 189 60 187 130 190 200 187 284 140 285 96 283 44 286 5 283 3 210 6 140 3 70z" fill="#10231a" stroke="#07120c" strokeWidth="3" />
      <path d={FIBERS} stroke="#3f6b4a" strokeWidth="2" strokeLinecap="round" opacity=".75" />
      <path d={FIBERS} transform="translate(3 7)" stroke="#050d08" strokeWidth="3" strokeLinecap="round" opacity=".8" />
      <path d="M22 18C60 40 70 90 52 140" fill="none" stroke="#9fd8a8" strokeWidth="9" strokeLinecap="round" opacity=".16" />
      {/* 欠けた角と、こぼれた粉 */}
      <path d="M160 288 192 252V288z" fill="#e8d9b0" />
      <g fill="#10231a">
        <circle cx="180" cy="277" r="3" />
        <circle cx="171" cy="284" r="2" />
        <circle cx="186" cy="268" r="1.800" />
      </g>
    </svg>
  )
}

/** ぎざぎざに切れた、しわだらけの感熱紙 */
function Receipt() {
  const teeth = Array.from({ length: 12 }, (_, i) => `L${184 - i * 16} 287 ${176 - i * 16} 279`).join('')
  return (
    <svg viewBox="0 0 192 288" preserveAspectRatio="none" aria-hidden>
      <path d={`M0 6 48 1 100 5 150 1 192 6V279${teeth}z`} fill="#fbf8ef" stroke="#b9b2a0" strokeWidth="2" />
      <path d="M0 60 60 82 130 58 192 88M60 82 44 170 0 190M130 58 150 150 192 170M44 170 100 196 150 150M100 196 90 280" fill="none" stroke="#cfc8b6" strokeWidth="3" />
      <path d="M44 170 100 196 90 280 20 280 0 190z" fill="#e9e3d2" opacity=".7" />
      <path d="M20 250h2v22h-2zM26 250h5v22h-5zM35 250h2v22h-2zM41 250h6v22h-6zM51 250h2v22h-2zM57 250h3v22h-3zM64 250h7v22h-7zM75 250h2v22h-2zM81 250h4v22h-4zM89 250h2v22h-2zM95 250h6v22h-6zM105 250h2v22h-2zM111 250h4v22h-4zM119 250h2v22h-2zM125 250h7v22h-7zM136 250h2v22h-2zM142 250h5v22h-5zM151 250h2v22h-2zM157 250h3v22h-3zM164 250h6v22h-6z" fill="#3a3630" />
    </svg>
  )
}

/** テープで留めた、罫線入りの紙切れ */
function Memo() {
  return (
    <svg viewBox="0 0 192 288" preserveAspectRatio="none" aria-hidden>
      <path d="M3 8 186 4 189 270 150 286 5 282z" fill="#fff3a8" stroke="#cdb557" strokeWidth="2" />
      <path d="M189 270 150 286 156 262z" fill="#e2cb68" stroke="#cdb557" strokeWidth="2" strokeLinejoin="round" />
      <path d="M12 66h168M12 98h168M12 130h168M12 162h168M12 194h168M12 226h168M12 256h138" stroke="#9cc3d8" strokeWidth="1.500" />
      <path d="M30 6v276" stroke="#e58a8a" strokeWidth="1.500" />
      <path d="M62-4 134-8 136 18 64 22z" fill="#d9c9a4" opacity=".85" />
      {/* 描きかけの、犬のような何か */}
      <path className="fake-doodle" d="M128 240c-6-14 6-22 18-18 10-8 20 2 14 12 4 14-10 20-18 16-8 2-14-2-14-10zM138 232v3M152 231v3M143 241c3 3 6 3 8 0" fill="none" stroke="#5a5140" strokeWidth="2.500" strokeLinecap="round" />
    </svg>
  )
}

function Cardboard() {
  return (
    <svg viewBox="0 0 192 288" preserveAspectRatio="none" aria-hidden>
      <path d="M8 6h180v278H8z" fill="#c9b48c" />
      <path d="M2 2h180v278H2z" fill="#fbfaf6" stroke="#d8d2c2" strokeWidth="2" />
      <path d="M182 8l6 5-6 5 6 5-6 5 6 5-6 5 6 5-6 5 6 5-6 5 6 5-6 5 6 5-6 5 6 5-6 5 6 5-6 5 6 5-6 5 6 5-6 5 6 5-6 5 6 5-6 5 6 5" fill="none" stroke="#94794a" strokeWidth="1.500" />
      <path d="M2 40C70 34 110 46 182 38" fill="none" stroke="#ece7da" strokeWidth="5" />
    </svg>
  )
}

/** 折り目の付いた、トランプの説明書 */
function Manual() {
  return (
    <svg viewBox="0 0 192 288" preserveAspectRatio="none" aria-hidden>
      <path d="M4 10 94 3 188 10V282L94 275 4 282z" fill="#eef4fb" stroke="#8ea4bd" strokeWidth="2" />
      <path d="M94 3 188 10V282L94 275z" fill="#d6e2ef" />
      <path d="M94 3v272" stroke="#a9bbcf" strokeWidth="2" />
      <g strokeWidth="2.500" stroke="#2d3c55" strokeLinejoin="round">
        <path d="M44 74 72 66 88 118 60 126z" fill="#fff" />
        <path d="M78 62h30v54H78z" fill="#fff" />
        <path d="M112 66 140 74 126 126 98 118z" fill="#fff" />
      </g>
      <path d="M66 108C48 96 54 84 61 86c3 1 5 4 5 6 0-2 2-5 5-6 7-2 13 10-5 22z" transform="rotate(-15 66 97)" fill="#d8365c" />
      <path d="M93 76 101 89 93 102 85 89z" fill="#d8365c" />
      <path d="M118 84c3 6 10 8 8 14-2 4-6 3-8 1l1 6h-6l2-6c-3 1-7 0-7-4 0-6 7-6 10-11z" fill="#2d3c55" />
    </svg>
  )
}

const ART: Record<string, () => React.JSX.Element> = { nori: Nori, receipt: Receipt, memo: Memo, cardboard: Cardboard, manual: Manual }

/** 使い切りの一覧に紛れ込んだ、カードではないもの。押すと、かたかた震える */
export function FakeCard({ onClick, ...fake }: { id: string; line: number; halved?: boolean; onClick: () => void }) {
  const [pokes, setPokes] = useState(0)
  const { id, halved } = fake
  const { name, text } = fakeText(fake)
  const Art = ART[id]
  return (
    <button
      type="button"
      data-fake={id}
      data-halved={halved}
      className="card card-large fake"
      onClick={() => {
        setPokes((n) => n + 1)
        onClick()
      }}
    >
      <span key={pokes} className={`fake-body ${pokes > 0 ? 'fake-wobble' : ''}`}>
        {halved ? (
          // 同じ絵を2枚重ね、切り口の上と下だけをそれぞれ残してずらす
          <>
            <span className="fake-half fake-half-top">
              <Art />
              <b className="fake-name">{name}</b>
            </span>
            <span className="fake-half fake-half-bottom">
              <Art />
              <span className="fake-cut-line">{text}</span>
            </span>
          </>
        ) : (
          <>
            <Art />
            <span className="fake-text">
              <b className="fake-name">{name}</b>
              <span className="fake-line">
                {text.split('|').map((part) => (
                  <span key={part} className="block">
                    {part}
                  </span>
                ))}
              </span>
            </span>
          </>
        )}
      </span>
    </button>
  )
}
