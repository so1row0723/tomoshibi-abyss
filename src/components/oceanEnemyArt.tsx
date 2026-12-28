import { type EnemyLook, Glow, Ink, LINE, Limb, Skull, Tone, Swing } from './artParts'

/** 海の敵の絵。キーは data/enemies/ocean.ts の id。通常は 240×220、ボスは 320×250 に描く */
export const OCEAN_ENEMY_ART: Record<string, EnemyLook> = {
  'lamp-jelly': {
    motion: 'swim',
    art: (
      <>
        <Tone id="lj-bell" c={['#d9c9ff', '#8f74dc', '#4a3592']} tilt />
        <Glow id="lj-g" color="#ffd98a" x={104} y={78} r={92} opacity={0.5} />
        {/* 進む向きと逆の、右後ろへ流れる触手 */}
        <g className="art-tentacle" style={{ transformOrigin: '120px 100px' }}>
          <Limb d="M168 108C178 138 206 138 200 170c-2 10 6 16 16 14" w={6} c="#7a62c8" />
          <Limb d="M146 112c4 34 32 40 24 68-2 10 4 16 12 14" w={6} c="#8f74dc" />
          <Limb d="M84 110c-6 28 18 40 10 66-2 8 2 14 10 14" w={6} c="#7a62c8" />
        </g>
        <g className="art-tentacle art-late" style={{ transformOrigin: '110px 100px' }}>
          <Limb d="M106 110c-6 26 20 34 12 56-4 14 10 18 8 34" w={11} c="#cdbbfa" />
          <Limb d="M128 112c-2 24 24 36 18 56-4 12 8 16 6 28" w={9} c="#b49df0" />
        </g>
        <Ink>
          <path d="M38 98C30 48 72 14 124 18c52 4 78 40 70 88-8 12-20 12-27 2-7 12-21 12-28 1-8 12-22 11-28-1-9 11-21 9-26-3-10 10-20 8-24-3-9 5-18 3-23-4z" fill="url(#lj-bell)" />
        </Ink>
        <path d="M46 92c14 8 36 10 60 10 30 1 60 2 84-2" fill="none" stroke="#3a2880" strokeWidth="4" opacity=".55" />
        <path d="M140 24c26 14 38 40 34 76M118 21c16 18 22 46 20 80" fill="none" stroke="#3f2c86" strokeWidth="3" opacity=".4" />
        <path d="M50 72c6-22 22-36 46-42" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity=".8" />
        <circle cx="106" cy="58" r="17" fill="#ffe9a8" />
        <circle cx="102" cy="54" r="7" fill="#fff" />
        <path d="M50 70l22 9-17 10zM100 74l-16 8 12 9z" fill="#fff3b8" stroke={LINE} strokeWidth="3" strokeLinejoin="round" />
        <circle cx="58" cy="80" r="3.500" fill={LINE} />
        <circle cx="91" cy="82" r="3" fill={LINE} />
        <g fill="#efe4ff" opacity=".8">
          <circle cx="152" cy="50" r="5" />
          <circle cx="168" cy="72" r="4" />
          <circle cx="140" cy="38" r="3" />
        </g>
      </>
    ),
  },
  'numbing-ray': {
    motion: 'swim',
    art: (
      <>
        <Tone id="nr-a" c={['#8fc4ea', '#3f78b4', '#1d3f70']} tilt />
        <Tone id="nr-b" c={['#24507f', '#122b4c']} />
        <Glow id="nr-g" color="#ffe66d" x={80} y={112} r={86} opacity={0.35} />
        <g className="art-tail" style={{ transformOrigin: '186px 110px' }}>
          <Limb d="M182 110C216 116 236 96 222 74c-8-14 0-26 10-32" w={7} c="#2f5f93" />
          <Ink>
            <path d="m224 52 12-24 1 24z" fill="#ffe66d" />
          </Ink>
        </g>
        {/* 奥のひれ・体・手前のひれ */}
        <g className="art-wing" style={{ transformOrigin: '118px 100px' }}>
          <Ink>
            <path d="M70 100C98 82 106 48 108 14c26 16 52 44 72 88z" fill="url(#nr-b)" />
          </Ink>
          <path d="M112 30c6 22 20 44 40 62" fill="none" stroke="#4f86bd" strokeWidth="3" />
        </g>
        <Ink>
          <path d="M12 116C30 92 70 82 112 84c36 2 64 14 80 28-16 14-24 40-34 84-28-20-44-36-66-44-34 0-64-12-80-36z" fill="url(#nr-a)" />
        </Ink>
        <path d="M28 124c24 18 54 20 72 18 26 10 38 24 52 38 4-22 10-42 20-58-30 14-98 20-144 2z" fill="#17375f" opacity=".55" />
        <path d="M36 104c22-12 48-14 74-12 22 2 42 8 58 16" fill="none" stroke="#d6efff" strokeWidth="4" strokeLinecap="round" opacity=".7" />
        <path d="M36 101l22 5-15 10zM56 93l18 6-12 7z" fill="#ffe66d" stroke={LINE} strokeWidth="3" strokeLinejoin="round" />
        <circle cx="42" cy="108" r="3" fill={LINE} />
        <path d="M22 122q14 10 34 8" fill="none" stroke={LINE} strokeWidth="4" strokeLinecap="round" />
        <path d="M84 118l-4 12M94 118l-4 14M104 118l-4 14" stroke="#12294a" strokeWidth="3" strokeLinecap="round" />
        <g fill="#ffe66d">
          <circle cx="124" cy="108" r="6" />
          <circle cx="146" cy="118" r="5" />
          <circle cx="130" cy="130" r="4" />
          <circle cx="146" cy="144" r="4" />
        </g>
        <g className="art-spark" fill="none" stroke="#fff07a" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
          <path d="m18 70 14 12-12 4 16 14M56 156l12 10-10 5 12 16M150 44l14 4-8 10 16 4" />
        </g>
      </>
    ),
  },
  'lure-moray': {
    motion: 'swim',
    art: (
      <>
        <Tone id="lm-a" c={['#6fd4b0', '#2d8f7c', '#13504c']} tilt />
        <Glow id="lm-g" color="#ff8a6a" x={36} y={34} r={44} opacity={0.75} />
        {/* 背びれと胴 */}
        <Ink>
          <path d="M116 26c34-14 72 8 70 52-2 26-20 34-14 52l-24 2c-4-30 12-34 10-58z" fill="#e08a4a" />
        </Ink>
        <Limb d="M122 66c40-4 40 34 24 58-20 30 0 56 34 48 34-8 46 6 34 28" w={40} c="#2d8f7c" hi="#9fecd0" />
        <path d="M150 74c8 20-6 36-14 52-8 22-2 48 20 58" fill="none" stroke="#0f4744" strokeWidth="9" opacity=".5" strokeLinecap="round" />
        <g fill="#b8f0cf">
          <circle cx="146" cy="84" r="5" />
          <circle cx="138" cy="112" r="6" />
          <circle cx="126" cy="140" r="5" />
          <circle cx="144" cy="166" r="6" />
          <circle cx="176" cy="172" r="5" />
          <circle cx="206" cy="178" r="5" />
        </g>
        {/* 左へ開いた大きな口 */}
        <path d="M22 72 90 62 38 118z" fill="#5a0f1e" />
        <Ink>
          <path d="M26 104c24 24 76 28 106 2 10-10 8-22 0-28L82 84z" fill="#1f7467" />
          <path d="M138 36C104 24 66 40 12 68l8 10 72 6c22 10 44 4 54-12 6-14 4-28-8-36z" fill="url(#lm-a)" />
        </Ink>
        <path d="m22 78 5 16 9-15 7 16 9-15 7 14 9-13 6 11 6-11zM32 104l10-15 7 15 10-15 7 14 9-13 6 9-20 12z" fill="#fffbe6" stroke={LINE} strokeWidth="2" strokeLinejoin="round" />
        <path d="M40 60c26-14 54-22 82-18" fill="none" stroke="#d4ffe8" strokeWidth="4" strokeLinecap="round" opacity=".7" />
        <path d="M80 48l28 8-22 10z" fill="#ffe27a" stroke={LINE} strokeWidth="3" strokeLinejoin="round" />
        <path d="M89 52v11" stroke={LINE} strokeWidth="4" strokeLinecap="round" />
        <path d="M118 84q8 6 6 16M130 80q10 6 8 18" fill="none" stroke="#0f4744" strokeWidth="4" strokeLinecap="round" />
        <g className="art-tentacle" style={{ transformOrigin: '110px 40px' }}>
          <Limb d="M110 40C100 8 58 2 38 26" w={4} c="#2d8f7c" />
          <circle cx="36" cy="34" r="11" fill="#ffb59a" stroke={LINE} strokeWidth="3" />
          <circle cx="32" cy="30" r="4" fill="#fff" />
        </g>
      </>
    ),
  },
  'rust-crab': {
    motion: 'breathe',
    art: (
      <>
        <Tone id="rc-a" c={['#f0a468', '#b9572f', '#5f2718']} tilt />
        <Tone id="rc-b" c={['#ffb87a', '#cf6638', '#7c3119']} tilt />
        <Limb d="M168 160c24-8 40 6 42 46" w={12} c="#7a3520" />
        <Limb d="M152 170c22 0 30 14 28 38" w={12} c="#93412a" />
        <Limb d="M94 172c-22 4-30 18-26 38" w={12} c="#93412a" />
        <Limb d="M120 176c-10 8-14 20-10 34" w={12} c="#7a3520" />
        {/* 奥のハサミ */}
        <Limb d="M106 118C86 106 88 84 96 74" w={14} c="#7a3520" />
        <Ink>
          <path d="M90 84C66 70 66 38 92 16c-2 14 2 22 12 26 2-10 10-14 20-14 2 26-6 48-34 56z" fill="#a24a2a" />
        </Ink>
        {/* 甲羅 */}
        <Ink>
          <path d="M66 150c-6-42 28-76 78-74 50 2 82 34 80 74-14 26-44 36-80 36s-66-8-78-36z" fill="url(#rc-a)" />
          <path d="M92 90 84 68l24 12zM122 78l2-24 18 20zM158 76l14-20 6 26zM190 92l22-12-6 24z" fill="#e39a63" />
        </Ink>
        <path d="M74 156c20 14 44 18 72 18s56-6 74-20" fill="none" stroke="#4a1c10" strokeWidth="6" opacity=".6" />
        <path d="M84 118c14-20 36-28 62-28" fill="none" stroke="#ffe0b8" strokeWidth="6" strokeLinecap="round" opacity=".75" />
        <g fill="#6b2c1a">
          <path d="M150 108l14-6 12 8-4 12-16 2zM186 124l12-2 4 12-12 4zM116 120l10-4 6 8-8 8z" />
        </g>
        <g fill="#e8e0c8" stroke={LINE} strokeWidth="2">
          <circle cx="188" cy="108" r="6" />
          <circle cx="199" cy="114" r="5" />
          <circle cx="140" cy="146" r="6" />
        </g>
        {/* 左へ向けた目と口 */}
        <Limb d="M92 126 76 100" w={6} c="#b9572f" />
        <Limb d="M106 118 98 96" w={6} c="#b9572f" />
        <circle cx="74" cy="97" r="10" fill="#fff0b0" stroke={LINE} strokeWidth="3" />
        <circle cx="98" cy="92" r="9" fill="#fff0b0" stroke={LINE} strokeWidth="3" />
        <circle cx="70" cy="98" r="4" fill={LINE} />
        <circle cx="94" cy="93" r="3.500" fill={LINE} />
        <path d="M62 87l20 3M88 80l17 4" stroke={LINE} strokeWidth="5" strokeLinecap="round" />
        <path d="M72 148q10-8 22 0l-4 12q-8 4-14 0z" fill="#3a120c" stroke={LINE} strokeWidth="3" />
        {/* 手前の大バサミ */}
        <Swing at="84px 158px" turn={-30}>
          <Limb d="M84 158C62 166 48 154 46 140" w={18} c="#b9572f" hi="#ffd0a0" />
          <g className="art-claw" style={{ transformOrigin: '46px 144px' }}>
            <Ink>
              <path d="M60 152c-16 16-44 14-56-6 12 2 22 0 30-6l-6-7 11 0 5-9-10-6 3-8-13 3C14 112 4 98 8 74c20-8 44-4 56 14 14 20 12 48-4 64z" fill="url(#rc-b)" />
            </Ink>
            <path d="M18 82c16-4 32 2 42 16" fill="none" stroke="#ffe6c4" strokeWidth="4" strokeLinecap="round" />
            <path d="M18 154c14 6 28 2 38-8" fill="none" stroke="#5f2718" strokeWidth="5" opacity=".6" strokeLinecap="round" />
          </g>
        </Swing>
      </>
    ),
  },
  'white-shark': {
    motion: 'swim',
    art: (
      <>
        <Tone id="ws-a" c={['#9fbccb', '#54788c', '#2c475a']} />
        <Tone id="ws-b" c={['#f6fbf9', '#a9bcc2']} />
        <g className="art-tail" style={{ transformOrigin: '188px 104px' }}>
          <Ink>
            <path d="M178 92C200 88 214 62 236 34c-4 28-6 48 0 70-2 20 0 36-2 58-14-18-30-38-56-44z" fill="url(#ws-a)" />
          </Ink>
        </g>
        <Ink>
          <path d="M104 62C122 44 130 24 132 6c22 16 32 42 40 66z" fill="#466a7e" />
          <path d="M4 92C40 48 96 40 148 62c22 8 40 20 52 34-8 32-46 60-96 60-8-16-22-26-40-32z" fill="url(#ws-a)" />
        </Ink>
        {/* 口の中と、開いた下あご */}
        <path d="M14 98 92 104l16 48C70 158 44 142 30 126z" fill="#6d1424" />
        <Ink>
          <path d="M32 128c18 24 48 36 84 28 40-4 68-26 82-56-26 16-56 22-94 20-4 14-10 24-20 28-16 2-34-4-52-20z" fill="url(#ws-b)" />
        </Ink>
        <path d="m16 98 7 17 8-16 8 18 9-17 8 18 9-16 8 17 9-14 5 10 5-10z" fill="#fff" stroke={LINE} strokeWidth="2" strokeLinejoin="round" />
        <path d="m34 130 7-14 9 20 8-15 9 20 8-15 9 16 8-12 4 6-12 14z" fill="#fff" stroke={LINE} strokeWidth="2" strokeLinejoin="round" />
        <path d="M24 86C52 60 94 54 138 68" fill="none" stroke="#e8f8ff" strokeWidth="4" strokeLinecap="round" opacity=".7" />
        <path d="M58 72l24 6-18 9z" fill="#ff4a34" stroke={LINE} strokeWidth="3" strokeLinejoin="round" />
        <path d="M54 68l30 7" stroke={LINE} strokeWidth="5" strokeLinecap="round" />
        <path d="M112 84q-10 16-2 34M124 84q-10 16-2 36M136 86q-10 14-2 32" fill="none" stroke="#223948" strokeWidth="4" strokeLinecap="round" />
        <Ink>
          <path d="M126 128c-2 26-14 48-34 66 34-2 62-22 74-58z" fill="#3c5f73" />
        </Ink>
        <path d="M94 58l18 16M108 56 98 74M152 82l24 10M156 94l14-12" stroke="#f0d8d0" strokeWidth="3" strokeLinecap="round" />
        <path d="M22 84h.01M30 80h.01" stroke={LINE} strokeWidth="5" strokeLinecap="round" />
      </>
    ),
  },
  'ink-octopus': {
    motion: 'swim',
    art: (
      <>
        <Tone id="io-a" c={['#ff9ec0', '#c93f74', '#6a1a48']} tilt />
        <g fill="#120c1f" className="art-glow" opacity=".8">
          <circle cx="30" cy="176" r="24" />
          <circle cx="62" cy="196" r="18" />
          <circle cx="12" cy="150" r="14" />
        </g>
        <g className="art-tentacle" style={{ transformOrigin: '130px 130px' }}>
          <Limb d="M172 122c34 14 24 50 52 52 14 0 12-18 2-18" w={14} c="#8c2656" />
          <Limb d="M158 134c20 26 30 44 50 62" w={14} c="#a02e60" />
          <Limb d="M108 122C84 108 62 116 40 96 24 80 8 92 14 104" w={14} c="#8c2656" />
        </g>
        <Ink>
          <path d="M72 122c-10-24 14-36 22-62C106 20 160 2 190 34c26 30 10 68-12 88-10 26-90 28-106 0z" fill="url(#io-a)" />
        </Ink>
        <path d="M108 60c6-22 22-34 42-36" fill="none" stroke="#ffe0ec" strokeWidth="7" strokeLinecap="round" opacity=".85" />
        <g fill="#7c1f4c" opacity=".7">
          <circle cx="172" cy="52" r="9" />
          <circle cx="182" cy="76" r="7" />
          <circle cx="156" cy="38" r="5" />
          <circle cx="160" cy="72" r="5" />
        </g>
        <g className="art-tentacle art-late" style={{ transformOrigin: '110px 130px' }}>
          <Limb d="M86 126C62 142 44 124 24 138c-14 10-6 26 6 20" w={16} c="#c93f74" hi="#ffc4da" />
          <Limb d="M100 136c-10 30-40 30-52 66" w={16} c="#d64c80" hi="#ffc4da" />
          <Limb d="M124 140c2 30-18 42-22 68" w={16} c="#c93f74" hi="#ffc4da" />
          <Limb d="M144 138c14 26 8 44 14 68" w={16} c="#b5386a" hi="#ffc4da" />
          <g fill="#ffd3e2">
            <circle cx="58" cy="138" r="4" />
            <circle cx="42" cy="137" r="4" />
            <circle cx="78" cy="170" r="4" />
            <circle cx="64" cy="182" r="4" />
            <circle cx="112" cy="176" r="4" />
            <circle cx="106" cy="190" r="4" />
          </g>
        </g>
        <path d="M76 96l30 8c-2 12-22 14-30-8zM118 92l28 2c0 16-22 18-28-2z" fill="#ffe89a" stroke={LINE} strokeWidth="3" strokeLinejoin="round" />
        <path d="M82 101h12M121 98h12" stroke={LINE} strokeWidth="5" strokeLinecap="round" />
        <path d="M70 90l38 10M114 88l36-4" stroke="#5a143c" strokeWidth="7" strokeLinecap="round" />
        <Limb d="M82 120 64 114" w={8} c="#a02e60" />
        <circle cx="62" cy="113" r="5" fill={LINE} />
      </>
    ),
  },
  'drowned-pirate': {
    motion: 'float',
    art: (
      <>
        <Tone id="dp-coat" c={['#4fae9f', '#25665f', '#25665f00']} />
        <Tone id="dp-blade" c={['#eadfb8', '#8a6a3e']} tilt />
        <Glow id="dp-g" color="#5fe0c0" x={120} y={110} r={104} opacity={0.4} />
        {/* 奥の腕に提げた、鬼火の灯り */}
        <Limb d="M150 104c24 6 34 22 40 40" w={11} c="#1d5752" />
        <g className="art-swing" style={{ transformOrigin: '192px 146px' }}>
          <Ink>
            <path d="M184 154h20v24h-20z" fill="#8effdc" />
            <path d="M180 148h28v7h-28zM181 178h26v7h-26z" fill="#6d5a34" />
          </Ink>
        </g>
        {/* 下へいくほど消えていく、破れた外套 */}
        <path d="M94 88c-18 28-26 70-22 118l14-16 10 22 16-20 14 20 14-22 18 18 6-20 18 10C178 158 172 112 150 88z" fill="url(#dp-coat)" stroke="#bff6e6" strokeWidth="2.500" strokeLinejoin="round" />
        <path d="M104 100c-4 22-6 40-4 56M118 98v60M134 98c4 20 6 38 6 54" fill="none" stroke="#c8f7ea" strokeWidth="3" opacity=".6" strokeLinecap="round" />
        <path d="M98 110q18 8 40-2M96 124q20 8 44-2M96 138q20 8 46-2" fill="none" stroke="#e4fff6" strokeWidth="5" strokeLinecap="round" />
        <path d="M90 154q28 12 66 0" fill="none" stroke="#8a6a3e" strokeWidth="9" />
        <Skull x={114} y={56} size={1.05} bone="#dcf5e6" shade="#8fc4b4" eye="#8effdc" />
        <Ink>
          <path d="M70 42c16-2 16-28 46-34 34-6 44 20 66 24-8 14-28 14-48 10-24-4-44 4-64 0z" fill="#1c3a4a" />
        </Ink>
        <path d="M72 41c20-2 40-8 62-4 18 4 34 4 46-4" fill="none" stroke="#e2bf6a" strokeWidth="3.500" />
        <path d="M110 18l12 12M122 18l-12 12" stroke="#dcf5e6" strokeWidth="4" strokeLinecap="round" />
        <path d="M150 74c16 8 26 24 24 42" fill="none" stroke="#5a8f6a" strokeWidth="5" strokeLinecap="round" />
        {/* 左へ突き出した曲刀 */}
        <Swing at="102px 98px" turn={-45}>
          <Ink>
            <path d="M58 122C28 122 8 100 4 62c18 26 34 38 62 44z" fill="url(#dp-blade)" />
          </Ink>
          <path d="M12 78c12 18 28 30 48 34" fill="none" stroke="#fffbe6" strokeWidth="2.500" strokeLinecap="round" />
          <path d="m30 104 4-6M42 112l4-7" stroke="#6b4a24" strokeWidth="4" />
          <Limb d="M102 98C90 118 78 120 64 116" w={12} c="#2f7a70" />
          <path d="M66 98q-12 14 0 30" fill="none" stroke={LINE} strokeWidth="9" strokeLinecap="round" />
          <path d="M66 98q-12 14 0 30" fill="none" stroke="#e2bf6a" strokeWidth="5" strokeLinecap="round" />
          <path d="M60 112h9M60 118h9" stroke="#dcf5e6" strokeWidth="6" strokeLinecap="round" />
        </Swing>
      </>
    ),
  },
  siren: {
    motion: 'swim',
    art: (
      <>
        <Tone id="si-hair" c={['#ff9ad8', '#b0409c', '#4a1a66']} tilt />
        <Tone id="si-skin" c={['#ffe9dc', '#e8b0a8']} tilt />
        <Tone id="si-tail" c={['#8ff0e0', '#2f9ab0', '#1d4080']} tilt />
        <Tone id="si-gold" c={['#ffeeb0', '#cf9430']} tilt />
        <Glow id="si-g" color="#ff8ad8" x={100} y={90} r={106} opacity={0.35} />
        {/* 背に流れる長い髪 */}
        <g className="art-cloth" style={{ transformOrigin: '120px 40px' }}>
          <Ink>
            <path d="M100 22c40-20 78 0 84 40 4 30-8 46 8 74 6 12 18 16 26 14-10 18-36 18-50 4-14 14-34 12-42-2z" fill="url(#si-hair)" />
          </Ink>
          <path d="M140 30c26 10 34 38 28 66-2 18 2 32 10 46M126 36c22 16 28 46 22 78" fill="none" stroke="#ffd0ee" strokeWidth="4" strokeLinecap="round" opacity=".7" />
        </g>
        {/* うろこの尾 */}
        <Ink>
          <path d="M96 132c-10 30 0 58 30 66 26 6 42-6 58-2 6-14 0-26-12-28-18-2-28-10-26-34z" fill="url(#si-tail)" />
          <path className="art-tail" style={{ transformOrigin: '180px 184px' }} d="M174 172c18-6 34-24 58-22-10 12-12 20-8 30 6 12 6 24-2 34-14-18-32-22-50-20z" fill="#7ae0d8" />
        </Ink>
        <path d="M108 146q8 8 16 0t16 0M104 160q9 8 18 0t18 0M110 174q9 8 18 0t18 2M130 188q8 6 16 0" fill="none" stroke="#c8fff4" strokeWidth="3" strokeLinecap="round" opacity=".75" />
        <path d="M192 176c12-2 20-8 30-12M190 184c12 4 20 10 28 18" fill="none" stroke="#e4fff8" strokeWidth="3" strokeLinecap="round" />
        {/* 奥の腕に抱えた貝の竪琴 */}
        <Limb d="M136 96c18 8 22 22 14 36" w={11} c="#d89a98" />
        {/* 体 */}
        <Ink>
          <path d="M94 84c14-8 34-6 44 6 4 16 0 32 8 48-16 10-38 8-52-2 6-16 0-34 0-52z" fill="url(#si-skin)" />
          <path d="M92 98c10-6 18-4 22 4 6-8 18-8 26-2 0 12-8 18-18 16-4-2-6-4-8-6-4 6-18 8-22-12z" fill="#8a5ad8" />
          <path d="M92 130c18 10 38 10 54 2l2 12c-18 8-42 8-58-2z" fill="url(#si-gold)" />
        </Ink>
        {/* 歌う横顔 */}
        <Ink>
          <path d="M108 66h22v20c-8 6-18 6-24 0z" fill="#e8b0a8" />
          <path d="M80 46c0-20 18-30 36-26 18 4 24 22 18 38-6 14-22 20-36 16-8-2-10-8-10-12l-8-4 2-6-4-2z" fill="url(#si-skin)" />
          <path d="M84 36c4-22 34-34 56-16 14 12 12 34 0 46-2-16-8-26-20-32-12 6-24 8-36 2z" fill="url(#si-hair)" />
        </Ink>
        <path d="M94 28c12-8 26-6 36 4" fill="none" stroke="#ffd8f0" strokeWidth="4" strokeLinecap="round" opacity=".85" />
        <path d="M88 47q8-6 16 0" fill="none" stroke={LINE} strokeWidth="3.500" strokeLinecap="round" />
        <path d="M89 47l-5-4M94 45l-3-5" stroke={LINE} strokeWidth="2.500" strokeLinecap="round" />
        <ellipse cx="89" cy="62" rx="5" ry="6.500" fill="#7a1838" stroke={LINE} strokeWidth="2.500" />
        <circle cx="104" cy="57" r="5" fill="#ff9aa8" opacity=".6" />
        <Ink w={2.5}>
          <path d="M106 20l-6-20 14 10 6-16 8 16 14-6-6 20z" fill="url(#si-gold)" />
        </Ink>
        <circle cx="120" cy="12" r="4" fill="#ff5a9a" />
        {/* 誘うように差し出す手前の腕 */}
        <Swing at="102px 94px" turn={-22} push={-16}>
          <Limb d="M104 94C86 106 70 104 50 90" w={12} c="#f2c4b8" />
          <Ink w={2.5}>
            <path d="M54 82c-8-8-20-10-28-6 6 2 8 4 10 8-6 0-10 2-12 6 6-2 12 0 14 4 6 4 14 4 18-2z" fill="#ffdccf" />
          </Ink>
          <path d="M66 92l-6 14M72 94l-5 14" stroke="#ffd76a" strokeWidth="4" strokeLinecap="round" />
        </Swing>
        {/* 口からあふれる音符 */}
        <g className="art-bubble" fill="#ffb0e4" stroke={LINE} strokeWidth="2">
          <path d="M58 60V38l16-4v18a6 5 0 1 1-4-4v-9l-8 2v19a6 5 0 1 1-4-4z" />
          <path d="M28 46V28l5-1c0 6 6 6 6 13-2-3-4-3-6-3v13a6 5 0 1 1-5-4z" />
        </g>
        <path d="M12 60q8-10 16 0t16 0M4 26q8-8 16 0" fill="none" stroke="#ff9ade" strokeWidth="3.500" strokeLinecap="round" opacity=".7" />
      </>
    ),
  },
  'hermit-king': {
    motion: 'breathe',
    size: 'elite',
    art: (
      <>
        <Tone id="hk-iron" c={['#e4eef6', '#7d91a6', '#2f3c50']} tilt />
        <Tone id="hk-body" c={['#b48cff', '#6a3cb0', '#2e1660']} tilt />
        <Tone id="hk-gold" c={['#fff0b0', '#d89a30', '#8a5418']} tilt />
        <Glow id="hk-g" color="#8ab8ff" x={140} y={100} r={110} opacity={0.3} />
        <Limb d="M160 172c18 2 26 12 36 32" w={11} c="#43237a" />
        <Limb d="M142 176c12 4 14 14 20 28" w={11} c="#43237a" />
        <Limb d="M104 178c-8 6-10 14-14 26" w={11} c="#43237a" />
        {/* 鉄板を鋲で留めた巻き貝の鎧 */}
        <Ink w={3.5}>
          <path d="M92 158C74 108 92 50 144 34c32-10 62 2 76 32 14 32 8 74-16 98-32 18-86 18-112-6z" fill="url(#hk-iron)" />
          <path d="M208 136c12-40-8-78-46-76-32 2-44 30-34 52 10 20 40 18 44-4 2-14-14-20-22-10" fill="none" stroke="#2f3c50" strokeWidth="8" />
          <path d="M118 48 108 12l28 22zM168 32l12-34 16 38zM210 58l26-20-8 38z" fill="url(#hk-gold)" />
        </Ink>
        <path d="M96 150c30 16 80 16 110-6M98 116c12 6 24 8 36 8M106 80c10 6 20 8 28 8" fill="none" stroke="#2f3c50" strokeWidth="5" strokeLinecap="round" />
        <path d="M110 88c6-22 22-36 42-42M186 44c16 6 24 18 28 34" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity=".75" />
        <g fill="url(#hk-gold)" stroke={LINE} strokeWidth="1.500">
          <circle cx="106" cy="134" r="4.500" />
          <circle cx="112" cy="100" r="4.500" />
          <circle cx="130" cy="64" r="4.500" />
          <circle cx="206" cy="126" r="4.500" />
          <circle cx="200" cy="150" r="4.500" />
          <circle cx="160" cy="160" r="4.500" />
        </g>
        {/* 顔と王冠 */}
        <Ink>
          <path d="M66 178c-14-14-10-42 10-50 24-8 44 8 44 30 0 20-14 32-32 32-10 0-18-4-22-12z" fill="url(#hk-body)" />
        </Ink>
        <Limb d="M78 132 66 106" w={7} c="#7a48c4" />
        <Limb d="M96 130 98 102" w={7} c="#7a48c4" />
        <Ink>
          <circle cx="64" cy="100" r="10" fill="#fff2b0" />
          <circle cx="98" cy="95" r="10" fill="#fff2b0" />
          <path d="M70 128l-4-22 14 8 8-14 8 14 14-6-4 22c-12 6-26 6-36-2z" fill="url(#hk-gold)" />
        </Ink>
        <circle cx="60" cy="102" r="4.500" fill="#4a0a18" />
        <circle cx="94" cy="97" r="4.500" fill="#4a0a18" />
        <path d="M53 90l20 5M88 83l20 6" stroke="#2e1660" strokeWidth="6" strokeLinecap="round" />
        <circle cx="88" cy="118" r="4" fill="#e8304a" stroke={LINE} strokeWidth="1.500" />
        <path d="M66 166c8 8 22 8 32 2M72 176l-6 12M86 178l-2 12" fill="none" stroke="#1c0c40" strokeWidth="4.500" strokeLinecap="round" />
        <path d="M66 140c6-6 16-8 24-6" fill="none" stroke="#e4d0ff" strokeWidth="4" strokeLinecap="round" opacity=".7" />
        {/* 盾のように構える大バサミ */}
        <Swing at="76px 182px" turn={-24} push={-20}>
          <g transform="translate(-6 14)">
          <Limb d="M84 170C66 180 54 174 46 160" w={18} c="#5a30a0" hi="#d8c0ff" />
          <Ink w={3.5}>
            <path d="M56 164C32 174 6 154 6 122c0-20 12-34 28-40-6 16-2 26 6 34 2-12 10-20 22-24 14 20 18 54-6 72z" fill="url(#hk-iron)" />
            <path d="M20 128l30-6 6 14-34 8z" fill="url(#hk-gold)" />
          </Ink>
          <path d="M34 86c-6 16-2 28 8 38M14 114c2-10 6-16 12-22" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".8" />
          </g>
        </Swing>
      </>
    ),
  },
  'pirate-captain': {
    motion: 'breathe',
    size: 'elite',
    art: (
      <>
        <Tone id="pc-coat" c={['#c23a4c', '#7c1c34', '#3d0f22']} tilt />
        <Tone id="pc-hat" c={['#4a2a3c', '#1d0f1a']} tilt />
        <Tone id="pc-gold" c={['#ffe9a0', '#c98d28']} tilt />
        <Tone id="pc-steel" c={['#f6fafc', '#7f95a4']} tilt />
        {/* 後ろに振りかぶった曲刀 */}
        <Swing at="150px 96px" turn={-100} push={-26}>
          <Ink>
            <path d="M192 86C224 66 238 36 226 2c-6 32-22 52-46 68z" fill="url(#pc-steel)" />
          </Ink>
          <Limb d="M150 96c20 14 32 8 38-12" w={20} c="#5a1428" />
          <path d="m174 70 24 18" stroke={LINE} strokeWidth="12" strokeLinecap="round" />
          <path d="m174 70 24 18" stroke="#ffd06a" strokeWidth="7" strokeLinecap="round" />
        </Swing>
        {/* 脚。右は義足 */}
        <Limb d="M106 164 96 200" w={20} c="#2b2433" />
        <Ink>
          <path d="M82 184h28v14l-4 14H66c0-8 6-12 16-13z" fill="#2a1a14" />
          <path d="M140 164h20l-6 26h-9z" fill="#2b2433" />
          <path d="M145 188h10l-2 24h-6z" fill="#a8753e" />
        </Ink>
        <path d="M82 186h28" stroke="#ffd06a" strokeWidth="4" />
        <Ink>
          <path d="M96 84c-16 26-20 62-26 98l26 4 14-14 16 18 60-2c-4-42-10-80-36-104z" fill="url(#pc-coat)" />
          <path d="M96 90c-8 24-10 50-10 78l24 2 12-80z" fill="#efe0bc" />
          <path d="M78 142l82 2v16l-84-2z" fill="#3a2418" />
          <path d="M88 140h20v22H88z" fill="url(#pc-gold)" />
        </Ink>
        <path d="M122 92c-4 22-8 40-10 50M110 164l-4 14" stroke="#ffd06a" strokeWidth="5" strokeLinecap="round" />
        <g fill="#ffd98a">
          <circle cx="130" cy="106" r="4" />
          <circle cx="128" cy="122" r="4" />
          <circle cx="134" cy="172" r="4" />
        </g>
        <path d="M164 108c8 22 10 44 14 70" fill="none" stroke="#e8707c" strokeWidth="3" opacity=".6" strokeLinecap="round" />
        <Ink>
          <path d="M136 84c16-4 30 6 32 22l-22 6z" fill="url(#pc-gold)" />
        </Ink>
        {/* 左を向いた顔と、編んだひげ */}
        <Ink>
          <path d="M88 48h42v30c-6 14-34 16-40 6l-2-10-10-4 8-10z" fill="#d79264" />
          <path d="M84 72c8-8 22 0 30-4 6-6 8-12 10-22l10-2c6 24 2 46-16 60-6 8-14 14-20 18-10-10-18-30-14-50z" fill="#3a2320" />
        </Ink>
        <path d="M96 84c0 12 0 20 2 30M108 82c0 12-2 18-6 28" stroke="#7a5444" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M88 76q8 4 16-2" stroke="#e8c4a4" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M100 48 132 60M91 50h18v13q-10 6-18 0z" fill="#120c12" stroke="#120c12" strokeWidth="3" />
        <path d="M83 56l5-1" stroke="#ffd06a" strokeWidth="4" strokeLinecap="round" />
        <Ink>
          <path d="M52 50c20 0 22-36 62-42 44-6 52 20 70 34-20 10-44 6-68 4-24-2-42 8-64 4z" fill="url(#pc-hat)" />
          <path className="art-cloth" style={{ transformOrigin: '150px 22px' }} d="M142 18c18-20 46-18 60-2-10 0-14 4-18 10 6 0 10 2 12 8-20 6-42 2-54-16z" fill="#e8504a" />
        </Ink>
        <path d="M54 49c24-2 40-12 64-9 24 3 46 5 64 1" fill="none" stroke="#ffd06a" strokeWidth="4" />
        <g transform="translate(104 27)" fill="#f4ecd8">
          <path d="M-10-2a10 9 0 1 1 20 0c0 5-3 6-4 10H-6c-1-4-4-5-4-10z" />
          <path d="M-14 12 14 4M-14 4l28 8" stroke="#f4ecd8" strokeWidth="3.500" />
          <circle cx="-4" cy="-1" r="2.500" fill="#1d0f1a" />
          <circle cx="4" cy="-1" r="2.500" fill="#1d0f1a" />
        </g>
        {/* 左へ構えた短銃 */}
        <Swing at="112px 102px" turn={14}>
          <Limb d="M112 102C94 128 74 122 58 116" w={20} c="#9c2a42" hi="#ffb0b4" />
          <Ink>
            <path d="M4 98h48c8 0 14 6 16 14l6 22-14 4-10-20H4z" fill="#6b4024" />
            <path d="M0 96h50v11H0z" fill="url(#pc-steel)" />
            <path d="M50 112c8-6 20-2 20 8 0 9-14 13-22 4z" fill="#d79264" />
          </Ink>
          <path d="M20 94v14M36 94v14M42 92l8-8" stroke="#ffd06a" strokeWidth="4" strokeLinecap="round" />
        </Swing>
      </>
    ),
  },
  leviathan: {
    motion: 'swim',
    size: 'elite',
    art: (
      <>
        <Tone id="lv-a" c={['#7ac4e0', '#2f6ea6', '#17365f']} tilt />
        <Glow id="lv-g" color="#5ac8ff" x={70} y={60} r={86} opacity={0.35} />
        <g className="art-tail" style={{ transformOrigin: '200px 180px' }}>
          <Ink>
            <path d="M206 158c-2-26 6-46 26-60 0 14 0 20 6 30-14 8-18 20-18 36z" fill="#e0954a" />
          </Ink>
        </g>
        {/* とぐろを巻く胴 */}
        <Limb d="M212 160c8 38-30 50-54 34-28-20-60 14-90 2" w={36} c="#23568a" hi="#8fd4f0" />
        <Ink>
          <path d="M140 38c28-10 58 14 60 48l-16-4 4 26-18-10-4 26-14-16z" fill="#e0954a" />
        </Ink>
        <Limb d="M112 56c44-8 62 30 42 62-18 28-54 38-34 72" w={42} c="#2f6ea6" hi="#a6e4fa" />
        <path d="M112 74c24-4 36 14 24 34-14 26-52 40-36 82" fill="none" stroke="#e8dcae" strokeWidth="14" strokeLinecap="round" />
        <path d="M130 72l12 12M136 96l10 6M122 116l12 10M106 138l14 8M98 162l16 4" stroke="#a89a64" strokeWidth="3" strokeLinecap="round" />
        <g fill="none" stroke="#143760" strokeWidth="3" strokeLinecap="round" opacity=".7">
          <path d="M160 66q8 4 8 14M168 88q4 8-2 16M156 114q2 8-6 14M138 138q0 8-8 12M190 178q8 4 14-4M160 178q8 8 16 2" />
        </g>
        {/* 左へ吠える頭 */}
        <path d="M18 60 86 58 34 98z" fill="#5a1024" />
        <Ink>
          <path d="M22 88c26 24 74 26 104 0 8-8 6-20-2-24L78 74z" fill="#23568a" />
          <path d="M132 24C104 10 72 30 8 48l4 16 76 8c22 8 44 2 52-14 6-14 4-26-8-34z" fill="url(#lv-a)" />
          <path d="M112 24C118 6 140-2 170 4c-14 6-22 14-26 30zM96 26c-2-14 6-22 20-26-2 12 0 18 6 26z" fill="#f0dcae" />
          <path d="M126 62c20-4 34 6 44 22-20 0-34 0-48-8z" fill="#e0954a" />
        </Ink>
        <path d="m14 64 6 16 9-14 8 15 9-14 8 14 9-13 7 10 6-10zM28 90l9-14 8 16 9-14 8 14 10-12 7 8-18 10z" fill="#fffbe6" stroke={LINE} strokeWidth="2" strokeLinejoin="round" />
        <path d="M30 46c26-8 50-18 76-14" fill="none" stroke="#dcf8ff" strokeWidth="4" strokeLinecap="round" opacity=".8" />
        <path d="M78 38l28 8-22 9z" fill="#ffe66d" stroke={LINE} strokeWidth="3" strokeLinejoin="round" />
        <path d="M88 41v11" stroke={LINE} strokeWidth="4" strokeLinecap="round" />
        <path d="M18 50h.01" stroke={LINE} strokeWidth="6" strokeLinecap="round" />
        <path className="art-tentacle" style={{ transformOrigin: '30px 60px' }} d="M26 58C10 70 14 88 2 98" fill="none" stroke="#8fd4f0" strokeWidth="4" strokeLinecap="round" />
      </>
    ),
  },
  'reef-hermit': {
    motion: 'breathe',
    size: 'boss',
    art: (
      <>
        <Tone id="rh-shell" c={['#ffe3b8', '#d98a5a', '#6e2f3a']} tilt />
        <Tone id="rh-body" c={['#ff9a6a', '#d2483a', '#6a1826']} tilt />
        <Tone id="rh-coral" c={['#ffb6d0', '#d6457c']} />
        <Glow id="rh-g" color="#ffb070" x={180} y={130} r={150} opacity={0.3} />
        {/* 奥の脚 */}
        <Limb d="M206 190c30 0 40 18 62 44" w={14} c="#8c2430" />
        <Limb d="M182 196c18 6 22 20 34 42" w={14} c="#8c2430" />
        <Limb d="M130 196c-14 8-14 24-24 42" w={14} c="#8c2430" />
        {/* 背負った巨大な巻き貝 */}
        <Ink w={4}>
          <path d="M118 176C92 120 122 44 192 26c34-10 60-34 92-40-6 26 4 44 14 72 18 56-6 118-60 134-42 12-98 12-120-16z" fill="url(#rh-shell)" />
          <path d="M160 40 146 14l30 14zM224 14l2-28 20 18z" fill="#fff0d0" />
        </Ink>
        <path d="M130 164c40 16 104 12 144-16M128 124c40 20 114 10 164-32M150 78c36 14 90 2 138-40M190 40c26 6 60-8 88-34" fill="none" stroke="#7a3440" strokeWidth="6" strokeLinecap="round" opacity=".6" />
        <path d="M142 92c8-26 26-42 52-52" fill="none" stroke="#fff8e4" strokeWidth="8" strokeLinecap="round" opacity=".8" />
        <g fill="#5a2430" opacity=".5">
          <circle cx="220" cy="96" r="9" />
          <circle cx="250" cy="128" r="7" />
          <circle cx="190" cy="140" r="8" />
        </g>
        {/* 貝に生えた珊瑚と海藻 */}
        <Ink>
          <path d="M246 24c-2-16 8-22 4-40l10 2c4 10 0 16 2 24 8-6 8-14 16-18l6 8c-10 6-10 20-24 28z" fill="url(#rh-coral)" />
          <path d="M288 92c14-4 16-16 28-18l2 10c-8 4-8 14-20 22z" fill="url(#rh-coral)" />
        </Ink>
        <g className="art-tentacle" style={{ transformOrigin: '206px 30px' }}>
          <path d="M206 32c-8-16 6-22-2-40M216 30c4-14 14-14 12-30" fill="none" stroke="#3f9e6a" strokeWidth="6" strokeLinecap="round" />
        </g>
        {/* 貝の口からのぞく顔 */}
        <Ink w={4}>
          <path d="M100 196c-24-18-26-56 4-74 30-14 62 4 66 38 2 26-14 44-36 46-14 0-24-2-34-10z" fill="#3a1220" />
          <path d="M92 194c-18-16-16-44 6-54 26-10 48 6 50 30 0 20-12 34-30 36-10 0-18-4-26-12z" fill="url(#rh-body)" />
        </Ink>
        <path d="M92 158c8-10 22-14 34-8" fill="none" stroke="#ffd6b8" strokeWidth="6" strokeLinecap="round" opacity=".8" />
        <path d="M84 188c8 8 22 10 34 4M90 200l-6 12M104 204l-2 12" fill="none" stroke="#3a0c18" strokeWidth="5" strokeLinecap="round" />
        {/* 飛び出した目 */}
        <Limb d="M104 144 88 108" w={9} c="#d2483a" />
        <Limb d="M124 142 124 104" w={9} c="#b53a34" />
        <Ink>
          <circle cx="86" cy="102" r="14" fill="#fff6c8" />
          <circle cx="124" cy="96" r="14" fill="#fff6c8" />
        </Ink>
        <circle cx="81" cy="104" r="6" fill="#20060e" />
        <circle cx="118" cy="98" r="6" fill="#20060e" />
        <path d="M72 90l24 6M112 80l24 10" stroke="#6a1826" strokeWidth="8" strokeLinecap="round" />
        <path d="M76 150C50 140 40 120 20 118M80 142C64 118 56 96 34 84" fill="none" stroke="#8c2430" strokeWidth="4" strokeLinecap="round" />
        {/* 奥の小さなハサミ */}
        <Limb d="M140 194c-6 16-16 20-28 24" w={16} c="#b53a34" hi="#ffc8a8" />
        <Ink>
          <path d="M116 206c-20-6-36 4-40 18 12-4 20-2 24 2-10 0-16 6-16 12 20 6 38-6 40-22z" fill="url(#rh-body)" />
        </Ink>
        {/* 振り上げた大バサミ */}
        <Swing at="96px 186px" turn={-26} push={-22}>
          <Limb d="M98 186C76 196 62 188 54 172" w={24} c="#c23f38" hi="#ffc8a8" />
          <Ink w={4}>
            <path d="M66 176C36 188 4 166 2 128 2 102 16 84 34 76c-6 20-2 32 8 42 2-14 10-24 24-30 18 24 26 66 0 88z" fill="url(#rh-body)" />
          </Ink>
          <path d="M34 80c-6 18 0 34 12 46 0-14 6-26 18-34" fill="none" stroke="#fff0d8" strokeWidth="5" strokeLinecap="round" strokeDasharray="2 9" />
          <path d="M14 128c2 18 14 32 30 36" fill="none" stroke="#ffd6b8" strokeWidth="6" strokeLinecap="round" opacity=".7" />
        </Swing>
        <g className="art-bubble" fill="none" stroke="#dff6ff" strokeWidth="3" opacity=".8">
          <circle cx="66" cy="60" r="7" />
          <circle cx="50" cy="40" r="5" />
          <circle cx="74" cy="32" r="4" />
        </g>
      </>
    ),
  },
  kraken: {
    motion: 'swim',
    size: 'boss',
    art: (
      <>
        <Tone id="kr-a" c={['#a184ea', '#573a9c', '#24124f']} tilt />
        <Tone id="kr-eye" c={['#f8ffb0', '#28d8b0', '#0b6a70']} tilt />
        <Glow id="kr-g" color="#25e0c0" x={128} y={136} r={150} opacity={0.4} />
        {/* 奥から振り上げた触腕 */}
        <g className="art-tentacle" style={{ transformOrigin: '180px 170px' }}>
          <Limb d="M232 150c56 0 74-46 58-82-10-24 4-46 20-38 12 8 2 24-8 18" w={22} c="#35206c" />
          <Limb d="M150 160C96 142 56 116 60 66c2-34-22-46-40-32-12 12 0 28 12 20" w={22} c="#35206c" />
          <Limb d="M238 180c32 8 52 32 72 56" w={22} c="#35206c" />
        </g>
        <g fill="#7ff0d8">
          <circle cx="72" cy="98" r="5" />
          <circle cx="68" cy="78" r="5" />
          <circle cx="64" cy="56" r="4" />
          <circle cx="284" cy="112" r="5" />
          <circle cx="288" cy="92" r="4" />
        </g>
        {/* 後ろへ倒れた巨大な頭 */}
        <Ink w={4}>
          <path d="M104 164C94 126 124 108 134 76 148 32 196-4 246 10c44 14 50 62 30 98-12 22-14 38-20 60-22 34-134 38-152-4z" fill="url(#kr-a)" />
          <path d="M184 18 196 0l12 16zM218 10l20-12 2 20zM254 22l24-4-10 22zM274 54l22 8-20 16z" fill="#c4a8ff" />
        </Ink>
        <path d="M150 78c12-30 36-48 66-54" fill="none" stroke="#e6d8ff" strokeWidth="8" strokeLinecap="round" opacity=".8" />
        <path d="M238 34c22 18 24 46 8 74M210 40c20 20 24 44 12 70" fill="none" stroke="#1f0f48" strokeWidth="6" strokeLinecap="round" opacity=".55" />
        <g fill="#25e0c0" opacity=".85">
          <circle cx="236" cy="62" r="7" />
          <circle cx="252" cy="84" r="5" />
          <circle cx="226" cy="88" r="4" />
          <circle cx="248" cy="46" r="4" />
          <circle cx="234" cy="122" r="6" />
        </g>
        {/* 左をにらむ、巨大な2つの目 */}
        <Ink w={4}>
          <path d="M150 112c18-24 50-22 66 2-14 26-54 26-66-2z" fill="url(#kr-eye)" />
          <path d="M104 126c4-16 20-20 34-8-4 18-22 24-34 8z" fill="url(#kr-eye)" />
        </Ink>
        <path d="M172 98c9 10 9 24 0 35-9-11-9-25 0-35zM115 114c5 7 5 14 0 20-5-6-5-13 0-20z" fill="#07040f" />
        <circle cx="166" cy="106" r="4" fill="#fff" />
        <path d="M144 104c22-26 54-22 76 2M98 114c10-10 24-12 40-4" fill="none" stroke="#1a0a3c" strokeWidth="10" strokeLinecap="round" />
        {/* くちばし */}
        <Ink w={4}>
          <path d="M92 160c10-16 40-22 60-8 4 16-6 32-24 40-10-6-18-10-20-18z" fill="#3b0d2a" />
          <path d="M86 166c10-20 34-28 62-14-16 6-28 12-38 28-4-6-14-10-24-14z" fill="#ffc45e" />
          <path d="M110 194c2-10 14-22 34-26 2 14-8 28-24 32z" fill="#c07f2a" />
        </Ink>
        {/* 手前でうねる触腕 */}
        <Swing at="170px 180px" turn={-14}>
          <g className="art-tentacle art-late" style={{ transformOrigin: '170px 180px' }}>
            <Limb d="M120 182C82 190 66 158 36 166c-28 8-24 44 0 42 14-2 12-18 2-18" w={26} c="#573a9c" hi="#d2bcff" />
            <Limb d="M152 192c-14 30-44 28-66 46" w={26} c="#6545ae" hi="#d2bcff" />
            <Limb d="M186 194c0 24-10 34-22 46" w={26} c="#573a9c" hi="#d2bcff" />
            <Limb d="M222 188c12 24 30 32 40 50" w={26} c="#4a2f8c" hi="#d2bcff" />
            <g fill="#a8ffe8" stroke="#1f5a60" strokeWidth="2">
              <circle cx="84" cy="180" r="6" />
              <circle cx="66" cy="172" r="6" />
              <circle cx="46" cy="172" r="5" />
              <circle cx="128" cy="218" r="6" />
              <circle cx="110" cy="228" r="5" />
              <circle cx="180" cy="218" r="6" />
              <circle cx="238" cy="212" r="6" />
            </g>
          </g>
        </Swing>
      </>
    ),
  },
  poseidon: {
    motion: 'breathe',
    size: 'boss',
    art: (
      <>
        <Tone id="ps-skin" c={['#a8dcd0', '#5a9f9c', '#2a5c66']} tilt />
        <Tone id="ps-cape" c={['#2f9fc4', '#16587c', '#0b2c48']} tilt />
        <Tone id="ps-gold" c={['#fff2a8', '#d99a30', '#8a5a18']} tilt />
        <Tone id="ps-hair" c={['#ffffff', '#bfe2e6', '#74aab8']} />
        <Glow id="ps-g" color="#7fd9ff" x={150} y={110} r={150} opacity={0.4} />
        {/* 波のようにはためく外套 */}
        <g className="art-cloth" style={{ transformOrigin: '200px 90px' }}>
          <Ink w={4}>
            <path d="M190 84c50 4 86 40 126 34-20 18-18 38-6 58-18-2-28 10-24 32-18-8-30 2-34 28H156z" fill="url(#ps-cape)" />
          </Ink>
          <path d="M214 104c30 14 52 24 78 26M212 130c26 22 44 36 68 44M200 156c16 24 30 40 48 54" fill="none" stroke="#6fd0ec" strokeWidth="4" strokeLinecap="round" opacity=".6" />
        </g>
        {/* 脚と腰布 */}
        <Limb d="M160 184 140 222" w={28} c="#4f908f" hi="#d4fff4" />
        <Limb d="M196 184 212 222" w={28} c="#3d7a80" hi="#d4fff4" />
        <Ink w={4}>
          <path d="M136 158h84c4 24 10 40 18 58-18-2-26 4-32 14-10-10-20-10-28 2-8-12-20-14-32-2-6-10-16-14-28-10 10-20 16-40 18-62z" fill="url(#ps-cape)" />
          <path d="M132 152c30 10 62 10 92 0l2 18c-32 10-64 10-96 0z" fill="url(#ps-gold)" />
        </Ink>
        {/* たくましい胴 */}
        <Ink w={4}>
          <path d="M128 84c22-14 64-16 88 0 14 24 8 50 2 72-26 10-58 10-84 0-10-20-16-48-6-72z" fill="url(#ps-skin)" />
        </Ink>
        <path d="M134 108c14 12 30 10 36 0 10 12 26 10 38 0M170 110v40M150 130h12M178 130h14M152 144h10M178 144h12" fill="none" stroke="#1f4c56" strokeWidth="4" strokeLinecap="round" />
        <path d="M130 92c-4 14-2 28 2 40" fill="none" stroke="#e8fff8" strokeWidth="4" strokeLinecap="round" opacity=".7" />
        {/* 奥の腕 */}
        <Limb d="M208 96c34 10 44 34 30 58" w={28} c="#43868a" hi="#d4fff4" />
        <Ink w={4}>
          <path d="M224 128c10-6 24-4 32 4l-4 16c-10-6-22-6-30-2z" fill="url(#ps-gold)" />
          <path d="M226 152c8-6 24-2 24 8 0 10-18 14-26 6z" fill="#5a9f9c" />
        </Ink>
        {/* 渦巻く水 */}
        <g className="art-spark" fill="none" stroke="#a8ecff" strokeWidth="5" strokeLinecap="round">
          <path d="M226 182c18 10 40-2 36-20M218 176c0 26 40 32 54 8" />
        </g>
        {/* 左を向いた顔、長い髪とひげ */}
        <Ink w={4}>
          <path d="M162 26c34-10 62 12 58 46-2 22 14 26 24 26-12 12-34 12-44 0 2 14 8 20 16 24-22 2-38-10-40-30z" fill="url(#ps-hair)" />
          <path d="M136 40h46v36c-6 14-34 14-42 4l-2-10-14-4 12-12z" fill="url(#ps-skin)" />
          <path d="M132 70c10-6 22 2 30-4 6-6 8-14 12-26l14 2c6 30-4 56-24 74-10 10-22 22-40 26 6-8 4-12 0-16-12 4-22 0-26-8 12 0 16-6 18-14 2-14 4-26 16-34z" fill="url(#ps-hair)" />
        </Ink>
        <path d="M138 82c-4 16-8 26-18 36M154 82c-4 18-12 30-26 42M170 74c-4 18-10 28-22 40" fill="none" stroke="#6fa4b4" strokeWidth="3" strokeLinecap="round" />
        <path d="M134 76q8 5 16-1" fill="none" stroke="#274a56" strokeWidth="4" strokeLinecap="round" />
        <path d="M136 54h16" stroke="#eaffff" strokeWidth="6" strokeLinecap="round" />
        <path d="M130 46l24 4" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" />
        <circle cx="140" cy="54" r="3" fill="#0d6fa8" />
        {/* 珊瑚の冠 */}
        <Ink>
          <path d="M126 40 118 8l18 14 6-22 14 20 14-20 4 24 22-12-10 32c-20-8-40-10-60-4z" fill="url(#ps-gold)" />
        </Ink>
        <circle cx="150" cy="30" r="6" fill="#ff7a6a" stroke={LINE} strokeWidth="2" />
        {/* 左へ突き出した三叉の槍 */}
        <Swing at="140px 92px" turn={-8} push={-34}>
          <Limb d="M264 78 70 146" w={8} c="#c98d28" hi="#fff6c0" />
          <Ink w={4}>
            <path d="M84 128c-18-10-38-4-62 10 18-2 32 0 42 8L8 164l58-10c0 14-6 24-20 36 26-8 42-20 48-40z" fill="url(#ps-gold)" />
          </Ink>
          <path d="M40 134c14-2 26 0 36 6M22 162l48-14M62 180c10-6 16-14 20-26" fill="none" stroke="#fffbd8" strokeWidth="3" strokeLinecap="round" />
          <Limb d="M140 92C112 98 104 116 114 130" w={30} c="#5a9f9c" hi="#e4fff8" />
          <Ink w={4}>
            <path d="M96 108c10-6 26-4 34 4l-4 16c-10-6-22-6-32-2z" fill="url(#ps-gold)" />
            <path d="M106 124c10-6 24 0 24 9 0 10-18 14-26 5z" fill="#74bab0" />
          </Ink>
        </Swing>
        {/* 足元の波 */}
        <g className="art-wave">
          <path d="M60 240c10-18 28-18 36-4 10-20 32-20 40-2 10-18 34-18 42 0 10-18 34-18 42 2 10-16 32-14 40 4z" fill="#d8f8ff" opacity=".75" />
        </g>
      </>
    ),
  },
}
