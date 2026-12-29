import { GhostHint, GhostShip, Yacht } from './GhostShipArt'
import { MythicCrownShape } from './MythicCrownArt'
import { TrophyShape } from './TrophyArt'

/** タイトルと海辺の家の絵。動く部分の class は home.css にある。 */

interface ArtProps {
  className?: string
}

export function FishArt({ className }: ArtProps) {
  return (
    <svg viewBox="0 0 80 40" className={className} aria-hidden>
      <path d="M4 20C18 2 44 4 58 18L76 6q-6 14 0 28L58 22C44 36 18 38 4 20z" fill="#04131a" />
    </svg>
  )
}

/** 丸窓のついた小屋の扉。開くと中の明かりが見える */
export function DoorArt({ className }: ArtProps) {
  return (
    <svg viewBox="0 0 160 220" className={className} aria-hidden>
      <path d="M8 216V80a72 72 0 0 1 144 0v136z" fill="#3b2212" stroke="#5e3a1f" strokeWidth="8" />
      <path d="M20 212V82a60 60 0 0 1 120 0v130z" fill="#ffd589" />
      <path d="M50 212l14-46h34l12 46z" fill="#e8913b" opacity=".6" />
      <g className="door-panel">
        <path d="M20 212V82a60 60 0 0 1 120 0v130z" fill="#8a5630" />
        <path d="M50 32v180M80 22v190M110 32v180" stroke="#643a1c" strokeWidth="3" />
        <path d="M20 122h120v12H20zM20 184h120v12H20z" fill="#5a3319" />
        <circle cx="80" cy="82" r="25" fill="#ffc56b" stroke="#c8932f" strokeWidth="7" />
        <path d="M80 60v44M58 82h44" stroke="#c8932f" strokeWidth="4" />
        <circle cx="124" cy="156" r="6" fill="#e8b84a" />
      </g>
      <path d="M2 214h156" stroke="#8c7a5c" strokeWidth="8" strokeLinecap="round" />
    </svg>
  )
}

/** 縁のぼけた、ゆらめく明かり */
function Glow({ id, cx, cy, r }: { id: string; cx: number; cy: number; r: number }) {
  return (
    <>
      <radialGradient id={id}>
        <stop stopColor="#ffb04d" stopOpacity="0.95" />
        <stop offset="1" stopColor="#ff8a2a" stopOpacity="0" />
      </radialGradient>
      <circle className="home-glow" cx={cx} cy={cy} r={r} fill={`url(#${id})`} />
    </>
  )
}

/** 窓の外の海。波の周期は40で、同じ幅だけ動かして繰り返す。trophy なら、窓辺に超ロング制覇トロフィーを飾る。
 * ghost なら、ヨットのかわりに、押せる幽霊船が浮かぶ */
export function WindowArt({ className = '', trophy = false, ghost = false, onShip, onKnock }: ArtProps & { trophy?: boolean; ghost?: boolean; onShip?: () => void; onKnock?: () => void }) {
  const wave = `M-40 0q10-7 20 0${'t20 0'.repeat(17)}V90H-40z`
  return (
    <svg viewBox="0 0 300 180" className={`window-view ${className}`} role={ghost ? 'group' : 'img'} aria-label="窓の外に広がる青い海">
      <defs>
        <clipPath id="window-view">
          <rect x="16" y="14" width="268" height="138" />
        </clipPath>
        <linearGradient id="window-sky" x2="0" y2="1">
          <stop stopColor="#5fb3dd" />
          <stop offset="1" stopColor="#d7f0ee" />
        </linearGradient>
      </defs>
      <g clipPath="url(#window-view)">
        <path d="M16 14h268v138H16z" fill="url(#window-sky)" />
        <circle cx="222" cy="44" r="15" fill="#fff3c2" />
        <path d="M50 46q9-15 24-5 16-9 22 5zM120 34q7-11 18-4 12-6 17 4z" fill="#fff" opacity=".85" />
        <g transform="translate(0 84)">
          <path className="window-wave" d={wave} fill="#2f8fbd" />
        </g>
        <path d="M236 86l5-38h12l5 38z" fill="#f4efe2" />
        <path d="M239 66h16l1 8h-18z" fill="#cf5340" />
        <path d="M240 48v-9h14v9zM238 39l9-8 9 8z" fill="#5a3a28" />
        <path d="M214 92q8-13 28-10 30-4 48 12v6h-76z" fill="#4f7a54" />
        {!ghost && <Yacht onKnock={onKnock} />}
        <g transform="translate(0 104)">
          <path className="window-wave window-wave-near" d={wave} fill="#1d6f9f" />
        </g>
        {ghost && <GhostShip onOpen={onShip} />}
        <g transform="translate(0 126)" pointerEvents="none">
          <path className="window-wave" d={wave} fill="#14557f" />
        </g>
      </g>
      <path pointerEvents="none" d="M16 14h268v138H16zM150 14v138M16 82h268" fill="none" stroke="#4a2a14" strokeWidth="9" />
      <path d="M12 10h276v146H12z" fill="none" stroke="#7a4a27" strokeWidth="6" />
      <path d="M4 156h292v14H4z" fill="#8f5b33" />
      <path d="M10 8c34 26 30 88 10 122L8 126zM290 8c-34 26-30 88-10 122l12-4z" fill="#d98b4a" opacity=".95" />
      <path d="M38 156v-14h22v14zM49 142c-10-6-12-16-8-24 6 6 8 14 8 24zm0 0c2-12 8-18 16-19 0 9-6 17-16 19z" fill="#4f8a54" stroke="#33623b" />
      {trophy && (
        <g transform="translate(104 41) scale(1.16)">
          <TrophyShape />
        </g>
      )}
      {ghost && <GhostHint />}
    </svg>
  )
}

