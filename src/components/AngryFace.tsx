/** 「絶対押すなボタン」で邪魔をしてくる、UIの顔。anger は0〜1で、赤くなって眉がつり上がる */
export function AngryFace({ anger = 1, mood = 'angry' }: { anger?: number; mood?: 'angry' | 'crying' | 'laughing' | 'away' }) {
  const brow = mood === 'crying' ? -5 : anger * 8
  const sad = mood === 'crying' || anger > 0.3
  return (
    <svg viewBox="0 0 60 60" className="nope-face" aria-hidden>
      <rect x="4" y="6" width="52" height="46" rx="9" fill={mood === 'crying' ? '#7fb4e8' : `color-mix(in srgb, #ff4a3a ${anger * 100}%, #cfd8e6)`} stroke="#141a26" strokeWidth="3" />
      {mood === 'away' ? (
        // 後ろ頭には、ねじと放熱の穴だけ
        <path d="M13 15h.01M47 15h.01M13 43h.01M47 43h.01M20 24h20M20 30h20M20 36h20" stroke="#141a26" strokeWidth="3.500" strokeLinecap="round" />
      ) : mood === 'laughing' ? (
        <g fill="none" stroke="#141a26" strokeWidth="3.500" strokeLinecap="round" strokeLinejoin="round">
          <path d="m14 22 10 5-10 5M46 22l-10 5 10 5" />
          <path d="M18 37h24q-2 11-12 11T18 37z" fill="#5b1020" />
        </g>
      ) : (
        <>
          <circle cx="21" cy="29" r="4.500" fill="#141a26" />
          <circle cx="39" cy="29" r="4.500" fill="#141a26" />
          <path d={`M12 ${21 - brow / 2}L27 ${21 + brow / 2}M48 ${21 - brow / 2}L33 ${21 + brow / 2}`} stroke="#141a26" strokeWidth="3.500" strokeLinecap="round" />
          <path d={sad ? 'M20 44q10-9 20 0' : 'M21 42h18'} fill="none" stroke="#141a26" strokeWidth="3.500" strokeLinecap="round" />
        </>
      )}
      {mood === 'crying' && <path d="M19 35v12M41 35v12" stroke="#e8f6ff" strokeWidth="4" strokeLinecap="round" />}
    </svg>
  )
}

/** 全20ステージを突破した人だけがもらえる「UI完全制覇トロフィー」 */
export function UiTrophy() {
  return (
    <figure className="ui-trophy">
      <svg viewBox="0 0 120 130" aria-hidden>
        <defs>
          <linearGradient id="ui-trophy-gold" x2="1" y2="1">
            <stop stopColor="#fff6c8" />
            <stop offset=".45" stopColor="#f0b93c" />
            <stop offset="1" stopColor="#8a5414" />
          </linearGradient>
          <radialGradient id="ui-trophy-red" cx=".35" cy=".28">
            <stop stopColor="#ff9b8f" />
            <stop offset=".45" stopColor="#e8241f" />
            <stop offset="1" stopColor="#a30d10" />
          </radialGradient>
        </defs>
        <g className="ui-trophy-rays" stroke="#ffe27a" strokeWidth="3" strokeLinecap="round" opacity=".7">
          {Array.from({ length: 12 }, (_, i) => (
            <path key={i} d="M60 4v-9" transform={`rotate(${i * 30} 60 50)`} />
          ))}
        </g>
        <g stroke="#3a2008" strokeWidth="3" strokeLinejoin="round">
          <path d="M26 46C6 44 8 76 34 76M94 46c20-2 18 30-8 30" fill="none" stroke="#f0b93c" strokeWidth="7" />
          <path d="M22 42h76c0 34-14 44-30 48v12H52V90C36 86 22 76 22 42z" fill="url(#ui-trophy-gold)" />
          <ellipse cx="60" cy="44" rx="33" ry="13" fill="#7c0f12" />
          <path d="M31 38c0-26 58-26 58 0 0 14-58 14-58 0z" fill="url(#ui-trophy-red)" />
          <path d="M38 102h44v10H38z" fill="url(#ui-trophy-gold)" />
          <path d="M28 112h64v13H28z" fill="#3c2110" />
          {/* ボタンにのせた王冠 */}
          <path d="m44 21-4-17 11 8 9-12 9 12 11-8-4 17z" fill="url(#ui-trophy-gold)" />
        </g>
        <text x="60" y="41" textAnchor="middle" fontSize="13" fontWeight="900" fill="#fff">
          押した
        </text>
        <path d="M50 66v7M70 66v7M50 83q10-8 20 0" fill="none" stroke="#3a2008" strokeWidth="3.500" strokeLinecap="round" />
      </svg>
      <figcaption>🏆 UI完全制覇トロフィー</figcaption>
    </figure>
  )
}
