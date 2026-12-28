import { type EnemyLook, Glow, Ink, LINE, Limb, Swing, Tone } from './artParts'

/** 装甲車の車輪 */
function Wheel({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill="#241c1a" stroke={LINE} strokeWidth="4" />
      <circle cx={x} cy={y} r={r * 0.8} fill="none" stroke="#5a4a42" strokeWidth={r * 0.16} strokeDasharray={`${r * 0.3} ${r * 0.2}`} />
      <circle cx={x} cy={y} r={r * 0.46} fill="#8a4a28" stroke={LINE} strokeWidth="3" />
      <circle cx={x} cy={y} r={r * 0.15} fill="#e0a868" />
    </g>
  )
}

/** 世紀末の敵の絵。キーは data/enemies/wasteland.ts の id。通常は 240×220、ボスは 320×250 に描く */
export const WASTELAND_ENEMY_ART: Record<string, EnemyLook> = {
  'waste-raider': {
    motion: 'breathe',
    art: (
      <>
        <Tone id="wr-skin" c={['#e8ac78', '#b06a40', '#6a3820']} tilt />
        <Tone id="wr-leather" c={['#5c4a48', '#332628', '#1c1418']} tilt />
        <Tone id="wr-hair" c={['#ff7a3a', '#e02c3c', '#7c1434']} />
        <Tone id="wr-steel" c={['#f0e8dc', '#a08c7c', '#5a4a40']} tilt />
        {/* 振りかぶった奥の鉈 */}
        <Swing at="146px 100px" turn={-95} push={-24}>
          <Limb d="M146 102c22-4 36-18 40-38" w={17} c="#8c5232" />
          <Ink>
            <path d="M176 64 186 8c14-12 30-8 36 4l-26 58z" fill="url(#wr-steel)" />
            <path d="m178 62 20 6-6 18-18-6z" fill="#5a3422" />
          </Ink>
          <path d="M192 16l-8 44M206 30l8 4M200 44l8 4" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".7" />
          <circle cx="185" cy="72" r="10" fill="#b06a40" stroke={LINE} strokeWidth="3" />
        </Swing>
        {/* 脚 */}
        <Limb d="M136 160l12 40" w={20} c="#3c3440" />
        <Limb d="M112 160l-18 40" w={21} c="#544858" />
        <Ink>
          <path d="M106 192H86c-12 2-20 10-22 20h42zM162 194h-24c-8 4-12 10-14 18h40z" fill="#2c2022" />
          <path d="M88 188h22v10H88zM138 188h24v10h-24z" fill="#8a4a28" />
        </Ink>
        {/* 革の胴着と、はだけた胸 */}
        <Ink>
          <path d="M98 96c14-14 44-16 58-2 6 20 6 48-2 72-18 8-38 8-56 0-8-24-8-48 0-70z" fill="url(#wr-skin)" />
          <path d="M98 96c-10 22-10 48 0 70l16 6-4-74zM156 94c8 20 8 48-2 72l-18 6-2-80z" fill="url(#wr-leather)" />
          <path d="M94 154c20 8 42 8 62 0l2 14c-22 8-44 8-66 0z" fill="#6a3a20" />
          <path d="M116 156h18v16h-18z" fill="#d8a04a" />
        </Ink>
        <path d="M118 112c6 4 12 4 16 0M120 126h12M120 138h12" fill="none" stroke="#7a4228" strokeWidth="3" strokeLinecap="round" />
        {/* 廃タイヤの肩当て */}
        <path d="M138 104c2-20 34-24 42 0" fill="none" stroke={LINE} strokeWidth="24" />
        <path d="M138 104c2-20 34-24 42 0" fill="none" stroke="#3a3230" strokeWidth="17" />
        <path d="M138 104c2-20 34-24 42 0" fill="none" stroke="#8a7a70" strokeWidth="17" strokeDasharray="3 8" />
        {/* 左を向いた顔と、逆立つ髪 */}
        <Ink>
          <path d="M84 44C76 22 76 6 92-10c2 10 6 14 12 16C104-8 112-18 126-22c-2 12 2 18 8 22 8-10 18-14 32-12-8 8-10 16-6 26 8 0 14 4 18 12-14 0-22 8-28 26l-24 10z" fill="url(#wr-hair)" />
          <path d="M80 50c0-20 16-30 36-30 24 0 38 16 36 38-2 24-20 38-42 38-18 0-26-10-28-22l-10-6 8-8z" fill="url(#wr-skin)" />
          <path d="M126 58c0-8 14-10 16 0 0 10-10 14-14 8z" fill="#c98050" />
        </Ink>
        <path d="M96 14c4 10 6 16 4 26M124 0c2 12 2 22-2 32M148 12c-6 10-10 18-12 28" fill="none" stroke="#ffc07a" strokeWidth="4" strokeLinecap="round" opacity=".8" />
        <path d="M78 50c12-6 30-8 42-4l-2 14c-12 4-24 4-34 0z" fill="#241a20" stroke={LINE} strokeWidth="3" strokeLinejoin="round" />
        <path d="M84 54l12-3M104 51l12 1" stroke="#ffb03a" strokeWidth="6" strokeLinecap="round" />
        <path d="M80 80c12-2 22-4 30-10-2 12-12 18-26 16z" fill="#2a1010" stroke={LINE} strokeWidth="2.500" strokeLinejoin="round" />
        <path d="M84 80l22-7" stroke="#fff2d8" strokeWidth="4" strokeDasharray="4 2" />
        <path d="M124 74l12 6M122 80l12 6" stroke="#7a3020" strokeWidth="3" strokeLinecap="round" />
        <circle cx="136" cy="70" r="4" fill="none" stroke="#e8d0a0" strokeWidth="2.500" />
        {/* 左へ突き出した手前の鉈と、垂れた鎖 */}
        <Swing at="104px 110px" turn={26} push={-22}>
          <Limb d="M104 112C88 130 74 134 58 128" w={18} c="#c07a4a" hi="#ffd8a8" />
          <Ink>
            <path d="M60 116 18 74C6 74-2 84 0 96l44 40z" fill="url(#wr-steel)" />
            <path d="m44 118 14-12 16 16-14 14z" fill="#5a3422" />
          </Ink>
          <path d="M14 82l36 34" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".8" />
          <circle cx="60" cy="127" r="11" fill="#d08a58" stroke={LINE} strokeWidth="3" />
          <path d="M66 138c4 12 0 20 6 30s0 16 4 24" fill="none" stroke={LINE} strokeWidth="9" strokeLinecap="round" />
          <path d="M66 138c4 12 0 20 6 30s0 16 4 24" fill="none" stroke="#b0a090" strokeWidth="5" strokeDasharray="6 4" />
        </Swing>
      </>
    ),
  },

  'scrap-sentry': {
    motion: 'breathe',
    art: (
      <>
        <Tone id="ss-a" c={['#e09a58', '#9c5228', '#4c2414']} tilt />
        <Tone id="ss-b" c={['#a8b0ac', '#66706e', '#2e3638']} tilt />
        <Glow id="ss-g" color="#ff4a2a" x={78} y={66} r={52} />
        {/* 無限軌道 */}
        <Ink w={4}>
          <path d="M66 176h124c18 0 26 8 26 18s-8 18-26 18H66c-18 0-26-8-26-18s8-18 26-18z" fill="#2a2628" />
        </Ink>
        <path d="M66 182h124c10 0 18 4 18 12s-8 12-18 12H66c-10 0-18-4-18-12s8-12 18-12z" fill="none" stroke="#6a6460" strokeWidth="6" strokeDasharray="9 5" />
        {[72, 110, 148, 184].map((x) => (
          <circle key={x} cx={x} cy="194" r="8" fill="#8a4a28" stroke={LINE} strokeWidth="3" />
        ))}
        {/* 背中から突き出た鉄のトゲ */}
        <Ink>
          <path d="M176 90l46-22-28 40zM184 118l50-4-40 24zM178 146l44 14-46 8zM150 62l26-42 2 50zM114 50l6-44 18 40z" fill="url(#ss-b)" />
        </Ink>
        {/* 継ぎはぎの胴 */}
        <Ink w={4}>
          <path d="M76 60l40-16h52l22 28v84l-20 22H84l-18-22V80z" fill="url(#ss-a)" />
          <path d="M118 46h48l20 28-6 30-58-8z" fill="url(#ss-b)" />
          <path d="M126 130l56-8 6 34-18 20h-44z" fill="#7a4426" />
        </Ink>
        <path d="M80 64l38-15" stroke="#ffe0b0" strokeWidth="5" strokeLinecap="round" opacity=".8" />
        <path d="M128 54h.01M158 54h.01M174 78h.01M130 90h.01M134 138h.01M174 132h.01M134 168h.01" stroke="#241a18" strokeWidth="8" strokeLinecap="round" />
        <path d="M134 150l38-6M136 160l34-4" stroke="#3a1c10" strokeWidth="4" strokeLinecap="round" />
        <path d="M100 116l22 6-4 14" fill="none" stroke="#3a1c10" strokeWidth="4" strokeLinejoin="round" />
        {/* 1つ目の頭 */}
        <Ink w={4}>
          <path d="M56 52l22-18h34l12 18v28l-14 12H66L54 80z" fill="url(#ss-b)" />
          <path d="M52 54h54v24H52z" fill="#181416" />
          <path d="M92 34V12h8v22z" fill="#66706e" />
        </Ink>
        <circle cx="96" cy="10" r="5" fill="#ff5a34" stroke={LINE} strokeWidth="2.500" />
        <ellipse cx="72" cy="66" rx="12" ry="9" fill="#ff3a1c" />
        <ellipse cx="69" cy="65" rx="5" ry="4" fill="#fff0c0" />
        <path d="M66 84h42" stroke="#241a18" strokeWidth="5" strokeDasharray="6 4" />
        {/* 前に構えた、トゲだらけの廃材の盾 */}
        <Swing at="110px 128px" push={-26}>
          <Limb d="M118 126C100 140 82 142 60 138" w={16} c="#5c6664" />
          <Ink w={4}>
            <path d="M36 88l30 8 4 40-6 42-30 10-12-46z" fill="url(#ss-b)" />
            <path d="M30 104 0 96l26 26zM22 134l-24 4 26 14zM30 168 8 184l30-4z" fill="#e8dccc" />
          </Ink>
          <path d="M42 100l18 5M34 142h28M42 172l18-5" stroke="#2a3032" strokeWidth="4" strokeLinecap="round" />
          <path d="m38 116 20 14M58 114l-20 18" stroke="#ffb03a" strokeWidth="5" strokeLinecap="round" />
        </Swing>
      </>
    ),
  },

  'rad-mutant': {
    motion: 'breathe',
    art: (
      <>
        <Tone id="rm-a" c={['#d8f078', '#7ca83c', '#36561f']} tilt />
        <Tone id="rm-b" c={['#a8c85a', '#587e30', '#263e1a']} tilt />
        <Glow id="rm-g" color="#c8ff3a" x={120} y={104} r={112} opacity={0.42} />
        {/* 奥の細い腕と脚 */}
        <Limb d="M160 104c22 8 30 26 26 52l-8 16" w={13} c="#587e30" />
        <path d="M180 170l-10 14M182 172l-2 16M186 170l6 14" stroke={LINE} strokeWidth="6" strokeLinecap="round" />
        <Limb d="M142 164c10 12 8 26 12 38" w={20} c="#4c6c2a" />
        <Limb d="M108 168c-10 12-6 22-12 34" w={22} c="#6e9638" />
        <Ink>
          <path d="M104 194H80c-10 4-14 10-16 18h42zM166 196h-24c-8 4-12 8-14 16h42z" fill="url(#rm-b)" />
        </Ink>
        {/* こぶだらけの胴 */}
        <Ink>
          <path d="M82 104c4-34 40-52 70-40 26 10 34 38 24 68-8 28-28 44-54 42-28-2-44-34-40-70z" fill="url(#rm-a)" />
          <path d="M146 66c10-18 36-10 34 10 14 2 18 20 4 26-14 0-34-12-38-36z" fill="url(#rm-b)" />
          <path d="M96 156c18 10 44 10 62-2l4 22-14-4-10 10-12-10-12 10-8-10-12 4z" fill="#6a4a34" />
        </Ink>
        <g className="art-glow" fill="#f0ff9a" stroke="#4c6c2a" strokeWidth="3">
          <circle cx="164" cy="78" r="8" />
          <circle cx="178" cy="92" r="5" />
          <circle cx="150" cy="130" r="9" />
          <circle cx="134" cy="146" r="5" />
          <circle cx="164" cy="116" r="5" />
        </g>
        <path d="M94 96c4-16 16-26 30-30" fill="none" stroke="#f6ffc0" strokeWidth="5" strokeLinecap="round" opacity=".8" />
        <path d="M100 132c10 8 22 10 32 6M102 144c8 6 16 8 24 6" fill="none" stroke="#36561f" strokeWidth="4" strokeLinecap="round" />
        {/* 首のない、左を向いた頭 */}
        <Ink>
          <path d="M54 66c0-26 22-40 46-36 24 2 36 20 32 42-4 20-22 32-44 32-22 0-34-16-34-38z" fill="url(#rm-a)" />
          <path d="M102 32c0-14 14-20 22-12 4 10-2 20-12 22z" fill="url(#rm-b)" />
        </Ink>
        <ellipse cx="86" cy="58" rx="14" ry="13" fill="#fff8d0" stroke={LINE} strokeWidth="3" />
        <circle cx="81" cy="59" r="6" fill="#d8361c" />
        <circle cx="80" cy="58" r="2.500" fill={LINE} />
        <ellipse cx="62" cy="54" rx="6" ry="8" fill="#fff8d0" stroke={LINE} strokeWidth="3" />
        <circle cx="60" cy="55" r="3" fill="#d8361c" />
        <circle cx="108" cy="50" r="5" fill="#ffe86a" stroke={LINE} strokeWidth="2.500" />
        <path d="M56 78c14 6 34 6 50-4-2 20-18 28-32 26-10-2-16-10-18-22z" fill="#2a1a10" stroke={LINE} strokeWidth="3" strokeLinejoin="round" />
        <path d="m62 81 4 9 6-7M80 83l5 9 6-11M72 99l4-7 5 7" fill="#fff6d0" />
        <path className="art-bubble" d="M66 98c-2 12 2 18-2 28M78 100c2 8 0 14 2 20" fill="none" stroke="#c8ff3a" strokeWidth="6" strokeLinecap="round" />
        {/* 膨れ上がった手前の腕 */}
        <Swing at="112px 112px" turn={22} push={-18}>
          <Limb d="M114 112C92 122 74 136 58 150" w={24} c="#8cb846" hi="#f0ffb0" />
          <Ink>
            <path d="M18 146c4-22 28-32 48-22 18 8 22 30 10 46-12 18-38 20-52 6-6-8-8-18-6-30z" fill="url(#rm-a)" />
            <path d="M24 170c-8 6-12 14-10 24 8-4 14-10 18-18zM42 180c-4 8-4 16 2 24 6-8 8-14 8-22zM62 176c0 8 4 14 12 20 2-10 0-18-4-24z" fill="#f0e8b8" />
          </Ink>
          <path d="M28 144c6-10 18-14 28-12" fill="none" stroke="#f6ffc0" strokeWidth="5" strokeLinecap="round" opacity=".8" />
          <g className="art-glow" fill="#f0ff9a" stroke="#4c6c2a" strokeWidth="3">
            <circle cx="60" cy="146" r="7" />
            <circle cx="44" cy="162" r="5" />
          </g>
        </Swing>
        <g className="art-bubble" fill="#c8ff3a" opacity=".7">
          <circle cx="196" cy="60" r="6" />
          <circle cx="208" cy="42" r="4" />
          <circle cx="46" cy="30" r="5" />
        </g>
      </>
    ),
  },

  'flame-trooper': {
    motion: 'breathe',
    art: (
      <>
        <Tone id="ft-coat" c={['#b06c3c', '#6c3a20', '#331a12']} tilt />
        <Tone id="ft-tank" c={['#ff8a4a', '#c43a1e', '#64140e']} tilt />
        <Tone id="ft-mask" c={['#8a8c80', '#4a4e48', '#22262a']} tilt />
        <Tone id="ft-fire" c={['#ff5a1c', '#ffb02a', '#fff2a8']} />
        <Glow id="ft-g" color="#ff7a1c" x={26} y={112} r={62} />
        {/* 背負った燃料タンク */}
        <Ink w={4}>
          <path d="M150 62c0-12 28-12 28 0v88c0 10-28 10-28 0z" fill="url(#ft-tank)" />
          <path d="M178 68c0-12 26-12 26 0v80c0 10-26 10-26 0z" fill="url(#ft-tank)" />
          <path d="M158 40h12v14h-12zM185 46h12v14h-12z" fill="#8a8c80" />
        </Ink>
        <path d="M150 88h54M150 126h54" stroke="#241412" strokeWidth="7" />
        <path d="M157 66v16M185 72v12" stroke="#ffd8b0" strokeWidth="5" strokeLinecap="round" opacity=".8" />
        <path d="M191 100c8 8 6 18-2 18-10 0-8-10-4-12 0 4 4 2 6-6z" fill="#ffd34a" />
        <path d="M164 44c0-22 30-16 26 4" fill="none" stroke={LINE} strokeWidth="8" />
        <path d="M164 44c0-22 30-16 26 4" fill="none" stroke="#8a8c80" strokeWidth="4" />
        {/* 脚 */}
        <Limb d="M136 160l12 40" w={21} c="#3a2c2c" />
        <Limb d="M110 160l-8 40" w={22} c="#574040" />
        <Ink>
          <path d="M114 192H92c-12 2-18 10-20 20h42zM164 194h-24c-8 4-12 10-14 18h42z" fill="#241a1a" />
          {/* 耐火コート */}
          <path d="M94 92c16-12 46-12 60 2l12 84-18 6-14-18-14 20-34-6z" fill="url(#ft-coat)" />
        </Ink>
        <path d="M122 96l-4 70M98 104c-4 22-6 40-8 62" fill="none" stroke="#e8a468" strokeWidth="4" strokeLinecap="round" opacity=".6" />
        <path d="M90 142c24 8 48 8 72 0" fill="none" stroke={LINE} strokeWidth="13" />
        <path d="M90 142c24 8 48 8 72 0" fill="none" stroke="#4c3a2c" strokeWidth="8" />
        <path d="M112 138h18v16h-18z" fill="#d8a04a" stroke={LINE} strokeWidth="3" />
        {/* ガスマスクと鉄帽 */}
        <Ink>
          <path d="M78 56c-2-24 18-38 42-36 22 2 34 18 32 42-2 22-16 36-38 36-22 0-34-16-36-42z" fill="url(#ft-mask)" />
          <path d="M72 46c2-26 24-40 50-38 24 2 40 20 38 46-28-10-58-14-88-8z" fill="#7a5636" />
          <path d="M62 78c2-10 14-14 24-10 8 6 8 20 0 26-10 6-22 2-24-6z" fill="#2c3032" />
        </Ink>
        <path d="M84 34c8-12 20-18 34-18" fill="none" stroke="#e8c898" strokeWidth="5" strokeLinecap="round" opacity=".7" />
        <circle cx="102" cy="60" r="13" fill="#ff9a2a" stroke={LINE} strokeWidth="5" />
        <ellipse cx="78" cy="58" rx="7" ry="11" fill="#ff9a2a" stroke={LINE} strokeWidth="4" />
        <path d="M96 56c2-4 6-6 10-6M76 53l2-4" stroke="#fff4c8" strokeWidth="4" strokeLinecap="round" />
        <path d="M66 78h12M66 85h12" stroke="#8a8c80" strokeWidth="3" strokeLinecap="round" />
        <path d="M86 88c14 16 44 14 62 0" fill="none" stroke={LINE} strokeWidth="11" strokeLinecap="round" />
        <path d="M86 88c14 16 44 14 62 0" fill="none" stroke="#5c605a" strokeWidth="6" strokeDasharray="4 3" />
        {/* 左へ炎を噴く放射器 */}
        <Swing at="116px 126px" push={-20}>
          <path d="M158 132c-10 30-50 26-62 2" fill="none" stroke={LINE} strokeWidth="11" />
          <path d="M158 132c-10 30-50 26-62 2" fill="none" stroke="#7a3a24" strokeWidth="6" />
          <Ink>
            <path d="M58 112h70v16H58zM74 128h12l4 20H78z" fill="#5c605a" />
            <path d="M40 108h20v24H40z" fill="#8a8c80" />
          </Ink>
          <path d="M62 116h60" stroke="#c8ccc0" strokeWidth="3" strokeLinecap="round" />
          <path className="art-glow" d="M42 120C30 106 20 110 14 96c-2 12-16 12-18 24 2 12 14 12 16 26 8-14 18-10 30-26z" fill="url(#ft-fire)" stroke="#c43a1e" strokeWidth="3" strokeLinejoin="round" />
          <path d="M40 120c-8-6-16-4-22-10 0 8-6 8-6 12 4 4 6 4 8 10 6-6 12-6 20-12z" fill="#fff6c0" />
          <Limb d="M140 108c4 18-8 26-22 26" w={17} c="#8a5030" hi="#ffcc98" />
          <Limb d="M104 108c-10 8-14 20-18 28" w={17} c="#a8683c" hi="#ffcc98" />
          <circle cx="84" cy="138" r="9" fill="#2c2422" stroke={LINE} strokeWidth="3" />
          <circle cx="118" cy="134" r="9" fill="#2c2422" stroke={LINE} strokeWidth="3" />
        </Swing>
      </>
    ),
  },

  'iron-scorpion': {
    motion: 'breathe',
    art: (
      <>
        <Tone id="is-a" c={['#f0b468', '#b06428', '#54280f']} tilt />
        <Tone id="is-b" c={['#c8c0b0', '#847a70', '#3a3432']} tilt />
        {/* 頭の上へ反り返った尾と、ドリルの針 */}
        <Swing at="196px 150px" turn={-22} push={-16}>
          <Limb d="M190 156c38-10 46-58 24-92-16-24-50-30-76-16" w={24} c="#9c5626" hi="#ffd8a0" />
          <path d="M214 140l-14-12M228 112l-22-2M224 82l-20 10M202 54l-8 20M172 40l2 20" stroke={LINE} strokeWidth="5" strokeLinecap="round" />
          <Ink>
            <path d="M146 34c-16-4-32 4-36 20 6 14 24 18 38 8z" fill="url(#is-b)" />
            <path d="M118 38 82 74l44-6z" fill="#efe6d4" />
          </Ink>
          <path d="M112 48l10 18M102 56l8 14M94 64l5 9" stroke="#4a423e" strokeWidth="4" strokeLinecap="round" />
          <circle cx="136" cy="48" r="6" fill="#ffb03a" stroke={LINE} strokeWidth="2.500" />
        </Swing>
        {/* 奥の脚 */}
        <g fill="none" stroke={LINE} strokeWidth="12" strokeLinecap="round" strokeLinejoin="round">
          <path d="M118 158 104 130 92 178M150 154l0-28 8 50M178 158l16-22 14 46" />
        </g>
        <path d="M118 158 104 130 92 178M150 154l0-28 8 50M178 158l16-22 14 46" fill="none" stroke="#6a3818" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        {/* 鉄板を重ねた胴 */}
        <Ink w={4}>
          <path d="M78 164c0-24 24-38 62-38 40 0 70 14 70 36 0 20-28 32-68 32-38 0-64-10-64-30z" fill="url(#is-a)" />
          <path d="M116 130c-12 18-12 44 0 60M148 126c-10 20-10 46 0 68M180 132c-8 18-8 40 0 56" fill="none" />
        </Ink>
        <path d="M96 144c14-8 30-10 46-10M160 136c14 2 24 6 34 12" fill="none" stroke="#fff0c8" strokeWidth="5" strokeLinecap="round" opacity=".75" />
        <path d="M132 146h.01M132 172h.01M164 146h.01M164 174h.01M192 156h.01" stroke="#3a1c0c" strokeWidth="8" strokeLinecap="round" />
        {/* 左を向いた頭 */}
        <Ink w={4}>
          <path d="M46 162c2-20 22-30 42-26 14 4 20 18 16 34-6 16-24 22-40 18-12-4-20-14-18-26z" fill="url(#is-b)" />
        </Ink>
        <ellipse cx="66" cy="154" rx="8" ry="6" fill="#ff4a24" stroke={LINE} strokeWidth="2.500" />
        <ellipse cx="86" cy="150" rx="6" ry="5" fill="#ff4a24" stroke={LINE} strokeWidth="2.500" />
        <path d="M63 152h.01M84 148h.01" stroke="#fff0c0" strokeWidth="4" strokeLinecap="round" />
        <path d="M50 172l-12 8 14 4M62 180l-6 12 14-6" fill="#efe6d4" stroke={LINE} strokeWidth="3" strokeLinejoin="round" />
        {/* 手前の脚 */}
        <Limb d="M108 180 94 160 78 208" w={9} c="#b06428" hi="#ffd8a0" />
        <Limb d="M142 186l-6-20-6 44" w={9} c="#b06428" hi="#ffd8a0" />
        <Limb d="M176 182l14-16 10 44" w={9} c="#b06428" hi="#ffd8a0" />
        {/* 左へ構えた大きなはさみ */}
        <Swing at="92px 176px" push={-26} turn={10}>
          <Limb d="M92 178C68 190 56 172 48 140" w={15} c="#9c5626" hi="#ffd8a0" />
          <Ink w={4}>
            <path d="M58 142c10-20 2-46-22-60 4 14 2 22-4 28-8-10-20-14-34-12 2 26 14 46 36 52 10 2 20 0 24-8z" fill="url(#is-a)" />
          </Ink>
          <path d="M32 112c4 8 4 14 0 20" fill="none" stroke={LINE} strokeWidth="6" strokeLinecap="round" />
          <path d="M46 96c6 12 8 24 4 36" fill="none" stroke="#fff0c8" strokeWidth="5" strokeLinecap="round" opacity=".7" />
        </Swing>
        <g fill="#d89a5c" opacity=".8">
          <ellipse cx="70" cy="212" rx="34" ry="6" />
          <ellipse cx="190" cy="212" rx="40" ry="6" />
        </g>
      </>
    ),
  },

  'war-machine': {
    motion: 'breathe',
    size: 'elite',
    art: (
      <>
        <Tone id="wm-a" c={['#d0a070', '#8a5a36', '#40261a']} tilt />
        <Tone id="wm-b" c={['#b0aca4', '#6c6864', '#2c2a2e']} tilt />
        <Glow id="wm-g" color="#ff6a2a" x={-4} y={64} r={42} opacity={0.6} />
        {/* 黒煙を吐く排気管 */}
        <path className="art-bubble" d="M204 44c-14-14 4-24-4-36 16-10 34 4 28 18 10 8 2 20-8 20z" fill="#3a3032" opacity=".7" />
        <Ink>
          <path d="M202 48h12v44h-12zM218 56h12v40h-12z" fill="url(#wm-b)" />
        </Ink>
        {/* 主砲と砲塔 */}
        <Swing at="130px 66px" push={18}>
          <Ink w={4}>
            <path d="M20 54h76v22H20z" fill="url(#wm-b)" />
            <path d="M2 48h24v34H2z" fill="url(#wm-b)" />
            <path d="M84 48l18-20h62l24 22 4 34H88z" fill="url(#wm-a)" />
          </Ink>
          <path d="M8 56v18" stroke="#120c0c" strokeWidth="7" strokeLinecap="round" />
          <path d="M34 60h48" stroke="#f0ece4" strokeWidth="4" strokeLinecap="round" opacity=".8" />
          <path d="M106 34h54" stroke="#ffe0b4" strokeWidth="5" strokeLinecap="round" opacity=".8" />
          <path d="M124 22h26v10h-26z" fill="#6c6864" stroke={LINE} strokeWidth="3" />
          <path d="M98 58h22" stroke="#120c0c" strokeWidth="9" strokeLinecap="round" />
          <path d="M100 58h8" stroke="#ff5a2a" strokeWidth="5" strokeLinecap="round" />
          <path d="M142 42l17 32h-34z" fill="#ffc03a" stroke={LINE} strokeWidth="3" strokeLinejoin="round" />
          <path d="M142 53v10M142 69h.01" stroke={LINE} strokeWidth="4" strokeLinecap="round" />
        </Swing>
        {/* 鉄板を張り重ねた車体 */}
        <Ink w={4}>
          <path d="M26 122 58 84h148l22 20v70H34l-18-22z" fill="url(#wm-a)" />
          <path d="M58 88h52l-4 32H34z" fill="url(#wm-b)" />
          <path d="M118 96h46v50h-46z" fill="#7a3a22" />
          <path d="M170 92h48l4 44h-52z" fill="url(#wm-b)" />
        </Ink>
        <path d="M60 104l38-2" stroke="#120c0c" strokeWidth="10" strokeLinecap="round" />
        <path d="M64 104l12-1" stroke="#ff5a2a" strokeWidth="5" strokeLinecap="round" />
        <path d="M126 106h30M126 118h30M126 130h30" stroke="#2c140c" strokeWidth="5" strokeLinecap="round" />
        <path d="M178 100h.01M210 100h.01M178 128h.01M212 128h.01M44 134h.01M44 156h.01M104 134h.01" stroke="#1c1416" strokeWidth="7" strokeLinecap="round" />
        <path d="M184 108l24 16M206 108l-22 16" stroke="#e8c070" strokeWidth="4" strokeLinecap="round" />
        {/* 側面の機銃 */}
        <Ink>
          <path d="M52 128h38v12H52zM40 131h14v6H40z" fill="#4a4648" />
        </Ink>
        {/* 正面のトゲ付き衝角 */}
        <Ink w={4}>
          <path d="M30 140 8 146l-8 50 34-10z" fill="url(#wm-b)" />
          <path d="M8 150-18 146 4 162zM2 172l-22 6 20 8z" fill="#efe6d4" />
        </Ink>
        <path d="M34 160h190" stroke={LINE} strokeWidth="4" />
        <Wheel x={66} y={186} r={26} />
        <Wheel x={132} y={186} r={26} />
        <Wheel x={198} y={186} r={26} />
        <path d="M34 162c10-10 50-14 66 4M100 164c14-12 50-12 64 0M166 166c14-14 46-14 62-2" fill="none" stroke={LINE} strokeWidth="11" strokeLinecap="round" />
        <path d="M34 162c10-10 50-14 66 4M100 164c14-12 50-12 64 0M166 166c14-14 46-14 62-2" fill="none" stroke="#8a5a36" strokeWidth="6" strokeLinecap="round" />
      </>
    ),
  },

  'junk-baron': {
    motion: 'breathe',
    size: 'boss',
    art: (
      <>
        <Tone id="jb-skin" c={['#e8b088', '#b06e4a', '#663422']} tilt />
        <Tone id="jb-iron" c={['#c0b8ac', '#74706c', '#302e32']} tilt />
        <Tone id="jb-rust" c={['#e08a48', '#a04a22', '#4c1f10']} tilt />
        {/* 背中に積み上げた廃材 */}
        <Ink w={4}>
          <path d="M176 60 206 4l28 14-18 52zM214 74l62-34 12 28-54 30zM226 106l66 4-6 32-62-8z" fill="url(#jb-rust)" />
          <path d="M150 48l4-46 22-2 4 50z" fill="url(#jb-iron)" />
          <circle cx="252" cy="92" r="22" fill="#2c2628" />
        </Ink>
        <circle cx="252" cy="92" r="11" fill="#8a4a28" stroke={LINE} strokeWidth="3" />
        <path d="M206 18l14 7M200 32l14 7M240 64l8 16" stroke="#ffd0a0" strokeWidth="4" strokeLinecap="round" />
        {/* 磁石のかぎ爪を付けた奥の腕 */}
        <Swing at="222px 116px" turn={-24}>
          <Limb d="M222 112c44 0 58 28 50 58" w={30} c="#74706c" hi="#e8e2d8" />
          <path d="M238 104l-4 26M262 126l-22 14" stroke={LINE} strokeWidth="5" />
          <Ink w={4}>
            <path d="M246 172c0-14 50-14 50 0v28h-16v-24h-18v24h-16z" fill="#c8361c" />
            <path d="M246 192h16v12h-16zM280 192h16v12h-16z" fill="#efe6d4" />
          </Ink>
        </Swing>
        {/* 短い脚 */}
        <Limb d="M206 194l8 32" w={36} c="#3a3440" />
        <Limb d="M146 196l-8 30" w={38} c="#524858" />
        <Ink w={4}>
          <path d="M158 220h-36c-14 2-22 10-24 21h62zM236 220h-36c-10 4-16 12-18 21h62z" fill="#2a2022" />
          {/* 樽のような胴 */}
          <path d="M108 118c10-40 46-58 80-54 38 4 60 34 58 74-2 38-30 66-72 66-46 0-76-36-66-86z" fill="url(#jb-skin)" />
          <path d="M130 74c-20 16-28 38-26 66l30 60 20 4-6-134zM226 82c16 16 22 36 18 62l-26 48-22 10 4-134z" fill="#3c2a2c" />
          <path d="M106 158c36 22 96 24 138-2l-4 26c-36 20-88 20-126 0z" fill="#6a3a20" />
        </Ink>
        <path d="M150 104c12 10 30 10 44 0M170 130c4 4 8 4 12 0" fill="none" stroke="#8a4a30" strokeWidth="5" strokeLinecap="round" />
        <circle cx="172" cy="184" r="19" fill="url(#jb-rust)" stroke={LINE} strokeWidth="4" />
        <path d="M172 172v24M160 184h24M164 176l16 16M180 176l-16 16" stroke="#ffd8a0" strokeWidth="3.500" strokeLinecap="round" />
        <path d="M138 78c12-8 30-12 48-10" fill="none" stroke="#ffe0c0" strokeWidth="6" strokeLinecap="round" opacity=".7" />
        {/* 溶接面をかぶった頭と、歯車の冠 */}
        <Ink w={4}>
          <path d="M100 26l8-26 14 14 12-22 14 22 16-16 6 30z" fill="url(#jb-rust)" />
          <path d="M92 52c-2-26 18-40 44-38 26 2 42 18 40 44-2 26-22 42-46 40-22-2-36-20-38-46z" fill="url(#jb-skin)" />
          <path d="M82 38c18-12 44-14 62-6l-2 42c-16 12-42 12-54-2z" fill="url(#jb-iron)" />
          <path d="M88 76c14 12 34 14 52 6l-10 34-14-8-12 12-8-18-12 4z" fill="#5a2a18" />
        </Ink>
        <path d="M90 46l42-3v13l-40 3z" fill="#1a1012" stroke={LINE} strokeWidth="3" />
        <path d="M96 52h10M116 50h12" stroke="#ffb03a" strokeWidth="6" strokeLinecap="round" />
        <path d="M94 68h34" stroke="#241c1e" strokeWidth="5" strokeDasharray="5 5" />
        <path d="M88 40c14-7 32-9 48-5" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".7" />
        <circle cx="154" cy="58" r="7" fill="#c98058" stroke={LINE} strokeWidth="3" />
        {/* 左へ振るう鎖つきの鉄球 */}
        <Swing at="126px 116px" turn={30} push={-26}>
          <Limb d="M128 116C104 130 92 144 84 162" w={32} c="#c88460" hi="#ffe0c0" />
          <path d="M78 164C58 180 50 176 40 186" fill="none" stroke={LINE} strokeWidth="13" strokeLinecap="round" />
          <path d="M78 164C58 180 50 176 40 186" fill="none" stroke="#a8a098" strokeWidth="7" strokeDasharray="8 5" />
          <circle cx="82" cy="164" r="17" fill="#d8946c" stroke={LINE} strokeWidth="4" />
          <path d="M72 158v12M80 156v14M88 158v12" stroke="#7a4028" strokeWidth="3" strokeLinecap="round" />
          <Ink w={4}>
            <path d="M28 170l-6-20 20 14zM8 184l-20-6 14 20zM10 214l-16 14 24-2zM42 222l8 18 8-20zM56 194l22-2-16 16z" fill="#efe6d4" />
            <circle cx="32" cy="200" r="30" fill="url(#jb-iron)" />
          </Ink>
          <path d="M14 190c4-8 10-12 18-14" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity=".8" />
          <path d="M34 194h.01M22 208h.01M46 212h.01" stroke="#241c1e" strokeWidth="7" strokeLinecap="round" />
        </Swing>
      </>
    ),
  },

  'rad-behemoth': {
    motion: 'breathe',
    size: 'boss',
    art: (
      <>
        <Tone id="rb-a" c={['#c89a80', '#7c4a44', '#381c24']} tilt />
        <Tone id="rb-b" c={['#a8786a', '#5e3438', '#28141c']} tilt />
        <Tone id="rb-core" c={['#faffb0', '#c4f03a', '#6a9a1a']} />
        <Glow id="rb-g" color="#c4ff3a" x={196} y={96} r={130} opacity={0.45} />
        {/* とげのある尾 */}
        <g className="art-tail" style={{ transformOrigin: '260px 160px' }}>
          <Limb d="M252 158c34-6 44-36 34-70" w={20} c="#5e3438" hi="#d8a898" />
          <Ink>
            <path d="M276 92 268 58l20 12 14-18 4 38z" fill="#e8dcb8" />
          </Ink>
        </g>
        {/* 奥の脚 */}
        <Limb d="M236 168c18 16 4 34 10 54" w={34} c="#4c2a30" />
        <Limb d="M142 172c-10 18 0 32-4 50" w={32} c="#4c2a30" />
        {/* 巨大な胴と、むき出しの炉心 */}
        <Ink w={4}>
          <path d="M112 128c8-46 56-74 104-64 42 8 64 40 58 80-6 36-36 56-82 56-52 0-88-28-80-72z" fill="url(#rb-a)" />
          <path d="M150 76 146 40l22 26 8-40 22 38 18-32 10 38 26-18-4 34z" fill="#e8dcb8" />
          <path d="M164 104c12-20 52-22 66-2 10 20-2 46-30 50-28 2-46-22-36-48z" fill="#2a1418" />
        </Ink>
        <path className="art-glow" d="M174 108c10-14 38-14 48 0 6 16-4 34-22 36-20 2-32-16-26-36z" fill="url(#rb-core)" />
        <path d="M182 100l30 50M218 102l-34 44M170 124h56" stroke="#2a1418" strokeWidth="6" />
        <path d="M128 112c6-20 18-30 34-36M244 88c12 10 18 24 16 40" fill="none" stroke="#f8d8c0" strokeWidth="6" strokeLinecap="round" opacity=".6" />
        <g className="art-glow" fill="#dcff6a" stroke="#4c2a30" strokeWidth="3">
          <circle cx="250" cy="146" r="8" />
          <circle cx="238" cy="172" r="6" />
          <circle cx="146" cy="168" r="7" />
          <circle cx="164" cy="184" r="5" />
        </g>
        {/* 手前の脚 */}
        <Limb d="M214 180c22 10 4 26 8 40" w={38} c="#7c4a44" hi="#e8b8a0" />
        <Limb d="M124 164c-22 18-4 36-14 56" w={38} c="#8c5850" hi="#e8b8a0" />
        <Ink w={4}>
          <path d="M246 216h-44c-12 4-16 14-16 24h62zM132 216H88c-12 4-18 14-18 24h64z" fill="url(#rb-b)" />
          <path d="M74 234l-12 8h16zM92 234l-6 9h14zM112 234l-4 9h14zM190 234l-10 8h16zM208 234l-4 9h14z" fill="#e8dcb8" />
        </Ink>
        {/* 上の頭。左上へ吠える */}
        <Limb d="M146 96C128 82 124 66 112 54" w={42} c="#7c4a44" hi="#e8b8a0" />
        <Ink w={4}>
          <path d="M126 24c8-14 6-28-4-38 22 2 34 20 28 44z" fill="#e8dcb8" />
          <path d="M64 30c12-18 40-24 62-14 20 10 26 34 14 52-10 14-30 18-46 12L70 62l-28 2c2-16 10-28 22-34z" fill="url(#rb-a)" />
          <path d="M44 64c14-2 30 0 46 4l14 12c-6 14-24 20-40 14-6-6 0-10-4-16-8 0-14-6-16-14z" fill="url(#rb-b)" />
        </Ink>
        <path d="m48 65 4 12 7-11 5 12 8-10 5 12 8-9M66 92l4-9 6 9 5-8" fill="#fff6d8" stroke={LINE} strokeWidth="2" strokeLinejoin="round" />
        <path d="M84 42l22-6-6 14z" fill="#e8ff5a" stroke={LINE} strokeWidth="3" strokeLinejoin="round" />
        <circle cx="97" cy="42" r="3" fill={LINE} />
        <path d="M78 36l28-8" stroke="#381c24" strokeWidth="7" strokeLinecap="round" />
        <path d="M54 50h.01" stroke={LINE} strokeWidth="6" strokeLinecap="round" />
        {/* 下の頭。左へ噛みつく */}
        <Swing at="140px 132px" turn={-8} push={-30}>
          <Limb d="M142 134C118 140 100 138 86 132" w={40} c="#8c5850" hi="#e8b8a0" />
          <Ink w={4}>
            <path d="M104 100c4-14 0-26-12-34 24-2 38 12 36 34z" fill="#e8dcb8" />
            <path d="M34 124c10-20 38-30 62-22 20 8 28 30 18 48-10 16-30 20-46 12l-22-12-34 4c0-14 10-24 22-30z" fill="url(#rb-a)" />
            <path d="M14 154c16-4 34-4 50 2l16 10c-6 16-26 22-42 16-6-6 0-12-4-16-10 0-18-4-20-12z" fill="url(#rb-b)" />
          </Ink>
          <path d="m18 154 4 12 7-12 5 12 8-11 5 12 9-10M40 182l4-10 6 10 6-9" fill="#fff6d8" stroke={LINE} strokeWidth="2" strokeLinejoin="round" />
          <path d="M56 128l24-6-6 16z" fill="#e8ff5a" stroke={LINE} strokeWidth="3" strokeLinejoin="round" />
          <circle cx="70" cy="129" r="3.500" fill={LINE} />
          <path d="M50 122l30-9" stroke="#381c24" strokeWidth="8" strokeLinecap="round" />
          <path d="M24 140h.01" stroke={LINE} strokeWidth="6" strokeLinecap="round" />
          <path className="art-bubble" d="M26 174c-2 14 2 22-2 34M44 182c2 10-2 16 0 26" fill="none" stroke="#c4f03a" strokeWidth="7" strokeLinecap="round" />
        </Swing>
      </>
    ),
  },

  juggernaut: {
    motion: 'breathe',
    size: 'boss',
    art: (
      <>
        <Tone id="jg-a" c={['#8c8684', '#4a4448', '#1e1a22']} tilt />
        <Tone id="jg-b" c={['#f08a40', '#a83e1a', '#4a140c']} tilt />
        <Tone id="jg-gold" c={['#ffe9a0', '#d89a30', '#744410']} tilt />
        <Tone id="jg-cape" c={['#a82a20', '#5c1218', '#280810']} />
        <Glow id="jg-g" color="#ff5a1c" x={170} y={104} r={150} opacity={0.5} />
        {/* 裂けた外套 */}
        <path className="art-cloth" style={{ transformOrigin: '200px 50px' }} d="M150 50c50-18 100-8 124 28 14 40 22 86 34 146l-24-12-10 24-22-20-14 22-20-24-16 16z" fill="url(#jg-cape)" stroke={LINE} strokeWidth="4" strokeLinejoin="round" />
        <path d="M250 84c12 36 18 72 24 118M224 90c10 36 14 76 16 112" fill="none" stroke="#e0584a" strokeWidth="4" strokeLinecap="round" opacity=".5" />
        {/* 火を噴く排気筒 */}
        <Ink w={4}>
          <path d="M210 64 220-4h22l-2 72zM244 72l18-54 18 6-14 58z" fill="url(#jg-a)" />
        </Ink>
        <path className="art-glow" d="M218-4c-8-14 6-18 4-32 14 6 14 16 20 18 2 4 4 10 0 14zM262 16c-4-12 8-14 8-26 12 8 12 18 12 32z" fill="#ff8a2a" />
        <path className="art-glow" d="M226-4c-2-8 4-10 4-18 6 6 8 12 6 18zM268 18c0-6 4-8 4-14 4 6 4 10 4 16z" fill="#fff0a0" />
        {/* 奥の腕。鉄骨の拳 */}
        <Limb d="M238 96c40 6 48 36 40 66" w={38} c="#3a343a" hi="#a8a0a0" />
        <Ink w={4}>
          <path d="M252 156l46-2 14 24-8 32-44 6-18-26z" fill="url(#jg-a)" />
          <path d="M262 212l6 14 8-16M284 208l8 12 6-16" fill="#efe6d4" />
        </Ink>
        <path d="M260 172v24M276 170v26M292 168v24" stroke="#16121a" strokeWidth="5" />
        {/* 脚 */}
        <Ink w={4}>
          <path d="M194 178h46l8 34 14 28h-68l-8-30zM112 178h54l2 34 6 28H92l10-30z" fill="url(#jg-a)" />
          <path d="M104 204h64v14h-68zM192 204h54l4 14h-56z" fill="url(#jg-b)" />
          <path d="M112 206l-14-20 26 12zM220 204l18-18 2 20z" fill="#efe6d4" />
        </Ink>
        {/* 溶鉱炉を抱いた鎧の胴 */}
        <Ink w={4}>
          <path d="M112 70c30-24 96-26 128 2 14 34 8 80-14 114-32 12-66 12-98 0-24-34-32-80-16-116z" fill="url(#jg-a)" />
          <path d="M140 92c18-12 54-12 72 0l-4 50c-18 14-46 14-64 0z" fill="#1a0e0e" />
          <path d="M118 158c34 14 80 14 116 0l-4 26c-36 12-72 12-108 0z" fill="url(#jg-b)" />
        </Ink>
        <path className="art-glow" d="M148 98c16-8 42-8 56 0l-4 40c-14 10-34 10-48 0z" fill="#ff6a1c" />
        <path className="art-glow" d="M158 138c-6-16 6-18 6-34 10 8 8 14 14 20 2-6 4-8 4-14 10 10 12 20 6 30-10 4-20 4-30-2z" fill="#ffe27a" />
        <path d="M160 88v60M176 86v64M192 88v60M142 118h68" stroke="#1a0e0e" strokeWidth="6" />
        <path d="M122 80c14-10 30-14 48-15M126 170h.01M150 176h.01M204 176h.01M226 170h.01" fill="none" stroke="#f0e4d8" strokeWidth="6" strokeLinecap="round" opacity=".75" />
        <path d="M164 160h26l6 22-19 10-19-10z" fill="url(#jg-gold)" stroke={LINE} strokeWidth="4" strokeLinejoin="round" />
        <circle cx="177" cy="174" r="6" fill="#2a0e08" />
        {/* トゲの並ぶ奥の肩 */}
        <Ink w={4}>
          <path d="M206 60c16-18 48-14 56 10 2 18-6 32-22 36-20-4-34-20-34-46z" fill="url(#jg-b)" />
          <path d="M222 50l6-30 14 28zM248 56l24-20-6 32zM258 80l30-4-26 22z" fill="#efe6d4" />
        </Ink>
        {/* 鉄骨の冠を戴く、左を向いた兜 */}
        <Ink w={4}>
          <path d="M100 6 88-30l22 14 8-32 18 26 20-28 4 34 24-12-14 38z" fill="url(#jg-gold)" />
          <path d="M94 34c-2-26 20-40 48-38 28 2 44 20 40 46-4 24-22 36-48 36-24 0-38-16-40-44z" fill="url(#jg-a)" />
          <path d="M84 30c20-10 44-12 62-4l4 14-16 6-10 34c-16 2-28-4-36-14l6-20z" fill="url(#jg-b)" />
        </Ink>
        <path d="M94 38l22-3-6 11-16 2zM126 35l18 2-8 9-14-2z" fill="#fff29a" stroke={LINE} strokeWidth="3" strokeLinejoin="round" />
        <path d="M94 62l5 12M104 62l3 14M114 60v14" stroke="#240c08" strokeWidth="5" strokeLinecap="round" />
        <path d="M104 2c14-8 32-10 50-6M150 14c12 4 18 12 20 22" fill="none" stroke="#f4ecec" strokeWidth="4" strokeLinecap="round" opacity=".7" />
        <circle cx="136" cy="-6" r="6" fill="#ff4a1c" stroke={LINE} strokeWidth="3" />
        {/* 左へ突き出す、油圧で打ち出す巨大な鉄拳 */}
        <Swing at="122px 98px" turn={-10} push={-40}>
          <Limb d="M124 98C98 106 88 122 78 142" w={44} c="#4a4448" hi="#d8d0d0" />
          <path d="M112 86 82 128M130 118l-30 32" stroke={LINE} strokeWidth="11" strokeLinecap="round" />
          <path d="M112 86 82 128M130 118l-30 32" stroke="#d89a30" strokeWidth="5" strokeLinecap="round" />
          <Ink w={4}>
            <path d="M22 136l54-20 30 24 2 46-34 30-52-4-20-34z" fill="url(#jg-a)" />
            <path d="M58 122l22-8 28 24 2 44-20 18z" fill="url(#jg-b)" />
            <path d="M8 156l-26-10 14 26zM2 180l-22 6 22 10zM16 202l-14 18 26-8z" fill="#efe6d4" />
          </Ink>
          <path d="M18 154l34-6M14 172l38-2M20 190l34 2M52 142v56" stroke="#16121a" strokeWidth="5" strokeLinecap="round" />
          <path d="M28 142l42-15" stroke="#f4ecec" strokeWidth="5" strokeLinecap="round" opacity=".8" />
          <path d="M82 146h.01M96 158h.01M90 180h.01" stroke="#2a0e08" strokeWidth="8" strokeLinecap="round" />
        </Swing>
        {/* 手前の肩 */}
        <g transform="translate(20 36) scale(.95)">
        <Ink w={4}>
          <path d="M84 84c0-24 26-38 50-28 14 8 18 26 8 44-20 12-46 8-58-16z" fill="url(#jg-b)" />
          <path d="M88 72 62 56l18 34zM104 58 92 30l28 22zM128 54l4-26 14 30z" fill="#efe6d4" />
        </Ink>
        <path d="M96 78c4-10 14-16 26-16" fill="none" stroke="#ffd8a8" strokeWidth="6" strokeLinecap="round" opacity=".85" />
        <path d="M100 96h.01M118 100h.01M134 92h.01" stroke="#2a0e08" strokeWidth="7" strokeLinecap="round" />
        </g>
      </>
    ),
  },
}