export function BookshelfArt({ className }: ArtProps) {
  // [x, 幅, 高さ, 色]。棚の板の上に並べる
  const rows: [number, number, number, string][][] = [
    [[24, 16, 50, '#a63d2f'], [42, 12, 44, '#d9a441'], [56, 18, 54, '#2f6c86'], [76, 13, 46, '#5b7f4b'], [120, 16, 52, '#7a4a80'], [138, 13, 45, '#c96f3b'], [153, 20, 54, '#23506b']],
    [[24, 20, 54, '#3f7566'], [46, 13, 46, '#c7553f'], [61, 15, 50, '#e0b765'], [98, 14, 48, '#2f5d8f'], [114, 18, 54, '#8c3b3b'], [134, 12, 44, '#6b8f5a'], [148, 24, 50, '#b98442']],
    [[70, 16, 48, '#7a4a80'], [88, 20, 54, '#a63d2f'], [110, 13, 46, '#2f6c86'], [125, 16, 51, '#d9a441'], [143, 14, 45, '#3f7566'], [159, 14, 52, '#c96f3b']],
  ]
  return (
    <svg viewBox="0 0 200 270" className={className} aria-hidden>
      <path d="M8 12h184v250H8z" fill="#3c2110" />
      {rows.map((books, row) => (
        <g key={row} transform={`translate(0 ${84 + row * 76})`}>
          {books.map(([x, width, height, color]) => (
            <g key={x}>
              <rect x={x} y={-height} width={width} height={height} rx="2" fill={color} />
              <path d={`M${x + 3} ${10 - height}h${width - 6}M${x + 3} -9h${width - 6}`} stroke="#f3dca6" strokeWidth="2" opacity=".75" />
            </g>
          ))}
          <path d="M16 0h168v9H16z" fill="#99623a" />
        </g>
      ))}
      <path d="M92 84c-2-18 6-28 14-28s14 12 10 28zM99 84c0-12 3-20 7-28M110 84c0-12-2-20-4-28" fill="#f0c9b1" stroke="#b77f68" strokeWidth="2" />
      <path d="M26 236v-20h34v20zM30 216v-8h26v8z" fill="#bfe3e6" opacity=".55" />
      <path d="M32 230h20l5-8H28zM41 222v-10l9 8z" fill="#f4e3bd" />
      <path d="M8 12h12v250H8zM180 12h12v250h-12zM2 4h196v12H2zM4 254h192v12H4z" fill="#7d4c2a" />
    </svg>
  )
}

