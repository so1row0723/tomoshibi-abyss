/**
 * 超ロング制覇トロフィー。渦巻く銀河を掲げた杯で、80×100 に描く。
 * 家の窓辺・制覇の画面・戦績で共用する。lit でなければ影だけになる
 */
export function TrophyShape({ lit = true }: { lit?: boolean }) {
  return (
    <g className={lit ? 'long-trophy' : 'trophy-missing'}>
      <defs>
        <linearGradient id="trophy-gold" x2="1" y2="1">
          <stop stopColor="#fff6c8" />
          <stop offset=".45" stopColor="#f0b93c" />
          <stop offset="1" stopColor="#8a5414" />
        </linearGradient>
        <radialGradient id="trophy-sky" cx=".4" cy=".35">
          <stop stopColor="#f0d8ff" />
          <stop offset=".35" stopColor="#8a5cf0" />
          <stop offset="1" stopColor="#140c3c" />
        </radialGradient>
        <radialGradient id="trophy-aura">
          <stop offset=".3" stopColor="#b48cff" stopOpacity=".8" />
          <stop offset="1" stopColor="#7ae8ff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle className="home-glow" cx="40" cy="30" r="44" fill="url(#trophy-aura)" />
      <g stroke="#3a2008" strokeWidth="2.500" strokeLinejoin="round">
        <path d="M18 40C2 38 2 60 24 62M62 40c16-2 16 20-6 22" fill="none" stroke="#3a2008" strokeWidth="9" strokeLinecap="round" />
        <path d="M18 40C2 38 2 60 24 62M62 40c16-2 16 20-6 22" fill="none" stroke="#f0b93c" strokeWidth="4.500" strokeLinecap="round" />
        <path d="M14 36h52c0 24-10 34-20 37v9H34v-9C24 70 14 60 14 36z" fill="url(#trophy-gold)" />
        <circle cx="40" cy="24" r="20" fill="url(#trophy-sky)" />
        <path d="M22 82h36v7H22z" fill="url(#trophy-gold)" />
        <path d="M16 89h48v10H16z" fill="#3c2110" />
      </g>
      {/* 銀河の渦 */}
      <g fill="none" strokeLinecap="round">
        <path d="M40 24c4-8 15-3 12 5-3 9-20 11-26 1-5-11 6-22 19-19" stroke="#fff" strokeWidth="2.500" opacity=".95" />
        <path d="M40 24c-4 7-13 3-11-4 3-8 17-10 23-2" stroke="#7ff0ff" strokeWidth="2" opacity=".85" />
      </g>
      <path d="M28 12h.01M53 36h.01M50 12h.01M27 35h.01" stroke="#fff6c8" strokeWidth="3" strokeLinecap="round" />
      <path d="M22 42c1 12 6 20 12 24" fill="none" stroke="#fffbe6" strokeWidth="4" strokeLinecap="round" opacity=".8" />
      <path d="m40 45 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="#6a34c8" stroke="#3a2008" strokeWidth="1.500" strokeLinejoin="round" />
      <path d="M26 94h28" stroke="#f0b93c" strokeWidth="2.500" strokeLinecap="round" />
    </g>
  )
}
