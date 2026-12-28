import { type EnemyLook, Glow, Ink, LINE, Limb, Swing, Tone } from './artParts'

/** 光背を巡る4つの世界。天空・森・海・奈落の順 */
const WORLDS = [
  { x: 96, y: -8, c: '#ffd86a', hi: '#fff6cc' },
  { x: 168, y: -44, c: '#4fd08a', hi: '#d2ffe0' },
  { x: 248, y: -26, c: '#3f9cf0', hi: '#d0ecff' },
  { x: 292, y: 42, c: '#ff5a34', hi: '#ffd2a0' },
]
const STARS = [
  [150, 118, 3], [176, 146, 2], [206, 112, 2.5], [222, 156, 3], [164, 178, 2], [240, 128, 2], [196, 194, 3], [232, 196, 2], [142, 154, 2], [214, 218, 2], [174, 214, 2.5], [254, 172, 2.5],
]

/** 超ロングモードのラスボスの絵。320×250 に描き、左を向く */
export const ODYSSEY_ENEMY_ART: Record<string, EnemyLook> = {
  'abyss-overlord': {
    motion: 'float',
    size: 'boss',
    // 光背までが 320×250 に収まるように縮める。大きさは odyssey.css で補う
    art: (
      <g transform="translate(30 47) scale(0.81)">
        <Tone id="ao-robe" c={['#4a2f8c', '#1d1450', '#070618']} tilt />
        <Tone id="ao-hood" c={['#7a52cc', '#33206e', '#120c30']} tilt />
        <Tone id="ao-gold" c={['#fff4c0', '#e0a83c', '#7a4a14']} tilt />
        <Tone id="ao-bone" c={['#fbf4ff', '#b9a8e0', '#5a4890']} tilt />
        <Tone id="ao-shard" c={['#d8fbff', '#5cc8f0', '#2a3c9c']} />
        <Glow id="ao-aura" color="#8a4cff" x={196} y={96} r={175} opacity={0.6} />
        {/* 全世界を巡らせる光背 */}
        <g fill="none">
          <circle cx="196" cy="70" r="112" stroke={LINE} strokeWidth="13" />
          <circle cx="196" cy="70" r="112" stroke="url(#ao-gold)" strokeWidth="7" />
          <circle cx="196" cy="70" r="94" stroke="#b48cff" strokeWidth="3" strokeDasharray="3 14" strokeLinecap="round" />
          <path d="M196-56v24M196 172v24M70 70h24M298 70h24M107-19l16 16M269 143l16 16M285-19l-16 16" stroke="url(#ao-gold)" strokeWidth="7" strokeLinecap="round" />
        </g>
        {WORLDS.map(({ x, y, c, hi }) => (
          <g key={x}>
            <circle className="art-glow" cx={x} cy={y} r="25" fill={c} opacity=".35" />
            <circle cx={x} cy={y} r="15" fill={c} stroke={LINE} strokeWidth="4" />
            <path d={`M${x - 8} ${y - 4}q4-7 11-6M${x - 12} ${y + 4}q12 7 24-1`} fill="none" stroke={hi} strokeWidth="3" strokeLinecap="round" />
          </g>
        ))}
        {/* 奥の腕。指を開いて世界を操る */}
        <Limb d="M246 104c30 6 42 26 38 52" w={24} c="#2c1c66" hi="#9a7ae8" />
        <Ink w={4}>
          <path d="M272 148l28-2 6 18-8 14-24 2-12-14z" fill="url(#ao-bone)" />
          <path d="M268 172l-8 30 18-22zM282 178l2 32 12-30zM298 170l18 24-4-32z" fill="url(#ao-bone)" />
        </Ink>
        {/* 星空を織り込んだ衣。裾は闇に溶ける */}
        <Ink w={4}>
          <path
            className="art-cloth"
            style={{ transformOrigin: '196px 90px' }}
            d="M150 76c30-18 74-16 96 4 28 40 38 92 34 150l-18-14-8 34-22-30-14 38-20-34-18 32-12-36-24 22 4-36-22 8c4-54 4-104 24-138z"
            fill="url(#ao-robe)"
          />
        </Ink>
        <path d="M166 92c-14 36-20 70-20 104M236 94c14 34 22 68 22 108M204 100c2 42 0 82-6 122" fill="none" stroke="#8a62e0" strokeWidth="4" strokeLinecap="round" opacity=".55" />
        {STARS.map(([x, y, r]) => (
          <circle key={`${x}-${y}`} className="art-glow" cx={x} cy={y} r={r} fill="#fff" />
        ))}
        {/* 胸に開いた創世の眼 */}
        <circle className="art-glow" cx="184" cy="132" r="33" fill="#d05cff" opacity=".45" />
        <path d="M150 132c16-24 52-24 70 0-18 24-54 24-70 0z" fill="#fff0ff" stroke={LINE} strokeWidth="4" strokeLinejoin="round" />
        <circle cx="180" cy="132" r="14" fill="#8a1cd0" />
        <path d="M178 119c5 8 5 18 0 26-5-8-5-18 0-26z" fill="#0a0418" />
        <circle cx="174" cy="126" r="4" fill="#fff" />
        {/* 肩から突き出す結晶 */}
        <Ink w={4}>
          <path d="M238 86l14-54 18 44 28-22-16 48-26 12z" fill="url(#ao-shard)" />
          <path d="M212 74c22-10 44 0 50 22-10 18-34 22-52 8z" fill="url(#ao-gold)" />
        </Ink>
        <path d="M252 40l2 42M286 64l-18 26" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".7" />
        {/* 頭巾と、左を向いた仮面 */}
        <Ink w={4}>
          <path d="M128 40c2-40 36-60 66-46 28 14 36 48 26 88-20 18-52 20-74 6z" fill="url(#ao-hood)" />
          <path d="M126 28c12-16 36-20 50-8 10 18 8 42-4 60l-22 16-18-8-10-28z" fill="url(#ao-bone)" />
          <path d="M124 26 100 0l34 8-4-40 24 30 18-42 10 42 32-24-12 40-26 4z" fill="url(#ao-gold)" />
        </Ink>
        <path d="M126 42l20 4-6 11-14-3zM156 44l18-6-4 14-12 4z" fill="#2a0a4a" />
        <path className="art-glow" d="M129 46l12 3-4 5-8-2zM159 48l10-4-2 7-7 2z" fill="#ff7af0" />
        <path className="art-glow" d="M146 24l7 10-7 11-7-11z" fill="#7af6ff" stroke={LINE} strokeWidth="3" strokeLinejoin="round" />
        <path d="M134 72c10 4 20 3 28-3M140 70v12M148 72v12M156 69v11" fill="none" stroke="#2a0a4a" strokeWidth="4" strokeLinecap="round" />
        <path d="M140-2h.01M172-6h.01M190 4h.01" stroke="#c03cff" strokeWidth="9" strokeLinecap="round" />
        {/* 左へ突き出す手。掌に、すべてを呑む黒い星を掲げる */}
        <Swing at="152px 104px" turn={-12} push={-40}>
          <Limb d="M154 104c-34 0-54 12-70 36" w={28} c="#33206e" hi="#a98cf0" />
          <path d="M126 96l12 28M106 108l16 24" stroke={LINE} strokeWidth="11" strokeLinecap="round" />
          <path d="M126 96l12 28M106 108l16 24" stroke="#e0a83c" strokeWidth="6" strokeLinecap="round" />
          <circle className="art-glow" cx="42" cy="122" r="42" fill="#a03cff" opacity=".5" />
          <circle cx="42" cy="122" r="22" fill="#05020f" stroke="#ff9af4" strokeWidth="4" />
          <ellipse cx="42" cy="122" rx="39" ry="10" transform="rotate(-18 42 122)" fill="none" stroke="#ffe08a" strokeWidth="5" />
          <Ink w={4}>
            <path d="M72 134l22 2 4 18-14 14-22-2-8-16z" fill="url(#ao-bone)" />
            <path d="M58 146l-32 6 30 12zM66 160l-20 22 34-12zM70 138 60 112l24 22z" fill="url(#ao-bone)" />
          </Ink>
        </Swing>
        {/* 手前の肩 */}
        <Ink w={4}>
          <path d="M138 82l-20-34 30 18 4-32 20 38z" fill="url(#ao-shard)" />
          <path d="M126 96c2-20 24-30 44-20 10 12 8 30-6 38-18 4-34-4-38-18z" fill="url(#ao-gold)" />
        </Ink>
        <path d="M138 90c6-8 14-10 22-8" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".8" />
      </g>
    ),
  },
}