export function DeskArt({ className }: ArtProps) {
  return (
    <svg viewBox="0 0 320 170" className={className} aria-hidden>
      <path d="M30 92h20v74H30zM270 92h20v74h-20z" fill="#5d361b" />
      <path d="M50 94h220v28H50z" fill="#6f4324" />
      <path d="M128 101h64v14h-64z" fill="#8a5630" />
      <circle cx="160" cy="108" r="3.500" fill="#e8b84a" />
      <path d="M24 66h272l18 28H6z" fill="#a66c3e" />
      <path d="M6 94h308v8H6z" fill="#7d4c2a" />
      <path d="M82 56l150-6 22 36-190 4z" fill="#ead6a4" stroke="#b08a50" strokeWidth="2" />
      <path d="M100 66q22 14 44 2t42 6 38-2" fill="none" stroke="#a32c1c" strokeWidth="3" strokeDasharray="6 5" />
      <path d="m218 66 10 9m0-9-10 9" stroke="#a32c1c" strokeWidth="3.500" />
      <path d="M96 78q16-8 30 0t26 2M170 58q14 6 28 0" fill="none" stroke="#5f8f94" strokeWidth="2" />
      <ellipse cx="80" cy="54" rx="9" ry="7" fill="#d9bf85" stroke="#b08a50" />
      <circle cx="262" cy="72" r="13" fill="#e8b84a" />
      <circle cx="262" cy="72" r="9" fill="#f7efd8" />
      <path d="m262 65 3 7-3 7-3-7z" fill="#b3311f" />
      <Glow id="desk-glow" cx={46} cy={44} r={62} />
      <path d="M36 24a10 10 0 0 1 20 0" fill="none" stroke="#3a4a50" strokeWidth="4" />
      <path d="M32 24h28v6H32zM30 60h32v8H30z" fill="#3a4a50" />
      <path d="M35 30h22v30H35z" fill="#ffe7a8" />
      <path className="flame" d="M46 36c7 8 7 18 0 22-7-4-7-14 0-22z" fill="#ff9a2e" />
    </svg>
  )
}

/** beaten に入っているボスの記念品だけ、色つきで棚に飾る。crown なら、その上に神話の王冠が浮かぶ */
export function FireplaceArt({ beaten, crown = false, className }: ArtProps & { beaten: string[]; crown?: boolean }) {
  const trophy = (id: string) => (beaten.includes(id) ? '' : 'trophy-missing')
  return (
    <svg viewBox="0 0 240 270" className={className} aria-hidden>
      <path d="M58 0h124v64H58z" fill="#6f665e" />
      <path d="M58 20h124M58 42h124M100 0v20M146 0v20M78 20v22M122 20v22M164 20v22M100 42v22M146 42v22" stroke="#4d4640" strokeWidth="3" />
      {crown && (
        <g transform="translate(66 -106) scale(1.08)">
          <MythicCrownShape />
        </g>
      )}
      {/* クラーケンの触腕 */}
      <g className={trophy('kraken')}>
        <path d="M52 60h42v10H52z" fill="#a8701c" />
        <path d="M66 62C58 40 66 20 84 22c12 2 12 18 2 18-6 0-6-7-2-8" fill="none" stroke="#7c5cc4" strokeWidth="10" strokeLinecap="round" />
        <path d="M66 48h.01M67 36h.01M75 28h.01" stroke="#48e0c0" strokeWidth="4" strokeLinecap="round" />
      </g>
      {/* 海神の三叉の槍 */}
      <g className={trophy('poseidon')}>
        <path d="M146 60h42v10h-42z" fill="#a8701c" />
        <path d="M167 62V16M155 16c0 15 4 19 12 19s12-4 12-19" fill="none" stroke="#f0c95a" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="m155 6-4 12h8zM167 4l-4 13h8zM179 6l-4 12h8z" fill="#f0c95a" />
      </g>
      {/* 熾天使の羽 */}
      <g className={trophy('seraphim')}>
        <path d="M104 40C98 24 104 10 120 3c2 14-2 28-12 36z" fill="#fffaf0" stroke="#e0b040" strokeWidth="2" />
        <path d="M103 45q6-18 13-34" fill="none" stroke="#e0b040" strokeWidth="2.500" strokeLinecap="round" />
      </g>
      {/* 雷神の稲妻 */}
      <g className={trophy('zeus')}>
        <path d="M138 2 124 24h8l-7 18 18-23h-9l9-17z" fill="#ffe14a" stroke="#fff8c8" strokeWidth="1.500" strokeLinejoin="round" />
      </g>
      {/* 竜の角 */}
      <g className={trophy('ancient-dragon')}>
        <path d="M10 60h38v10H10z" fill="#6d4a2c" />
        <path d="M16 62C8 40 20 16 46 6 34 22 34 42 40 62z" fill="#ecd9ac" />
        <path d="M13 50q12 4 24-1M15 38q10 4 20-1M21 26q7 3 14-1" fill="none" stroke="#a9793f" strokeWidth="3" />
        <path d="M13 56h30v7H13z" fill="#a3231c" />
      </g>
      {/* ミノタウロスの戦斧 */}
      <g className={trophy('minotaur')}>
        <path d="M192 60h38v10h-38z" fill="#6d4a2c" />
        <path d="M211 62V10" stroke="#b07a48" strokeWidth="5" strokeLinecap="round" />
        <path d="M208 38c-8-2-14 0-18 6-4-12-2-26 4-34 4 6 8 8 14 8zM214 38c8-2 14 0 18 6 4-12 2-26-4-34-4 6-8 8-14 8z" fill="#c3cad0" />
      </g>
      <path d="M108 70V46h24v24z" fill="#d9b27a" stroke="#7d4c2a" strokeWidth="4" />
      <path d="M113 64q7-8 14 0" fill="none" stroke="#2f6c86" strokeWidth="3" />
      <path d="M8 70h224v18H8z" fill="#8f5b33" />
      <path d="M8 84h224v5H8z" fill="#5d361b" />
      <path d="M22 89h196v164H22z" fill="#8a8078" />
      <path d="M22 118h40M22 148h32M22 178h32M22 208h32M178 118h40M186 148h32M186 178h32M186 208h32M46 89v29M38 118v30M44 148v30M36 178v30M44 208v45M194 89v29M204 118v30M196 148v30M206 178v30M198 208v45M90 89v18M120 89v14M150 89v18" stroke="#5c544d" strokeWidth="3" />
      <path d="M54 253V150a66 48 0 0 1 132 0v103z" fill="#1c100b" stroke="#5c544d" strokeWidth="6" />
      <Glow id="fire-glow" cx={120} cy={208} r={66} />
      <path className="flame flame-slow" d="M84 238c-14-28 10-40 12-68 16 16 14 28 20 36 4-22 12-36 24-48-2 28 26 46 14 80z" fill="#f2622a" />
      <path className="flame" d="M96 238c-8-20 8-28 14-46 6 12 12 16 14 24 4-10 6-14 10-18 0 18 16 24 8 40z" fill="#ffae3b" />
      <path className="flame flame-fast" d="M108 238c-6-14 6-20 12-30 6 10 18 16 10 30z" fill="#fff0ad" />
      <path d="M78 236l84 12M162 236l-84 12" stroke="#6b3e1f" strokeWidth="12" strokeLinecap="round" />
      <path d="M8 252h224v14H8z" fill="#6f665e" />
    </svg>
  )
}

