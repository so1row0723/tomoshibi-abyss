/** 海の守護神。珊瑚の冠をいただき、体に星の光を宿した大鯨 */
export function GuardianArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 340 200" className={className} role="img" aria-label="海の守護神">
      <defs>
        <radialGradient id="guardian-halo">
          <stop offset="0" stopColor="#fff3c4" stopOpacity=".85" />
          <stop offset=".45" stopColor="#7fe0ea" stopOpacity=".38" />
          <stop offset="1" stopColor="#7fe0ea" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="guardian-back" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5fd0e4" />
          <stop offset=".55" stopColor="#1f7fa8" />
          <stop offset="1" stopColor="#0f3f6b" />
        </linearGradient>
      </defs>
      <ellipse cx="160" cy="98" rx="160" ry="98" fill="url(#guardian-halo)" />
      <g fill="none" stroke="#ffe9a6" opacity=".7">
        <circle cx="120" cy="92" r="80" strokeWidth="2" />
        <circle cx="120" cy="92" r="88" strokeWidth="5" strokeDasharray="2 15" />
      </g>
      {/* 尾 */}
      <path d="M262 104c18-4 26-20 26-40 10 12 22 16 40 12-6 18-18 30-34 34-10 6-22 8-34 6z" fill="#1f7fa8" stroke="#0a2a48" strokeWidth="4" strokeLinejoin="round" />
      {/* 体 */}
      <path
        d="M34 104c0-40 38-62 90-60 60 2 104 30 146 60-6 12-20 18-34 20-30 24-74 34-118 30-52-4-84-20-84-50z"
        fill="url(#guardian-back)"
        stroke="#0a2a48"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      {/* 腹とうね */}
      <path d="M35 112c30 14 74 16 120 8 24-4 42-2 62 10-28 18-62 26-99 23-49-4-79-18-83-41z" fill="#d9f3f2" />
      <path d="M62 126c18 6 40 9 62 8M78 138c18 5 36 6 56 4M104 148c14 2 26 2 38 0" fill="none" stroke="#6fb3c4" strokeWidth="3" strokeLinecap="round" />
      {/* 胸びれ */}
      <path d="M138 122c6 28 22 46 46 56 4-22-4-46-18-62z" fill="#1a6a94" stroke="#0a2a48" strokeWidth="4" strokeLinejoin="round" />
      {/* 穏やかに閉じた目 */}
      <path d="M72 98q9 8 19 0" fill="none" stroke="#06203a" strokeWidth="4" strokeLinecap="round" />
      <path d="M38 112q26 12 56 8" fill="none" stroke="#0a2a48" strokeWidth="3" strokeLinecap="round" />
      {/* 珊瑚の冠 */}
      <path d="M84 52 78 24l14 12 6-24 12 22 14-18 2 24 16-8-8 22z" fill="#ffd36a" stroke="#8a4b00" strokeWidth="3.500" strokeLinejoin="round" />
      <g fill="#ff8f7a" stroke="#8a2a1c" strokeWidth="1.500">
        <circle cx="78" cy="23" r="4" />
        <circle cx="98" cy="11" r="4.500" />
        <circle cx="124" cy="15" r="4" />
        <circle cx="143" cy="31" r="4" />
      </g>
      <circle cx="109" cy="45" r="5" fill="#7fe8ff" stroke="#0a4a6a" strokeWidth="2" />
      {/* 体に宿る星座 */}
      <g className="guardian-stars">
        <path d="M140 72l24 10 22-6 20 16 22 4M164 82l6 20" fill="none" stroke="#dffcff" strokeWidth="1.500" opacity=".7" />
        <g fill="#fffbe0">
          <circle cx="140" cy="72" r="3" />
          <circle cx="164" cy="82" r="4" />
          <circle cx="186" cy="76" r="3" />
          <circle cx="206" cy="92" r="4" />
          <circle cx="228" cy="96" r="3" />
          <circle cx="170" cy="102" r="3" />
        </g>
      </g>
      <g fill="none" stroke="#dffcff" strokeWidth="2" opacity=".6">
        <circle cx="20" cy="70" r="5" />
        <circle cx="30" cy="48" r="3" />
        <circle cx="222" cy="40" r="5" />
        <circle cx="240" cy="24" r="3" />
        <circle cx="254" cy="160" r="4" />
      </g>
    </svg>
  )
}
