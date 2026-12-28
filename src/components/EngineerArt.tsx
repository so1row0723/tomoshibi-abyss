import { Glow, Ink, Limb, Swing, Tone } from './artParts'

/** 深海の機械技師。銅の潜水帽に大きなゴーグル、背中に酸素タンク。大きなスパナと、火花を散らす溶接機を持つ */
export function EngineerArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 220" className={className} aria-hidden>
      <Tone id="en-suit" c={['#f3c065', '#c47f30', '#6e3f1e']} tilt />
      <Tone id="en-copper" c={['#ffd9a0', '#c9793a', '#6a3218']} tilt />
      <Tone id="en-steel" c={['#f4faff', '#9fb4c8', '#51667e']} tilt />
      <Tone id="en-tank" c={['#6fa9c9', '#2f607f', '#16324a']} tilt />
      <Tone id="en-lens" c={['#e4fbff', '#5fc2ff', '#1a5fae']} tilt />
      <Tone id="en-boot" c={['#5a4a48', '#241c24']} />
      <Glow id="en-spark" color="#5cb8ff" x={212} y={102} r={44} opacity={0.75} />

      {/* 背中の酸素タンクと、潜水帽へつながる管 */}
      <Ink>
        <path d="M58 92c0-12 26-12 26 0v52c0 10-26 10-26 0z" fill="url(#en-tank)" />
        <path d="M65 76h12v9H65z" fill="url(#en-copper)" />
        <path d="M57 104h28v7H57zM57 130h28v7H57z" fill="url(#en-copper)" />
      </Ink>
      <path d="M64 94v7M64 115v11" stroke="#cdeeff" strokeWidth="3" strokeLinecap="round" opacity=".8" />
      <path d="M71 76C68 52 78 42 94 48" fill="none" stroke="#0a0e16" strokeWidth="12" strokeLinecap="round" />
      <path d="M71 76C68 52 78 42 94 48" fill="none" stroke="#8b99a8" strokeWidth="6.500" strokeLinecap="round" strokeDasharray="1 7" />

      {/* 太い脚と、鉛の入った重い靴 */}
      <Limb d="M104 150C96 166 94 178 92 194" w={23} c="#a8682c" hi="#ffe0a8" />
      <Limb d="M130 150C140 164 144 178 144 194" w={23} c="#c0803a" hi="#ffe9bd" />
      <Ink>
        <path d="M76 190h30l4 22H68c0-10 2-17 8-22z" fill="url(#en-boot)" />
        <path d="M130 190h30c8 5 13 13 13 22h-45z" fill="url(#en-boot)" />
        <path d="M67 206h44v7H67zM127 206h47v7h-47z" fill="url(#en-copper)" />
      </Ink>
      <path d="M89 171l16 4M134 173l17-3" stroke="#6b3d1c" strokeWidth="4" strokeLinecap="round" />

      {/* 後ろの手で担いだ、大きなスパナ */}
      <Swing at="66px 134px" turn={116} push={26}>
        <Ink>
          <path d="M62 142 38 74l12-5 25 68z" fill="url(#en-steel)" />
          <path d="M37 78C20 72 14 54 24 38l12 5-1 14 12 5 10-10-4-12c16 6 22 24 12 38-6 8-18 12-28 0z" fill="url(#en-steel)" />
        </Ink>
        <path d="M46 78l19 54M25 46c-4 10-1 19 6 24" fill="none" stroke="#fff" strokeWidth="2.500" strokeLinecap="round" opacity=".85" />
      </Swing>

      {/* 胴の潜水服 */}
      <Ink>
        <path d="M92 90C82 108 82 134 88 158c18 8 42 8 60 0 5-24 4-50-6-68z" fill="url(#en-suit)" />
      </Ink>
      <path d="M95 104c-5 15-5 32-1 46" fill="none" stroke="#ffe9bd" strokeWidth="3" strokeLinecap="round" opacity=".7" />
      <path d="M118 104v26" stroke="#6e3f1e" strokeWidth="3" strokeLinecap="round" />
      {/* 胸の圧力計 */}
      <Ink w={2.5}>
        <circle cx="131" cy="120" r="10" fill="url(#en-copper)" />
        <circle cx="131" cy="120" r="6.500" fill="#eafaff" />
      </Ink>
      <path d="M131 121l4-4" stroke="#d63c2a" strokeWidth="2.500" strokeLinecap="round" />
      {/* 工具を差したベルト */}
      <path d="M88 147c18 8 42 8 60 0" fill="none" stroke="#0a0e16" strokeWidth="14" />
      <path d="M88 147c18 8 42 8 60 0" fill="none" stroke="#5a3824" strokeWidth="9" />
      <Ink w={2.5}>
        <path d="M98 146h14v18H98z" fill="#7a4d2e" />
        <path d="M101 146v-9h4v9zM107 146v-6h3v6z" fill="url(#en-steel)" />
        <path d="M124 146h13v11h-13z" fill="url(#en-copper)" />
      </Ink>

      {/* 後ろの腕 */}
      <Limb d="M96 100C80 106 68 116 66 130" w={20} c="#a8682c" hi="#ffe0a8" />
      <Ink>
        <path d="M54 126c4-9 23-8 24 3 1 12-16 16-23 8z" fill="#4a3a3a" />
      </Ink>

      {/* 潜水帽の襟と、銅の丸い帽子 */}
      <Ink>
        <path d="M84 88c4-10 62-12 68-1 4 6 2 12-4 14-18 6-42 6-60 0-5-3-7-8-4-13z" fill="url(#en-copper)" />
      </Ink>
      <g fill="#ffe9bd" stroke="#0a0e16" strokeWidth="1.500">
        <circle cx="94" cy="95" r="3" />
        <circle cx="110" cy="98" r="3" />
        <circle cx="127" cy="98" r="3" />
        <circle cx="143" cy="94" r="3" />
      </g>
      <Ink>
        <path d="M112 12h16v-7h-16z" fill="url(#en-steel)" />
        <path d="M84 84C72 52 88 12 122 11c34 0 50 38 36 73-20 8-54 8-74 0z" fill="url(#en-copper)" />
        <path d="M106 80C98 58 104 34 126 31c22-1 34 14 34 30 0 8-2 14-5 20-14 5-36 5-49-1z" fill="#1c2636" />
        <path d="M111 78c-5-16-1-34 16-37 17-1 27 9 28 21 0 6-1 11-3 15-12 4-30 5-41 1z" fill="#e8b184" />
      </Ink>
      <path d="M90 58c0-18 8-32 22-38" fill="none" stroke="#fff0d2" strokeWidth="4" strokeLinecap="round" opacity=".8" />

      {/* 大きなゴーグルと、口元の呼吸器 */}
      <path d="M106 54h52" stroke="#0a0e16" strokeWidth="12" />
      <path d="M106 54h50" stroke="#5a3824" strokeWidth="7" />
      <Ink>
        <circle cx="125" cy="54" r="13" fill="url(#en-copper)" />
        <circle cx="150" cy="54" r="11" fill="url(#en-copper)" />
        <circle cx="125" cy="54" r="8.500" fill="url(#en-lens)" />
        <circle cx="150" cy="54" r="7" fill="url(#en-lens)" />
        <path d="M126 70h24l3 9c-9 5-21 5-30 0z" fill="url(#en-steel)" />
      </Ink>
      <path d="M120 51l5-4M146 51l4-4" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
      <path d="M133 72v7M139 72v8M145 72v7" stroke="#26354a" strokeWidth="2.500" strokeLinecap="round" />

      {/* 前の手の溶接機と、青い火花 */}
      <Limb d="M140 102C152 118 166 120 180 112" w={20} c="#c98a42" hi="#ffe9bd" />
      <Ink>
        <path d="M176 97h20l4 5v8l-4 4h-20z" fill="url(#en-tank)" />
        <path d="M200 102l12 1v5l-12 2z" fill="url(#en-copper)" />
        <path d="M172 108c6-9 22-6 22 4 0 11-16 14-22 6z" fill="#4a3a3a" />
      </Ink>
      <g className="flame">
        <path d="M212 88l4 11 13-4-8 10 9 9-13-3-5 12-3-13-6-3 6-5z" fill="#8fd6ff" />
        <path d="M213 97l3 6 6 2-6 3-3 6-2-9z" fill="#fff" />
      </g>
    </svg>
  )
}