/** 怪しく光る渦を、石の輪が囲んでいる */
export function GateArt({ className }: ArtProps) {
  return (
    <svg viewBox="0 0 200 270" className={className} aria-hidden>
      <defs>
        <radialGradient id="gate-core">
          <stop stopColor="#f3e6ff" />
          <stop offset=".25" stopColor="#b77cff" />
          <stop offset=".7" stopColor="#5a2bb0" />
          <stop offset="1" stopColor="#1d0f45" />
        </radialGradient>
        <radialGradient id="gate-aura">
          <stop offset=".55" stopColor="#a86bff" stopOpacity=".85" />
          <stop offset="1" stopColor="#4fe0d8" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle className="gate-aura" cx="100" cy="126" r="128" fill="url(#gate-aura)" />
      <path d="M22 262l14-46h128l14 46z" fill="#4c4658" />
      <path d="M12 250h176v14H12zM34 228h132v14H34z" fill="#686178" />
      <circle cx="100" cy="126" r="90" fill="#5d566c" />
      <circle cx="100" cy="126" r="90" fill="none" stroke="#3a3547" strokeWidth="5" />
      <path d="M100 36v26M100 190v26M10 126h26M164 126h26M36 62l19 19M145 171l19 19M164 62l-19 19M55 171l-19 19" stroke="#3a3547" strokeWidth="4" />
      <circle cx="100" cy="126" r="66" fill="url(#gate-core)" stroke="#2c2440" strokeWidth="6" />
      <g className="gate-swirl" fill="none" strokeLinecap="round">
        {/* 回転の中心をそろえるための、見えない円 */}
        <circle cx="100" cy="126" r="60" stroke="none" />
        <path d="M100 126c10-18 38-10 36 14-3 28-42 38-62 14-22-30 2-72 40-70" stroke="#7ff0e6" strokeWidth="6" opacity=".85" />
        <path d="M100 126c-10 18-38 10-36-14 3-28 42-38 62-14 22 30-2 72-40 70" stroke="#ffc2ee" strokeWidth="5" opacity=".85" />
      </g>
      <g className="gate-runes" fill="none" stroke="#a5fff4" strokeWidth="3.500" strokeLinecap="round" strokeLinejoin="round">
        <path d="M66 46l4 9 8-6M128 48l3 9 7-9M172 92l-9 3 9 7M174 154l-10-1 6-8M134 200l-4-8-6 7M72 206l2-10 7 6M26 158l10-3-5-7M27 96l9 5-1-10" />
      </g>
      <path d="M22 236q8-14 20-6 2-12 12-6M150 242q6-14 18-8 6-8 12 0" fill="none" stroke="#4f8a54" strokeWidth="5" strokeLinecap="round" />
    </svg>
  )
}
