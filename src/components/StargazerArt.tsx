import { Glow, Ink, Limb, Swing, Tone } from './artParts'

/** 4つのとがりを持つ星。(x,y) が中心、r が大きさ */
function Star({ x, y, r, fill = '#ffe9a0' }: { x: number; y: number; r: number; fill?: string }) {
  const n = r * 0.24
  return <path d={`M${x} ${y - r}l${n} ${r - n} ${r - n} ${n}-${r - n} ${n}-${n} ${r - n}-${n}-${r - n}-${r - n}-${n} ${r - n}-${n}z`} fill={fill} />
}

/** 潮読みの星詠み。星をちりばめた長いローブと、とんがり帽。三日月の杖と、潮のうずまく水晶玉を持つ */
export function StargazerArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 220" className={className} aria-hidden>
      <Tone id="ag-robe" c={['#6a55c8', '#3a2c86', '#1a1446']} tilt />
      <Tone id="ag-in" c={['#2a3f8e', '#121a48']} />
      <Tone id="ag-hat" c={['#7d66dc', '#40318f', '#1c164c']} tilt />
      <Tone id="ag-gold" c={['#fff0b8', '#e0aa48', '#8f5f22']} tilt />
      <Tone id="ag-hair" c={['#f4f2ff', '#b9b8e8']} />
      <Tone id="ag-orb" c={['#e9fbff', '#7fb8ff', '#5a48d6']} tilt />
      <Glow id="ag-light" color="#a48bff" x={194} y={100} r={52} opacity={0.7} />
      <Glow id="ag-moon" color="#ffe08a" x={46} y={44} r={38} opacity={0.5} />

      {/* 後ろへ流れる、星空の裏地の外套 */}
      <g className="art-cloth" style={{ transformOrigin: '104px 88px' }}>
        <Ink>
          <path d="M100 84C70 98 58 138 34 188c14-2 20 4 28 14 8-8 16-8 26 0l24-60z" fill="url(#ag-in)" />
        </Ink>
        <Star x={66} y={150} r={7} />
        <Star x={54} y={178} r={5} fill="#cfe2ff" />
        <Star x={84} y={124} r={4} fill="#cfe2ff" />
      </g>

      {/* 後ろの手の、三日月の杖 */}
      <Swing at="68px 126px" turn={104} push={24}>
        <Ink>
          <path d="M75 196 44 72l8-2 31 124z" fill="url(#ag-gold)" />
          <path d="M50 74C28 74 18 54 28 38c4-8 12-14 22-15-10 10-11 22-3 29 8 6 19 4 26-5 2 14-8 27-23 27z" fill="url(#ag-gold)" />
        </Ink>
        <path d="M32 44c-3 9 1 18 9 22" fill="none" stroke="#fffbe6" strokeWidth="3" strokeLinecap="round" opacity=".9" />
        <Star x={60} y={36} r={11} fill="#fff6cf" />
      </Swing>

      {/* 足元まで届くローブ */}
      <Ink>
        <path d="M112 196h20l6 16h-32zM142 194h18l12 18h-34z" fill="#241b58" />
        <path d="M102 86C88 116 82 158 76 200c12 8 22 2 30-2 10 8 22 8 32 0 10 6 20 6 32-2-6-42-14-82-28-110z" fill="url(#ag-robe)" />
        <path d="M114 88c-4 34-6 70-6 108 10 8 20 8 30 2 0-38-2-76-8-110z" fill="url(#ag-in)" />
      </Ink>
      <path d="M77 194c12 8 21 2 29-2 11 8 22 8 32 0 10 6 20 6 31-1" fill="none" stroke="url(#ag-gold)" strokeWidth="5" strokeLinecap="round" />
      <path d="M99 100c-7 24-11 48-14 74" fill="none" stroke="#b6a6ff" strokeWidth="3" strokeLinecap="round" opacity=".7" />
      <path d="M113 92c-4 32-5 64-5 100M131 92c5 32 7 64 7 100" fill="none" stroke="url(#ag-gold)" strokeWidth="3" strokeLinecap="round" />
      {/* 前身ごろの星座 */}
      <path d="M121 122l8 18-12 18 8 20" fill="none" stroke="#9fc4ff" strokeWidth="1.500" opacity=".8" />
      <Star x={121} y={122} r={6} />
      <Star x={129} y={140} r={4.500} fill="#dcecff" />
      <Star x={117} y={158} r={5.500} />
      <Star x={125} y={178} r={4.500} fill="#dcecff" />
      <Star x={94} y={160} r={6} />
      <Star x={154} y={166} r={7} />
      <Star x={147} y={128} r={4} fill="#dcecff" />
      {/* 帯と、真ちゅうの星図盤 */}
      <path d="M95 138c16 7 36 7 54 0" fill="none" stroke="#0a0e16" strokeWidth="12" />
      <path d="M95 138c16 7 36 7 54 0" fill="none" stroke="#c78a3a" strokeWidth="7" />
      <Ink w={2.5}>
        <circle cx="104" cy="148" r="9" fill="url(#ag-gold)" />
        <circle cx="104" cy="148" r="4.500" fill="#1b2560" />
      </Ink>

      {/* 後ろの腕 */}
      <Limb d="M102 98C86 104 72 112 68 124" w={18} c="#43339a" hi="#c4b7ff" />
      <Ink>
        <path d="M58 122c4-8 20-7 21 3 0 10-14 13-20 6z" fill="#e9bd9a" />
      </Ink>

      {/* 長い銀の髪と、静かな横顔 */}
      <Ink>
        <path d="M98 50c-10 18-8 38-14 54 10 2 16-2 20-8l4 10 12-18V50z" fill="url(#ag-hair)" />
        <path d="M102 48c-4 20 0 36 16 40 18 4 34-2 38-16 2-8 1-18-2-26z" fill="#f0c8a6" />
        <path d="M100 44h30c-2 12-10 18-20 20 0 8-4 14-10 16-4-12-4-24 0-36z" fill="url(#ag-hair)" />
      </Ink>
      <path d="M127 63q6-5 12 0M146 63q5-4 9 0" fill="none" stroke="#2a1c4a" strokeWidth="3" strokeLinecap="round" />
      <path d="M130 67l-1 5M150 67l1 5" stroke="#8fd2ff" strokeWidth="2.500" strokeLinecap="round" />
      <path d="M138 79q6 3 11-1" fill="none" stroke="#8a4a42" strokeWidth="2.500" strokeLinecap="round" />
      <Star x={141} y={52} r={5} fill="#a48bff" />

      {/* 先の折れた、とんがり帽 */}
      <Ink>
        <path d="M100 42C102 22 96 8 74 6c28-10 58 0 74 34z" fill="url(#ag-hat)" />
        <path d="M80 50c18-14 68-18 94-4 4 4 0 9-6 9-26-6-56-5-80 3-8 1-12-4-8-8z" fill="url(#ag-hat)" />
      </Ink>
      <path d="M101 42c14-5 32-6 47-3" fill="none" stroke="url(#ag-gold)" strokeWidth="6" />
      <path d="M100 14c12 0 22 6 30 14" fill="none" stroke="#c9bcff" strokeWidth="3" strokeLinecap="round" opacity=".7" />
      <Star x={118} y={28} r={7} />
      <circle cx="74" cy="7" r="5" fill="url(#ag-gold)" stroke="#0a0e16" strokeWidth="2.500" />

      {/* 前の手のひらに浮かぶ、潮のうずまく水晶玉 */}
      <Limb d="M136 98C150 120 166 126 184 122" w={18} c="#5241b4" hi="#d2c8ff" />
      <Ink>
        <path d="M164 112l12 18-14 14c-8-6-12-14-12-22z" fill="url(#ag-robe)" />
        <path d="M176 122c8-6 26-6 32 0-2 10-24 14-32 6z" fill="#e9bd9a" />
        <circle cx="194" cy="98" r="19" fill="url(#ag-orb)" />
      </Ink>
      <path d="M179 102c6-8 12-8 17-2s11 5 15-2M182 110c5-4 9-3 13 0s8 2 11 0" fill="none" stroke="#fff" strokeWidth="2.500" strokeLinecap="round" opacity=".85" />
      <circle cx="187" cy="89" r="4" fill="#fff" opacity=".9" />
      <g className="art-cloth" style={{ transformOrigin: '194px 98px' }}>
        <Star x={218} y={78} r={8} />
        <Star x={172} y={72} r={6} fill="#dcecff" />
        <Star x={222} y={112} r={5} fill="#dcecff" />
      </g>
    </svg>
  )
}
