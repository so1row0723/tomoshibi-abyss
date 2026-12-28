/**
 * 「煉獄制覇・神話の王冠」。髑髏を抱いた金の王冠が炎をまとう。100×100 に描く。
 * 家の暖炉の上・制覇の画面・戦績で共用する。lit でなければ影だけになる
 */
export function MythicCrownShape({ lit = true }: { lit?: boolean }) {
  return (
    <g className={lit ? 'mythic-crown' : 'trophy-missing'}>
      <defs>
        <linearGradient id="mythic-gold" x2="0" y2="1">
          <stop stopColor="#fff7c4" />
          <stop offset=".4" stopColor="#ffc93c" />
          <stop offset="1" stopColor="#9a4a08" />
        </linearGradient>
        <linearGradient id="mythic-fire" x2="0" y1="1" y2="0">
          <stop stopColor="#ffb23e" />
          <stop offset=".45" stopColor="#ec2f1c" />
          <stop offset="1" stopColor="#5a0420" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="mythic-aura">
          <stop offset=".2" stopColor="#ff7a2e" stopOpacity=".85" />
          <stop offset="1" stopColor="#8a0024" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle className="home-glow" cx="50" cy="52" r="58" fill="url(#mythic-aura)" />
      {/* 王冠の後ろで燃える炎 */}
      <path className="flame flame-slow" d="M10 78C2 52 18 44 14 20c14 10 14 20 18 26C30 26 42 18 46-4c12 16 6 26 12 40 4-8 6-14 6-22 12 12 8 22 12 30 6-6 8-10 10-18 10 18 10 36 2 52z" fill="url(#mythic-fire)" />
      <g stroke="#3a1204" strokeWidth="2.800" strokeLinejoin="round">
        <path d="M14 78 6 36l20 16L34 22l16 20 16-20 8 30 20-16-8 42z" fill="url(#mythic-gold)" />
        <path d="M12 76h76v14H12z" fill="url(#mythic-gold)" />
        <circle cx="6" cy="34" r="5" fill="#ff4a34" />
        <circle cx="34" cy="20" r="5" fill="#ff4a34" />
        <circle cx="66" cy="20" r="5" fill="#ff4a34" />
        <circle cx="94" cy="34" r="5" fill="#ff4a34" />
        {/* 正面の髑髏 */}
        <path d="M50 44c-11 0-17 7-17 15 0 6 3 9 6 11v7h22v-7c3-2 6-5 6-11 0-8-6-15-17-15z" fill="#fff4dc" />
      </g>
      <ellipse cx="43" cy="60" rx="4.500" ry="5" fill="#2a0308" />
      <ellipse cx="57" cy="60" rx="4.500" ry="5" fill="#2a0308" />
      <path d="M43 60h.01M57 60h.01" stroke="#ff5a2a" strokeWidth="3.600" strokeLinecap="round" />
      <path d="m50 65-2.500 4h5z" fill="#2a0308" />
      <path d="M46 72v5M50 72v5M54 72v5" stroke="#3a1204" strokeWidth="1.800" />
      <path d="M22 83h.01M36 83h.01M64 83h.01M78 83h.01" stroke="#ff3a2a" strokeWidth="6" strokeLinecap="round" />
      <path d="M50 79.500 54 83l-4 3.500L46 83z" fill="#b8f4ff" stroke="#3a1204" strokeWidth="1.200" />
      <path d="M18 72 12 46M37 34l-5 26" fill="none" stroke="#fffbe0" strokeWidth="2.400" strokeLinecap="round" opacity=".75" />
    </g>
  )
}
