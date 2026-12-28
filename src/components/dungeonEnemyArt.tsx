import { type EnemyLook, Glow, Ink, LINE, Limb, Skull, Tone, Swing } from './artParts'

/** 深淵のダンジョンの敵の絵。キーは data/enemies/dungeon.ts の id。通常は 240×220、ボスは 320×250 に描く */
export const DUNGEON_ENEMY_ART: Record<string, EnemyLook> = {
  'skeleton-warrior': {
    motion: 'breathe',
    art: (
      <>
        <Tone id="sk-steel" c={['#eef3f5', '#8b9aa4', '#56636c']} tilt />
        <Tone id="sk-shield" c={['#8a5a34', '#4c2d1a']} tilt />
        <Tone id="sk-helm" c={['#a9b4bb', '#55626b']} tilt />
        {/* 奥の腕と、背中側の盾 */}
        <Limb d="M142 98c18 8 26 20 26 36" w={10} c="#a89c80" />
        <Ink>
          <path d="M156 100c22-8 48 0 58 22 4 30-10 54-32 66-22-8-38-30-38-58 0-12 4-24 12-30z" fill="url(#sk-shield)" />
        </Ink>
        <path d="M162 108c18-6 36 0 44 18 2 22-6 40-22 52-18-8-30-26-30-48 0-8 2-16 8-22z" fill="none" stroke="#aeb9bf" strokeWidth="5" />
        <path d="M181 104v74M152 138l54-8" stroke="#aeb9bf" strokeWidth="4" />
        <circle cx="181" cy="135" r="9" fill="#d8e0e4" stroke={LINE} strokeWidth="3" />
        <path d="m196 108-8 14 6 6" fill="none" stroke={LINE} strokeWidth="3" strokeLinecap="round" />
        {/* 脚の骨 */}
        <Limb d="M130 156 142 182 138 206" w={9} c="#b3a88c" />
        <Limb d="M108 156 88 178 92 206" w={9} c="#e2d8bc" />
        <Ink>
          <path d="M96 200h-12c-8 2-14 6-16 11h30zM142 200h-12c-8 2-14 6-16 11h30z" fill="#e2d8bc" />
        </Ink>
        <circle cx="90" cy="178" r="7" fill="#f4ecd4" stroke={LINE} strokeWidth="3" />
        <circle cx="141" cy="182" r="7" fill="#c7bc9e" stroke={LINE} strokeWidth="3" />
        {/* 背骨・あばら・腰布 */}
        <Limb d="M126 82c8 24 2 44-6 68" w={9} c="#c7bc9e" />
        <g fill="none" stroke={LINE} strokeWidth="13" strokeLinecap="round">
          <path d="M98 100c4-12 28-16 46-6M94 114c6-10 32-12 50-2M94 128c8-10 28-10 46-2" />
        </g>
        <g fill="none" stroke="#f0e7cc" strokeWidth="7" strokeLinecap="round">
          <path d="M98 100c4-12 28-16 46-6M94 114c6-10 32-12 50-2M94 128c8-10 28-10 46-2" />
        </g>
        <Ink>
          <path d="M94 146h52l8 34-12-6-8 12-12-10-12 12-8-14-12 8z" fill="#7a2f2a" />
          <path d="M92 142h54v11H92z" fill="#6b4a2c" />
          <path d="M106 139h15v17h-15z" fill="#c99a4a" />
        </Ink>
        <Skull x={118} y={50} bone="#f3ead0" shade="#b7a98a" eye="#ff8a2e" />
        <Ink>
          <path d="M86 40c0-26 18-36 40-34 24 2 36 20 34 44-10-8-20-10-32-10-16 0-30 4-42 0z" fill="url(#sk-helm)" />
          <path d="M112 8c14-10 44-6 56 20-12-4-20-2-28 4-6-12-16-20-28-24z" fill="#b83a2e" />
        </Ink>
        <path d="M94 32c4-10 12-16 22-17" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".8" />
        {/* 左へ突き出した剣 */}
        <Swing at="106px 98px" turn={-42}>
          <Ink>
            <path d="M62 112 4 72l2-10 66 38z" fill="url(#sk-steel)" />
          </Ink>
          <path d="M12 70l50 32" stroke="#fff" strokeWidth="2.500" strokeLinecap="round" />
          <path d="m26 74 6 2-2 8" fill="none" stroke="#6b3a24" strokeWidth="3" />
          <path d="M58 120 76 92" stroke={LINE} strokeWidth="13" strokeLinecap="round" />
          <path d="M58 120 76 92" stroke="#c99a4a" strokeWidth="7" strokeLinecap="round" />
          <Limb d="M106 98C98 122 90 124 76 112" w={10} c="#e2d8bc" />
          <circle cx="96" cy="120" r="6" fill="#f4ecd4" stroke={LINE} strokeWidth="3" />
          <circle cx="76" cy="111" r="8" fill="#f4ecd4" stroke={LINE} strokeWidth="3" />
        </Swing>
      </>
    ),
  },
  'venom-slime': {
    motion: 'breathe',
    art: (
      <>
        <Tone id="vs-a" c={['#d6ff6a', '#7cc22a', '#2f6414']} tilt />
        <Glow id="vs-g" color="#b6f04a" x={110} y={130} r={116} opacity={0.35} />
        <ellipse cx="122" cy="206" rx="112" ry="11" fill="#5a9420" stroke={LINE} strokeWidth="3" />
        <Ink>
          <path d="M20 200c-10-14 8-26 6-46-2-14 8-22 16-14 4-42 32-84 82-86 48-2 72 32 76 74 2 28 28 34 28 56 0 10-6 16-14 18z" fill="url(#vs-a)" />
        </Ink>
        <path d="M52 188c20 10 130 12 160-2-14 14-150 18-160 2z" fill="#1f4a0e" opacity=".5" />
        {/* 透けて見える、飲み込まれた冒険者の骨 */}
        <g opacity=".5">
          <Skull x={168} y={150} size={0.62} bone="#f0ffd0" shade="#9cc45a" eye="#2f6414" />
          <path d="m128 176 26 12M132 190l20-16" stroke="#f0ffd0" strokeWidth="6" strokeLinecap="round" />
        </g>
        <path d="M58 118c8-28 26-44 52-50" fill="none" stroke="#fbffe0" strokeWidth="9" strokeLinecap="round" opacity=".9" />
        <path d="M122 66h.01" stroke="#fbffe0" strokeWidth="9" strokeLinecap="round" />
        {/* 左を向いた顔 */}
        <path d="M44 104l28 10c-2 16-26 16-28-10zM88 110l30-10c4 22-24 28-30 10z" fill="#fffbd0" stroke={LINE} strokeWidth="3.500" strokeLinejoin="round" />
        <ellipse cx="56" cy="114" rx="4" ry="6" fill={LINE} />
        <ellipse cx="99" cy="112" rx="5" ry="7" fill={LINE} />
        <path d="M34 138c20 10 58 12 84-4 2 26-20 42-46 40-22-2-36-14-38-36z" fill="#1c3a0c" stroke={LINE} strokeWidth="3.500" strokeLinejoin="round" />
        <path d="m42 142 6 12 8-9 8 12 9-12 9 11 8-13 7 8 6-11-14 1z" fill="#f4ffd0" />
        <path d="M58 170c8-10 26-10 34-2-8 8-24 10-34 2z" fill="#d86aa8" />
        {/* 垂れる毒液 */}
        <Ink>
          <path className="art-drip" d="M24 160c-8 14-10 20-4 26 8 4 12-4 10-12z" fill="#b8f04a" />
        </Ink>
        <g fill="#e2ff9a" stroke={LINE} strokeWidth="2.500" className="art-bubble">
          <circle cx="172" cy="44" r="9" />
          <circle cx="190" cy="24" r="6" />
          <circle cx="44" cy="72" r="6" />
        </g>
        <g fill="#4d8a1c" opacity=".8">
          <circle cx="146" cy="86" r="8" />
          <circle cx="168" cy="104" r="6" />
          <circle cx="146" cy="120" r="5" />
        </g>
      </>
    ),
  },
  goblin: {
    motion: 'breathe',
    art: (
      <>
        <Tone id="gb-skin" c={['#b8e060', '#6f9e34', '#3c5f1c']} tilt />
        <Tone id="gb-cloth" c={['#a56a3a', '#5a341c']} tilt />
        {/* 後ろに振り上げた棍棒 */}
        <Swing at="146px 124px" turn={-105} push={-30}>
          <Ink>
            <path d="M170 92 194 16c10-16 38-10 38 12l-40 74z" fill="#84552e" />
            <path d="m196 26-12-8 16-2zM212 14l2-14 8 14zM230 36l10 4-12 8zM194 50l-12-4 14-6z" fill="#dfe6ea" />
          </Ink>
          <path d="M184 82 206 28" stroke="#c98f58" strokeWidth="4" strokeLinecap="round" />
          <Limb d="M146 124c22 6 36-8 38-26" w={17} c="#5a8428" />
          <circle cx="183" cy="96" r="11" fill="#8fbe48" stroke={LINE} strokeWidth="3" />
        </Swing>
        <Limb d="M138 172 146 202" w={16} c="#5a8428" />
        <Limb d="M108 172 92 202" w={16} c="#7fae3e" />
        <Ink>
          <path d="M100 196H84c-10 2-16 8-18 15h36zM154 196h-16c-10 2-16 8-18 15h36z" fill="#6b4426" />
          <path d="M96 114c14-10 44-10 58 2l8 62-14-6-10 12-12-10-14 12-8-12-16 6z" fill="url(#gb-cloth)" />
        </Ink>
        <path d="M92 152c22 6 46 6 68 0" fill="none" stroke="#2e1a0e" strokeWidth="10" />
        <path d="M112 148h14v12h-14z" fill="#e2bf6a" stroke={LINE} strokeWidth="2.500" />
        <path d="M130 122l16 12M144 122l-14 14" stroke="#dcb88a" strokeWidth="3" strokeLinecap="round" />
        {/* 後ろへ伸びた耳と、左を向いた顔 */}
        <Ink>
          <path d="M136 62C164 56 190 44 212 60c-20 0-30 8-40 18-12 10-26 12-38 10z" fill="url(#gb-skin)" />
          <path d="M150 68c14-2 28-8 42-8-14 4-20 16-42 18z" fill="#d88a6a" />
          <path d="M66 74c-4-34 20-56 50-54 34 2 48 28 40 56-6 26-30 42-56 40-24-2-32-18-34-42z" fill="url(#gb-skin)" />
          <path d="M74 44C74 14 108 4 134 14c20 8 28 26 26 46-14-16-32-20-50-20-14 0-24 2-36 4z" fill="#7a3f24" />
          <path d="M82 58C62 58 42 70 26 90c18 4 38 4 54-6 10-6 12-20 2-26z" fill="#8fc048" />
        </Ink>
        <path d="M36 88c12-12 24-20 40-24" fill="none" stroke="#e6ffa0" strokeWidth="4" strokeLinecap="round" opacity=".8" />
        <path d="M84 24c10-6 26-8 40-2" fill="none" stroke="#c07a4a" strokeWidth="3" strokeLinecap="round" />
        <path d="M66 52l16 8-14 6zM92 56l26-2c0 16-20 20-26 2z" fill="#ffe860" stroke={LINE} strokeWidth="3" strokeLinejoin="round" />
        <circle cx="100" cy="61" r="4" fill={LINE} />
        <circle cx="72" cy="60" r="2.500" fill={LINE} />
        <path d="M88 48l34-2" stroke="#33501a" strokeWidth="7" strokeLinecap="round" />
        <path d="M70 94c18 4 34 0 48-10 2 18-10 26-24 26-12 0-20-6-24-16z" fill="#2a1408" stroke={LINE} strokeWidth="3" strokeLinejoin="round" />
        <path d="m76 96 4 11 7-10M98 94l5 11 7-15" fill="#fff6dc" />
        <circle cx="168" cy="80" r="5" fill="none" stroke="#ffd06a" strokeWidth="3" />
        {/* 左へ突き出した拳 */}
        <Swing at="108px 128px" push={-16}>
          <Limb d="M108 128C94 148 78 148 58 134" w={17} c="#7fae3e" hi="#e2ff9a" />
          <Ink>
            <path d="M40 128c4-12 22-12 26-2 4 12-2 22-14 22-10 0-16-8-12-20z" fill="#a6d458" />
          </Ink>
          <path d="M42 136h12M44 142h10" stroke="#3c5f1c" strokeWidth="3" strokeLinecap="round" />
        </Swing>
      </>
    ),
  },
  'chest-mimic': {
    motion: 'breathe',
    art: (
      <>
        <Tone id="cm-wood" c={['#b87440', '#7d4826', '#432310']} tilt />
        <Tone id="cm-side" c={['#5f3418', '#2c170a']} />
        <Tone id="cm-gold" c={['#ffeaa0', '#d29a34', '#84581a']} tilt />
        {/* 右奥の側面と、開いたふた */}
        <Ink>
          <path d="M160 142 222 126v60l-62 24z" fill="url(#cm-side)" />
          <path d="M150 104 214 88C224 54 208 20 176 16L104 20z" fill="url(#cm-side)" />
        </Ink>
        <path d="M34 100 150 96l64-10 8 40-62 20-116-6z" fill="#4a0a18" stroke={LINE} strokeWidth="3" strokeLinejoin="round" />
        <Ink>
          <path d="M26 98C14 52 38 14 82 14h70c-24 16-28 54-6 88z" fill="url(#cm-wood)" />
          <path d="M26 98C14 52 38 14 82 14h14C52 18 34 52 46 100z" fill="url(#cm-gold)" />
          <path d="M122 101c-16-38-8-72 16-87h14c-24 16-28 54-6 88z" fill="url(#cm-gold)" />
        </Ink>
        <path d="M44 70c26 2 52 2 74 0M54 42c22 2 44 2 66 0" stroke="#3c1f0e" strokeWidth="4" fill="none" />
        <path d="M62 30c18-6 38-6 56-6" fill="none" stroke="#f0b87a" strokeWidth="4" strokeLinecap="round" />
        {/* 左前をにらむ目 */}
        <path d="M44 56l28 14c-8 14-26 10-28-14zM88 70l28-14c2 22-18 30-28 14z" fill="#ffe860" stroke={LINE} strokeWidth="4" strokeLinejoin="round" />
        <path d="M54 63v10M98 66v12" stroke="#a81428" strokeWidth="6" strokeLinecap="round" />
        {/* 前へ垂れた長い舌 */}
        <Ink>
          <path className="art-tongue" style={{ transformOrigin: '110px 134px' }} d="M130 118c-20-10-50 0-60 24-8 22-38 14-52 26-14 14-6 34 12 32 28-2 58-10 72-38 8-14 24-22 36-26z" fill="#e8587a" />
        </Ink>
        <path d="M112 130c-20 4-28 22-38 32-12 12-26 14-42 22" fill="none" stroke="#9c2444" strokeWidth="4" strokeLinecap="round" />
        {/* 箱の本体 */}
        <Ink>
          <path d="M40 144l122 4v62l-110-8z" fill="url(#cm-wood)" />
          <path d="M38 138l124 6v16l-120-6z" fill="url(#cm-gold)" />
          <path d="M42 146h18l6 57-14-1zM144 148l18 1v61l-16-1z" fill="url(#cm-gold)" />
        </Ink>
        <Ink>
          <path className="art-tongue" style={{ transformOrigin: '100px 134px' }} d="M112 124c-22-6-40 6-44 24-6 22-36 18-48 28-12 14-4 28 10 26 30-4 54-12 64-38 4-12 12-18 24-22z" fill="#e8587a" />
        </Ink>
        <path d="M100 132c-16 6-18 20-28 32-10 10-24 12-38 20" fill="none" stroke="#9c2444" strokeWidth="4" strokeLinecap="round" />
        <path d="M74 178h70" stroke="#3c1f0e" strokeWidth="4" />
        {/* 上下の牙 */}
        <path d="m30 98 10 26 11-25 11 28 12-28 12 28 12-28 12 28 12-29 10 26 12-28 14 20 6-24 16 16 6-20 14 12 4-16-54 10z" fill="#fff8e0" stroke={LINE} strokeWidth="2.500" strokeLinejoin="round" />
        <path d="m122 144 10-22 10 23 10-20 10 20 14-22 8 18 14-20 6 15-42 12z" fill="#fff8e0" stroke={LINE} strokeWidth="2.500" strokeLinejoin="round" />
        <g fill="url(#cm-gold)" stroke={LINE} strokeWidth="2.500">
          <circle cx="182" cy="204" r="9" />
          <circle cx="200" cy="208" r="8" />
          <circle cx="218" cy="204" r="9" />
          <circle cx="208" cy="196" r="8" />
        </g>
      </>
    ),
  },
  gargoyle: {
    motion: 'breathe',
    art: (
      <>
        <Tone id="gg-a" c={['#c3ccd4', '#7c8792', '#424b55']} tilt />
        <Tone id="gg-w" c={['#6d7782', '#343c46']} tilt />
        <g className="art-wing" style={{ transformOrigin: '150px 104px' }}>
          <Ink>
            <path d="M138 108C126 66 132 30 156 2c4 16 10 24 22 26 22 0 44-6 58-20-6 18-6 32 0 48-14-2-22 4-24 18-12-4-22 2-26 16-12-2-22 4-28 20z" fill="url(#gg-w)" />
          </Ink>
          <path d="M156 8c-8 34-6 66 0 98M176 30c-6 26-6 48-8 72M230 14c-28 22-44 50-56 84" fill="none" stroke="#a9b4be" strokeWidth="4" strokeLinecap="round" />
        </g>
        <g className="art-tail" style={{ transformOrigin: '168px 184px' }}>
          <Limb d="M164 184c30 10 52-4 48-26" w={10} c="#5b6570" />
          <Ink>
            <path d="m202 162 12-22 10 24z" fill="#8a95a0" />
          </Ink>
        </g>
        {/* 台座 */}
        <Ink>
          <path d="M54 194h134l12 17H42z" fill="#5d5148" />
        </Ink>
        <path d="M60 199h122" stroke="#9a8a7a" strokeWidth="3" />
        {/* しゃがんだ体 */}
        <Limb d="M150 150c26 2 28 26 6 38" w={26} c="#5f6a75" />
        <Ink>
          <path d="M96 92c26-14 58 0 66 32 6 28-6 56-26 66-24 4-44-4-48-24 6-24-6-50 8-74z" fill="url(#gg-a)" />
        </Ink>
        <path d="M102 118q16 8 34 2M100 134q18 8 38 2M100 150q16 8 36 2" fill="none" stroke="#3c4550" strokeWidth="4" strokeLinecap="round" />
        <Limb d="M106 164C84 160 78 176 86 190" w={20} c="#7c8792" />
        <Ink>
          <path d="M100 186H78c-10 0-16 4-18 10h42zM164 186h-20c-8 0-14 4-16 10h38z" fill="#a4afb9" />
        </Ink>
        {/* 地をつかむ前脚 */}
        <Limb d="M112 108C86 118 72 134 66 156" w={18} c="#8a95a0" hi="#eef4f8" />
        <Ink>
          <path d="M76 150c8 8 4 18-4 20l-8 14-4-12-10 10v-13l-12 4c2-14 18-26 38-23z" fill="#a4afb9" />
        </Ink>
        {/* 角のある、左を向いたくちばし顔 */}
        <Ink>
          <path d="M118 46c4-22 22-34 48-32-14 8-20 18-20 36z" fill="#59636e" />
          <path d="M96 40C94 24 102 10 118 4c-4 14 0 24 8 34z" fill="#7d8893" />
          <path d="M72 62c4-24 30-34 54-26 24 8 32 32 22 52-10 20-36 24-52 12-10 2-24 8-38 6 4-6 2-10-6-12-4-14 8-26 20-32z" fill="url(#gg-a)" />
          <path d="M136 60l28-8-12 24z" fill="#59636e" />
        </Ink>
        <path d="M54 95c18 2 32-4 44-14" fill="none" stroke={LINE} strokeWidth="4" strokeLinecap="round" />
        <path d="m64 95 5 12 6-14M80 90l6 11 5-15" fill="#f4f0e2" stroke={LINE} strokeWidth="2" strokeLinejoin="round" />
        <path d="M76 60l26 8-20 9zM60 70l8 4-7 4z" fill="#ff6a2a" stroke={LINE} strokeWidth="3" strokeLinejoin="round" />
        <path d="M72 53l32 10" stroke="#343c46" strokeWidth="7" strokeLinecap="round" />
        <path d="M90 44c12-4 24-2 32 6" fill="none" stroke="#f0f6fa" strokeWidth="4" strokeLinecap="round" opacity=".8" />
        <path d="M130 66l-8 10 10 4M148 112l-10 6 6 10M126 166l8 6-4 10" fill="none" stroke="#2a323b" strokeWidth="3" strokeLinecap="round" />
        <path d="M134 98q8-4 12 4M92 148q-6 4-2 10" fill="none" stroke="#7d9a52" strokeWidth="6" strokeLinecap="round" />
      </>
    ),
  },
  'cursed-tome': {
    motion: 'float',
    art: (
      <>
        <Tone id="ct-cover" c={['#a03a6a', '#5a1a44', '#2a0a26']} tilt />
        <Tone id="ct-page" c={['#fff2cc', '#d9bd84']} tilt />
        <Glow id="ct-g" color="#b25cf0" x={112} y={104} r={112} opacity={0.5} />
        {/* 舞い散る頁 */}
        <g className="art-bubble">
          <Ink w={2.5}>
            <path d="m196 34 26-10 8 22-26 8zM14 40l22-6 4 20-20 6zM204 156l20 8-8 18-20-6z" fill="url(#ct-page)" />
          </Ink>
          <path d="m204 38 16-6M206 46l16-6M20 46l12-4" stroke="#8a5a6a" strokeWidth="2" />
        </g>
        <path className="flame flame-slow" d="M96 56C78 34 98 20 100-2c14 12 14 24 18 32 8-10 12-20 20-28 0 22 22 34 8 58-12 14-40 12-50-4z" fill="#8a35d8" />
        <path className="flame" d="M108 56c-8-14 4-20 8-34 10 10 20 20 12 34-6 6-16 6-20 0z" fill="#e8b8ff" />
        {/* 左前へ開いた本。奥の右頁ほど大きく見える */}
        <Ink>
          <path d="M84 60 212 40l14 118L92 190z" fill="url(#ct-cover)" />
          <path d="M84 60 18 72l8 100 66 18z" fill="url(#ct-cover)" />
          <path d="M88 66c24-16 78-26 114-20l12 104c-40-2-90 10-120 32z" fill="url(#ct-page)" />
          <path d="M86 66C66 62 42 68 26 78l8 86c18-6 42-2 58 16z" fill="url(#ct-page)" />
        </Ink>
        <path d="M86 66 93 180" stroke="#7a4a3a" strokeWidth="5" strokeLinecap="round" />
        <path d="M116 66c24-8 50-12 74-10M118 158c24-10 54-16 82-16M34 86c12-6 28-8 42-6M40 156c10-2 26 0 38 6" fill="none" stroke="#9a7a5a" strokeWidth="3" strokeDasharray="10 5" />
        {/* 左をにらむ目と、頁の裂けた口 */}
        <path d="M34 98l38 12c-4 20-34 18-38-12zM104 108l52-18c4 32-42 44-52 18z" fill="#2a0a24" stroke={LINE} strokeWidth="3" strokeLinejoin="round" />
        <circle cx="49" cy="111" r="7" fill="#ff7a2a" />
        <circle cx="122" cy="108" r="9" fill="#ff7a2a" />
        <circle cx="47" cy="111" r="3" fill="#fff2b0" />
        <circle cx="119" cy="108" r="4" fill="#fff2b0" />
        <path d="M30 88l44 14M100 98l58-20" stroke="#5a1a44" strokeWidth="8" strokeLinecap="round" />
        <path d="M42 132c30 12 84 6 122-14 2 30-38 52-76 48-26-2-42-14-46-34z" fill="#3a0a24" stroke={LINE} strokeWidth="3" strokeLinejoin="round" />
        <path d="m46 135 8 14 9-11 9 14 11-14 10 14 12-16 11 13 11-17 10 11 10-16 8 6 6-14-18 7c-32 13-68 18-97 9zM62 158l8-9 9 13 10-12 10 13 12-15 9 10 12-14 6 4c-22 18-52 24-76 10z" fill="#fff6dc" stroke={LINE} strokeWidth="1.500" strokeLinejoin="round" />
        <Ink>
          <path d="M190 40l24-4 5 22-14 4zM206 146l20-4 3 20-20 6z" fill="#e2bf6a" />
          <path d="M18 72l16-3 2 14-16 4zM24 156l16 4 1 16-15-4z" fill="#e2bf6a" />
        </Ink>
        <Limb d="M206 104c18 6 22 24 14 36" w={5} c="#a9864a" />
      </>
    ),
  },
  'curse-weaver': {
    motion: 'breathe',
    art: (
      <>
        <Tone id="cw-a" c={['#7a4aa0', '#3c1f58', '#170a26']} tilt />
        <Tone id="cw-b" c={['#a878c8', '#53307a']} tilt />
        <Glow id="cw-g" color="#c04aff" x={150} y={96} r={100} opacity={0.35} />
        {/* 背後の巣 */}
        <path d="M150-6v210M40 20l190 160M236 16 60 190M150 30l54 22 20 50-22 50-52 20-50-20-20-50 20-50zM150 58l32 14 14 32-14 30-32 12-30-12-12-30 12-32z" fill="none" stroke="#d8c4ea" strokeWidth="2" opacity=".45" />
        {/* 奥の脚 */}
        <Limb d="M150 124C176 84 200 84 216 126L226 204" w={9} c="#2c1642" />
        <Limb d="M138 126C160 70 186 56 206 84L236 160" w={9} c="#2c1642" />
        <Limb d="M108 124C92 84 74 80 62 118L56 204" w={9} c="#2c1642" />
        {/* 髑髏の模様が浮かぶ腹 */}
        <Ink w={3.5}>
          <path d="M132 124c-10-46 20-84 58-78 34 6 48 44 34 78-14 30-78 40-92 0z" fill="url(#cw-a)" />
        </Ink>
        <path d="M146 84c6-18 20-28 38-28" fill="none" stroke="#e0b8ff" strokeWidth="6" strokeLinecap="round" opacity=".7" />
        <g fill="#ff5a8a">
          <path d="M166 92c0-16 34-16 34 0 0 8-4 10-6 14l-2 8h-18l-2-8c-2-4-6-6-6-14z" />
        </g>
        <circle cx="176" cy="93" r="4.500" fill="#170a26" />
        <circle cx="190" cy="93" r="4.500" fill="#170a26" />
        <path d="M178 108v6M183 108v6M188 108v6" stroke="#170a26" strokeWidth="2" />
        <path d="M212 84l10-6M216 100l12-2M204 66l6-10M150 66l-8-8" stroke="#8a5ab0" strokeWidth="3" strokeLinecap="round" />
        {/* 頭と8つの目 */}
        <Ink w={3.5}>
          <path d="M78 122c0-24 20-38 42-34 20 4 30 20 26 40-4 18-20 28-38 26-18-2-30-14-30-32z" fill="url(#cw-b)" />
        </Ink>
        <g fill="#ff4a6a" stroke={LINE} strokeWidth="2">
          <circle cx="92" cy="118" r="8" />
          <circle cx="112" cy="114" r="9" />
          <circle cx="88" cy="102" r="4.500" />
          <circle cx="102" cy="98" r="5" />
          <circle cx="118" cy="98" r="4.500" />
          <circle cx="128" cy="108" r="4" />
        </g>
        <g fill="#fff">
          <circle cx="89" cy="115" r="2.500" />
          <circle cx="109" cy="110" r="3" />
        </g>
        <Ink>
          <path d="M88 142c-10 4-14 14-8 28 4-8 10-12 16-16zM104 148c-4 8-2 18 6 28 2-10 4-16 8-24z" fill="#f4e6c8" />
        </Ink>
        <path d="M80 168l-2 8M109 174l1 8" stroke="#8aff5a" strokeWidth="4" strokeLinecap="round" />
        {/* 手前の脚 */}
        <Limb d="M140 140C164 108 184 118 190 150L194 206" w={11} c="#4a2a6a" hi="#d8a8ff" />
        <Limb d="M122 146C132 128 150 138 150 164L146 208" w={11} c="#4a2a6a" hi="#d8a8ff" />
        {/* 糸を紡ぐ前脚 */}
        <Swing at="96px 140px" turn={-20} push={-22}>
          <Limb d="M94 138C70 96 46 84 34 112L14 168" w={11} c="#5a3480" hi="#e0b8ff" />
          <Limb d="M92 146C76 128 60 132 52 152L44 190" w={9} c="#4a2a6a" hi="#e0b8ff" />
          <g fill="none" stroke="#fff" strokeWidth="2.500" strokeLinecap="round">
            <path d="M14 168C30 160 36 172 44 190M20 152c16-2 22 8 28 24M28 132c14 0 20 12 24 26" />
          </g>
          <path d="M8 172c-6 6-4 16 6 18 10 0 14-10 8-16-4-4-10-4-14-2z" fill="#f4eaff" stroke={LINE} strokeWidth="2.500" />
          <path d="M8 182l12-6M10 176l10 10" stroke="#b08ad0" strokeWidth="2" />
        </Swing>
      </>
    ),
  },
  'soul-warden': {
    motion: 'float',
    size: 'elite',
    art: (
      <>
        <Tone id="sw-robe" c={['#3f5a80', '#1e2c4c', '#1e2c4c00']} />
        <Tone id="sw-gold" c={['#fff0b8', '#d09a38', '#7a4c18']} tilt />
        <Tone id="sw-steel" c={['#f4fbff', '#8fa8bc', '#4a5c70']} tilt />
        <Glow id="sw-g" color="#6ad8ff" x={120} y={90} r={112} opacity={0.35} />
        {/* 後ろの光輪 */}
        <circle cx="128" cy="44" r="42" fill="none" stroke="url(#sw-gold)" strokeWidth="6" />
        <path d="M128-6v-12M92 8 84-2M164 8l8-10M78 44H66M178 44h12" stroke="#e8b850" strokeWidth="5" strokeLinecap="round" />
        {/* 奥の腕と剣 */}
        <Swing at="156px 92px" turn={-80} push={-20}>
          <Limb d="M154 92c22 8 34 4 44-12" w={16} c="#2a3c60" />
          <Ink>
            <path d="M194 74 206-24l12 4 4 100z" fill="url(#sw-steel)" />
            <path d="M182 74l46 8-2 10-46-8z" fill="url(#sw-gold)" />
          </Ink>
          <path d="M209-8l-6 78" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
        </Swing>
        {/* 下へ消えていく法衣 */}
        <path d="M92 80c-18 32-26 78-24 126l18-14 12 22 18-18 14 20 16-20 14 16 10-18 18 10c0-50-10-96-36-126z" fill="url(#sw-robe)" stroke="#9ac8f0" strokeWidth="2.500" strokeLinejoin="round" />
        <Ink>
          <path d="M88 84c20-14 54-14 70 0l10 30c-14-4-22-10-26-16-10 8-28 8-38 0-6 8-14 14-26 16z" fill="url(#sw-steel)" />
          <path d="M112 98h24l4 74-16 14-16-14z" fill="#e8e0c8" />
        </Ink>
        <path d="M124 108v44M112 118h24M112 118l-5 14h10zM136 118l-5 14h10z" fill="none" stroke="#a87424" strokeWidth="3.500" strokeLinejoin="round" />
        <path d="M94 92c10-6 20-8 30-8" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".8" />
        {/* 目隠しをした仮面と頭巾 */}
        <Ink>
          <path d="M90 74C82 34 100 8 126 8c30 0 46 28 38 68-10 12-62 14-74-2z" fill="#26385c" />
          <path d="M92 42c4-14 18-20 34-16 14 4 18 20 14 36-4 12-14 20-26 20-12-2-18-10-20-20z" fill="#f2ead6" />
          <path d="M86 42l58-4 2 13-58 5z" fill="url(#sw-gold)" />
        </Ink>
        <circle cx="106" cy="47" r="4" fill="#5ae0ff" />
        <circle cx="126" cy="46" r="4" fill="#5ae0ff" />
        <path d="M108 56l-6 10 8 1M102 74q8 4 16-1" fill="none" stroke="#8a6a48" strokeWidth="3" strokeLinecap="round" />
        <path d="M100 24c8-8 22-10 34-6" fill="none" stroke="#8fb4e4" strokeWidth="4" strokeLinecap="round" />
        {/* 左へ掲げた天秤。片方の皿に魂の火 */}
        <Swing at="84px 126px" turn={-14} push={-10}>
          <g transform="translate(-14 32)">
          <Limb d="M98 98C82 112 70 104 62 82" w={16} c="#324a74" hi="#b0d0f8" />
          <Ink>
            <path d="M56 28h8v62h-8z" fill="url(#sw-gold)" />
            <path d="M8 46c16-14 32-16 52-14 20-2 34 0 46 6l-2 7c-14-6-28-6-44-5-18-1-34 3-48 13z" fill="url(#sw-gold)" />
            <circle cx="60" cy="26" r="7" fill="#5ae0ff" />
          </Ink>
          <path d="M12 52-2 92M12 52l16 40M102 42 92 70M102 42l12 28" stroke="#e8c878" strokeWidth="2.500" />
          <Ink>
            <path d="M-8 92h42c-2 14-10 20-21 20S-6 106-8 92z" fill="url(#sw-gold)" />
            <path d="M86 70h34c-2 11-8 16-17 16s-15-5-17-16z" fill="url(#sw-gold)" />
          </Ink>
          <path className="art-glow" d="M13 92C0 84 4 70 12 58c0 8 6 8 8 16 6 8 2 16-7 18z" fill="#8af0ff" stroke="#e8ffff" strokeWidth="2.500" />
          <path d="M56 84c8-4 16 0 16 8 0 8-12 10-18 4z" fill="#c8d8e8" stroke={LINE} strokeWidth="3" />
          </g>
        </Swing>
      </>
    ),
  },
  dullahan: {
    motion: 'breathe',
    size: 'elite',
    art: (
      <>
        <Tone id="dl-arm" c={['#a4b4c4', '#55636f', '#262f38']} tilt />
        <Tone id="dl-cape" c={['#a3243a', '#4c0e1c']} tilt />
        <Tone id="dl-blade" c={['#f4fbff', '#9fb4c2', '#5c707e']} tilt />
        <g className="art-cloth" style={{ transformOrigin: '150px 80px' }}>
          <Ink>
            <path d="M128 74c44-2 70 26 98 34-14 12-10 26 4 40-20-2-26 8-20 28-18-6-26 4-26 24l-60 10z" fill="url(#dl-cape)" />
          </Ink>
          <path d="M156 92c20 14 34 24 52 30M152 118c18 20 30 32 48 40" fill="none" stroke="#e0566a" strokeWidth="3" strokeLinecap="round" opacity=".6" />
        </g>
        <Limb d="M136 156 154 198" w={24} c="#3c4854" />
        <Limb d="M106 156 88 198" w={24} c="#5c6b78" />
        <Ink>
          <path d="M104 190H80c-12 4-20 10-22 21h48zM168 190h-24c-10 4-18 10-20 21h48z" fill="url(#dl-arm)" />
          <path d="M74 166l28-6 4 16-26 6zM132 160l26 6-6 16-24-6z" fill="#8a9aa8" />
        </Ink>
        {/* 鎧の胴 */}
        <Ink>
          <path d="M88 76c20-10 48-10 64 0 10 26 6 54-2 80-20 8-42 8-60 0-10-26-14-54-2-80z" fill="url(#dl-arm)" />
          <path d="M86 146h68l10 28-20-4-22 8-22-8-22 4z" fill="#46525e" />
        </Ink>
        <path d="M108 76c-6 28-6 52 0 78M88 104c20 8 42 8 64 0M88 126c20 8 40 8 62 0" fill="none" stroke="#1e2730" strokeWidth="4" />
        <path d="M94 84c-6 16-6 34-2 52" fill="none" stroke="#e8f4ff" strokeWidth="4" strokeLinecap="round" opacity=".8" />
        <path d="M118 88l11 14-11 16-11-16z" fill="#6ff0ff" stroke={LINE} strokeWidth="3" />
        {/* 奥の腕で抱えた、自分の首 */}
        <Limb d="M150 92c26 10 30 34 14 46" w={20} c="#46525e" />
        <Ink>
          <path d="M126 120c2-20 20-28 38-24 18 4 24 18 22 36l-10 18-36 2-18-14z" fill="url(#dl-arm)" />
          <path d="M150 96c6-18 24-22 40-14-10 2-16 10-18 22z" fill="#c23a4c" />
        </Ink>
        <path d="M122 124l22-3v8l-22 3z" fill={LINE} />
        <path d="M126 126h13" stroke="#6ff0ff" strokeWidth="4" strokeLinecap="round" />
        <path d="M128 138v8M136 138v10M144 137v10" stroke={LINE} strokeWidth="3" strokeLinecap="round" />
        <Limb d="M176 150c-14 10-28 8-40 2" w={11} c="#5c6b78" />
        {/* 首のかわりに燃える青い炎。左へなびく */}
        <Glow id="dl-g" color="#4fd8ff" x={116} y={42} r={64} opacity={0.6} />
        <path className="flame flame-slow" d="M96 72C74 52 88 34 76 10c18 8 28 20 32 30 4-14 10-24 22-34-2 22 22 38 14 62-10 12-38 14-48 4z" fill="#1f8fd0" />
        <path className="flame" d="M104 70c-12-14-2-24-6-40 14 10 20 20 22 28 4-6 6-10 12-14-2 12 6 20-2 28-8 6-20 6-26-2z" fill="#6fe4ff" />
        <path d="M110 68c-4-8 2-14 4-22 8 8 12 16 8 24-4 2-10 2-12-2z" fill="#f0ffff" />
        <Ink>
          <path d="M90 76c18-8 42-8 58 0l-4 10c-16-6-34-6-50 0z" fill="#8a9aa8" />
          <path d="M136 80c18-6 36 4 38 22l-26 4z" fill="#6d7d8b" />
          <path d="m160 82 16-20 0 26z" fill="#a4b4c4" />
        </Ink>
        {/* 左へ振り下ろす大剣 */}
        <Swing at="98px 90px" turn={-45}>
          <Ink>
            <path d="M62 126 4 30l4-18 14 10 58 92z" fill="url(#dl-blade)" />
          </Ink>
          <path d="M14 26 68 114" stroke="#5c707e" strokeWidth="4" />
          <path d="M48 134 92 108" stroke={LINE} strokeWidth="15" strokeLinecap="round" />
          <path d="M48 134 92 108" stroke="#d29a34" strokeWidth="9" strokeLinecap="round" />
          <Limb d="M74 126 90 150" w={8} c="#6b1a28" />
          <Limb d="M98 90C80 100 76 118 80 134" w={21} c="#6d7d8b" hi="#e8f4ff" />
          <Ink>
            <path d="M84 74c-22 0-32 14-30 32l34 2c8-10 8-24-4-34z" fill="url(#dl-arm)" />
            <path d="m66 80-18-18 28 10z" fill="#a4b4c4" />
            <path d="M72 128c8-8 24-4 24 6 0 11-16 16-24 8z" fill="#8a9aa8" />
          </Ink>
        </Swing>
      </>
    ),
  },
  lich: {
    motion: 'float',
    size: 'elite',
    art: (
      <>
        <Tone id="li-robe" c={['#7a55b0', '#40266a', '#1a0e30']} tilt />
        <Tone id="li-robe2" c={['#2b1848', '#150a26']} />
        <Tone id="li-gold" c={['#ffeaa0', '#c98d28']} tilt />
        <Glow id="li-g" color="#5ff08a" x={48} y={50} r={74} opacity={0.75} />
        {/* 裾が風に散る長衣 */}
        <g className="art-cloth" style={{ transformOrigin: '130px 90px' }}>
          <Ink>
            <path d="M108 78c42-10 74 14 82 54 6 28 18 48 40 62-18-2-28 2-34 14-12-10-22-10-32 2-10-12-22-12-34 0-10-12-22-12-36-2 12-42 4-88 14-130z" fill="url(#li-robe)" />
            <path d="M112 90c-6 40-4 80-14 116 12-6 20-6 28 2 4-40 4-80-2-118z" fill="url(#li-robe2)" />
          </Ink>
          <path d="M146 96c14 30 18 62 36 94M134 100c6 34 8 64 16 94" fill="none" stroke="#a884d8" strokeWidth="3" strokeLinecap="round" opacity=".6" />
        </g>
        <path d="M108 120q12 6 22 0M106 134q12 6 24 0M106 148q12 6 24 0" fill="none" stroke="#dfe6cc" strokeWidth="5" strokeLinecap="round" />
        {/* 奥の手から立ち昇る魂 */}
        <Limb d="M154 104c24 6 36-4 44-20" w={20} c="#35205a" />
        <path d="M196 88l4-16M202 90l12-12M204 94l14-2" stroke={LINE} strokeWidth="9" strokeLinecap="round" />
        <path d="M196 88l4-16M202 90l12-12M204 94l14-2" stroke="#e6ead0" strokeWidth="5" strokeLinecap="round" />
        <g className="art-bubble" fill="#5ff08a" stroke="#d8ffe4" strokeWidth="2">
          <path d="M212 58c-10-6-6-18 2-26 0 8 10 12 8 20-2 6-6 8-10 6zM190 48c-6-4-4-12 2-18 0 6 6 8 6 14-2 4-4 6-8 4zM226 32c-4-4-2-10 2-14 0 6 4 6 4 10s-4 6-6 4z" />
        </g>
        {/* 頭巾をかぶった髑髏と、いびつな王冠 */}
        <Ink>
          <path d="M94 38C104 6 150-2 170 28c16 26 12 56-4 72-24 6-48 2-62-12 16-14 6-32-10-50z" fill="url(#li-robe)" />
        </Ink>
        <Skull x={118} y={56} size={0.98} bone="#eef0d8" shade="#a9b48c" eye="#5ff08a" />
        <Ink>
          <path d="M84 40 74 6l18 14 8-22 16 20 16-22 8 22 20-10-6 36c-22-10-48-12-70-4z" fill="url(#li-gold)" />
        </Ink>
        <circle cx="106" cy="32" r="6" fill="#e0405a" stroke={LINE} strokeWidth="2.500" />
        <circle cx="132" cy="33" r="4" fill="#5ff08a" stroke={LINE} strokeWidth="2" />
        <Ink>
          <path d="M96 90c18 10 46 12 66 0l8 16c-26 12-54 12-78 0z" fill="url(#li-gold)" />
        </Ink>
        {/* 左へ掲げた杖 */}
        <Swing at="112px 104px" turn={-22} push={-10}>
          <Limb d="M76 212 48 72" w={8} c="#7d5434" hi="#dcae7a" />
          <Limb d="M50 80C24 76 18 48 34 28M48 78c22-8 26-32 10-52" w={7} c="#7d5434" hi="#dcae7a" />
          <circle cx="44" cy="50" r="17" fill="#2fc864" stroke={LINE} strokeWidth="3" />
          <circle cx="40" cy="45" r="8" fill="#d8ffe4" />
          <Limb d="M112 104C92 112 80 120 64 122" w={22} c="#57398a" hi="#cbb0f0" />
          <Ink>
            <path d="M82 104c-10 8-12 24-4 36l14-2c-4-12-2-22 6-32z" fill="url(#li-gold)" />
          </Ink>
          <path d="M66 114H52M68 122H52M68 130l-14 1" stroke={LINE} strokeWidth="10" strokeLinecap="round" />
          <path d="M66 114H52M68 122H52M68 130l-14 1" stroke="#eef0d8" strokeWidth="6" strokeLinecap="round" />
        </Swing>
      </>
    ),
  },
  'ancient-dragon': {
    motion: 'breathe',
    size: 'boss',
    art: (
      <>
        <Tone id="ad-a" c={['#ff7a4a', '#c22a24', '#5c0d16']} tilt />
        <Tone id="ad-wing" c={['#a82a2a', '#4c0f1a', '#26070e']} tilt />
        <Tone id="ad-belly" c={['#ffe0a0', '#d98a3e']} />
        <Tone id="ad-horn" c={['#fff2cc', '#b08a54']} tilt />
        <Glow id="ad-g" color="#ff7a2a" x={64} y={92} r={110} opacity={0.6} />
        {/* 奥の翼と尾 */}
        <g className="art-wing" style={{ transformOrigin: '176px 118px' }}>
          <Ink w={4}>
            <path d="M160 124C132 78 128 34 150-6c8 20 20 30 38 34-8 16-6 30 4 44-12 10-16 28-14 50z" fill="#3a0c14" />
          </Ink>
        </g>
        <g className="art-tail" style={{ transformOrigin: '240px 200px' }}>
          <Limb d="M232 206c42 14 76 0 72-30-2-18-18-20-22-8" w={20} c="#9c2020" hi="#ff9a7a" />
          <Ink>
            <path d="m268 176 12-28 18 22z" fill="url(#ad-horn)" />
          </Ink>
        </g>
        {/* 奥の後ろ脚・胴 */}
        <Limb d="M230 186c10 14 10 24 4 38" w={26} c="#7a1a1c" />
        <Ink w={4}>
          <path d="M132 142c26-32 88-36 118 2 20 28 14 62-10 80-34 10-72 8-98-8-18-22-22-48-10-74z" fill="url(#ad-a)" />
        </Ink>
        <path d="M134 152c-10 24-4 48 14 62 20 6 38 6 54 2-28-8-46-30-48-66z" fill="url(#ad-belly)" stroke={LINE} strokeWidth="3" />
        <path d="M130 168l24 0M132 182l28 0M138 196l30-2M148 209l34-4" stroke="#a8622a" strokeWidth="3.500" strokeLinecap="round" />
        {/* 手前の翼 */}
        <g className="art-wing art-late" style={{ transformOrigin: '212px 132px' }}>
          <Ink w={4}>
            <path d="M196 140C186 86 204 38 240 0c4 20 14 30 28 34 20 2 36-4 50-16-6 20-6 36 0 54-16-2-26 6-28 22-16-4-26 4-30 20-14-4-24 4-30 26z" fill="url(#ad-wing)" />
          </Ink>
          <path d="M240 6c-20 40-28 82-30 130M268 38c-20 32-34 62-46 98M314 24c-34 30-62 64-86 112" fill="none" stroke="#e05a44" strokeWidth="6" strokeLinecap="round" />
          <Ink>
            <path d="m240 6-10-12 20 4z" fill="url(#ad-horn)" />
          </Ink>
        </g>
        {/* 首。背に沿ってとげが並ぶ */}
        <Ink>
          <path d="m122 62 28-18-8 28zM140 84l30-10-14 26zM148 110l32-2-22 20z" fill="url(#ad-horn)" />
        </Ink>
        <Limb d="M168 160C134 140 162 104 126 82" w={44} c="#c22a24" hi="#ffb08a" />
        <path d="M144 162c-20-22 0-44-24-62" fill="none" stroke="#f0b466" strokeWidth="14" strokeLinecap="round" />
        <path d="M118 106l14-2M124 120l14 0M126 136l14 2M132 152l14 0" stroke="#a8622a" strokeWidth="3" strokeLinecap="round" />
        {/* 手前の脚 */}
        <Limb d="M206 190c18 6 16 18 0 29" w={32} c="#b0261f" hi="#ffa080" />
        <Limb d="M150 184c-22 4-30 16-34 38" w={24} c="#c22a24" hi="#ffb08a" />
        <Ink w={4}>
          <path d="M216 224h-38c-10 2-16 8-18 17h58zM128 224h-26c-14 2-24 8-26 17h54z" fill="url(#ad-a)" />
          <path d="m76 241-12-1 14-12zM92 241l-8 0 8-12zM160 241l-10-1 12-11zM178 241h-8l8-12z" fill="#fff6dc" />
        </Ink>
        {/* 左へ牙をむく頭 */}
        <path d="M16 78 100 70 44 118z" fill="#4a0a10" />
        <path className="flame" d="M4 112c10-16 24-10 32-24 6 8 20 2 30-10 0 18-14 24-24 24-8 12-24 4-38 10z" fill="#ffb02e" />
        <Ink w={4}>
          <path d="M22 108c28 26 78 26 116 2 12-12 8-30-4-34L86 92z" fill="#9c2020" />
          <path d="M134 32C104 20 60 34 6 60l4 20 84 10c26 10 50 2 60-18 6-18-2-34-20-40z" fill="url(#ad-a)" />
          <path d="M116 32C122 6 152-8 188 0c-20 8-34 20-38 42zM96 32C92 12 104 0 124-4c-6 14-2 24 6 34z" fill="url(#ad-horn)" />
          <path d="M136 72l38 4-26 20zM138 58l40-10-18 28z" fill="#8c1c1e" />
          <path d="m62 40 4-14 12 9zM44 48l2-12 12 6z" fill="url(#ad-horn)" />
        </Ink>
        <path d="m10 78 8 18 10-17 9 18 11-17 9 16 10-15 8 13 8-14 8 10 6-10zM28 110l10-15 9 17 11-15 9 15 11-13 9 11 10-10 8 6-22 14z" fill="#fff8e0" stroke={LINE} strokeWidth="2.500" strokeLinejoin="round" />
        <path d="M28 58c28-14 58-22 90-16" fill="none" stroke="#ffd0b0" strokeWidth="5" strokeLinecap="round" opacity=".85" />
        <path d="M76 52l34 9-28 12z" fill="#ffe85a" stroke={LINE} strokeWidth="3.500" strokeLinejoin="round" />
        <path d="M88 54v14" stroke={LINE} strokeWidth="5" strokeLinecap="round" />
        <path d="M70 46l44 11" stroke="#5c0d16" strokeWidth="8" strokeLinecap="round" />
        <path d="M18 64l7-3M31 58l5-2" stroke={LINE} strokeWidth="5" strokeLinecap="round" />
        <g fill="none" stroke="#6e1218" strokeWidth="3.500" strokeLinecap="round" opacity=".75">
          <path d="M196 156q10 4 12 14M216 152q10 6 10 16M196 180q8 4 8 12M232 172q6 8 2 16M176 156q8 4 8 12" />
        </g>
      </>
    ),
  },
  'gate-golem': {
    motion: 'breathe',
    size: 'boss',
    art: (
      <>
        <Tone id="gg-a" c={['#b9b3a4', '#6f6a62', '#2e2c30']} tilt />
        <Tone id="gg-b" c={['#96907f', '#544f4c', '#242228']} tilt />
        <Glow id="gg-g" color="#4fe0c8" x={156} y={112} r={140} opacity={0.35} />
        {/* 奥の腕 */}
        <Limb d="M226 84c38 6 50 34 46 68" w={36} c="#4a4644" hi="#c8c2b2" />
        <Ink w={4}>
          <path d="M244 142l50-4 14 26-8 38-46 6-18-28z" fill="url(#gg-b)" />
        </Ink>
        <path d="M254 176v26M272 174v28M288 170v28" stroke="#1c1a20" strokeWidth="4" />
        {/* 脚 */}
        <Ink w={4}>
          <path d="M188 176l44 2 8 34 16 26h-66l-8-30z" fill="url(#gg-b)" />
          <path d="M112 178h52l4 34 6 26h-76l8-30z" fill="url(#gg-a)" />
        </Ink>
        <path d="M112 212h54M192 212h44" stroke="#242228" strokeWidth="4" />
        {/* 積み石の胴 */}
        <Ink w={4}>
          <path d="M104 78l50-28 66 4 36 34-8 62-42 34-78-2-34-40z" fill="url(#gg-a)" />
        </Ink>
        <path d="M100 116l46 6 14-34 46 4 46 18M146 122l8 60M206 92l-8 40 42 14M198 132l-48 8" fill="none" stroke="#2a282c" strokeWidth="5" strokeLinejoin="round" />
        <path d="M112 82l44-24 56 2" fill="none" stroke="#f0ead8" strokeWidth="6" strokeLinecap="round" opacity=".75" />
        {/* 胸に埋まった封印の石 */}
        <path className="art-glow" d="M170 100l20 16-6 26-28 2-10-24z" fill="#5ff0d8" stroke={LINE} strokeWidth="4" strokeLinejoin="round" />
        <path d="M170 108v28M158 120l24 6" stroke="#d8fff8" strokeWidth="4" strokeLinecap="round" />
        {/* 苔と、扉だった頃の飾り */}
        <g fill="#5f9a4c">
          <path d="M150 52c12-10 40-10 70 0-6 12-18 6-26 14-10-8-28 2-44-14zM232 92c10-2 20 2 24 10-4 12-20 10-24-10zM106 172c10-8 30-6 46 2-10 10-32 12-46-2z" />
        </g>
        <path d="M212 160a14 14 0 1 0 20-4" fill="none" stroke={LINE} strokeWidth="10" />
        <path d="M212 160a14 14 0 1 0 20-4" fill="none" stroke="#d8a23c" strokeWidth="5" />
        {/* 低く据わった頭 */}
        <Ink w={4}>
          <path d="M84 48l24-30 48-4 20 26-6 40-44 14-38-16z" fill="url(#gg-a)" />
          <path d="M82 50l56-6 32 8-4 14-44-4-36 4z" fill="#3a373a" />
          <path d="M108 18l-4-22 18 14zM144 14l8-20 10 24z" fill="url(#gg-b)" />
        </Ink>
        <path d="M94 57h16M124 55h20" stroke="#5ff0d8" strokeWidth="9" strokeLinecap="round" />
        <path d="M94 57h16M124 55h20" stroke="#eafffb" strokeWidth="3" strokeLinecap="round" />
        <path d="M94 76l12 6 14-4 14 6 16-8" fill="none" stroke="#242228" strokeWidth="5" strokeLinejoin="round" />
        <path d="M100 28l12-10 36-3" fill="none" stroke="#f4eedc" strokeWidth="5" strokeLinecap="round" opacity=".8" />
        {/* 手前の巨大な拳 */}
        <Swing at="112px 96px" turn={-20} push={-30}>
          <Limb d="M112 98C78 104 62 126 56 150" w={42} c="#77716a" hi="#eee6d2" />
          <Ink w={4}>
            <path d="M22 142l60-10 18 28-4 44-58 10-28-28z" fill="url(#gg-a)" />
          </Ink>
          <path d="M26 176v26M46 176v34M66 172v36" stroke="#2a282c" strokeWidth="5" />
          <path d="M28 150l48-9" stroke="#f4eedc" strokeWidth="5" strokeLinecap="round" opacity=".8" />
          <path className="art-glow" d="M34 160h46" stroke="#5ff0d8" strokeWidth="4" strokeLinecap="round" />
        </Swing>
        <g fill="#8a857a" stroke={LINE} strokeWidth="2">
          <path d="M12 236l10-10 12 8-4 8zM280 236l8-8 12 4 2 8z" />
        </g>
      </>
    ),
  },
  minotaur: {
    motion: 'breathe',
    size: 'boss',
    art: (
      <>
        <Tone id="mn-a" c={['#c98558', '#84492e', '#3c1c12']} tilt />
        <Tone id="mn-steel" c={['#f8fcff', '#9fb0bc', '#4f5f6b']} tilt />
        <Tone id="mn-horn" c={['#fffbe6', '#cfb888', '#6e5638']} tilt />
        <Glow id="mn-g" color="#ff5a2a" x={96} y={92} r={110} opacity={0.35} />
        {/* 肩の後ろに担いだ両刃の戦斧 */}
        <Swing at="160px 120px" turn={-100} push={-26}>
          <Limb d="M146 156 262 28" w={11} c="#6d4a2c" hi="#d8a870" />
          <Ink w={4}>
            <path d="M238 42C212 32 204 12 210-8c20 12 38 10 52 0z" fill="url(#mn-steel)" />
            <path d="M260 60c8 28 26 40 52 40-14-18-14-38-4-56z" fill="url(#mn-steel)" />
            <path d="m228 48 30-34 16 14-30 36z" fill="#8a6a3a" />
          </Ink>
          <path d="M214-4c0 14 10 26 26 36M306 94c-16-4-28-16-34-34" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
        </Swing>
        <g className="art-tail" style={{ transformOrigin: '240px 160px' }}>
          <Limb d="M236 162c30 0 32 26 48 40" w={7} c="#6a3822" />
          <Ink>
            <path d="M276 196c12-2 20 8 20 24-12-2-22-10-20-24z" fill="#2c140c" />
          </Ink>
        </g>
        {/* 蹄のある脚 */}
        <Limb d="M214 172c26 12 0 24 14 46" w={32} c="#6a3822" />
        <Limb d="M160 176c-30 10-8 26-28 42" w={34} c="#84492e" hi="#eab088" />
        <Ink w={4}>
          <path d="M212 224h34l6 17h-48zM112 224h36l4 17h-50z" fill="#1f120e" />
        </Ink>
        <path d="M130 226v14M230 226v14" stroke="#6b5a50" strokeWidth="3" />
        {/* 前かがみの巨大な上半身 */}
        <Ink w={4}>
          <path d="M126 92c22-38 82-46 114-16 26 26 24 66 2 100-28 14-62 16-88 4-26-22-38-54-28-88z" fill="url(#mn-a)" />
          <path d="M150 164c28 12 62 12 92-2l8 44-22-8-14 16-18-14-16 16-14-18-20 6z" fill="#7a1f22" />
          <path d="M148 158c30 12 64 12 96-2l2 16c-32 14-66 14-96 2z" fill="#4a2f1c" />
          <path d="M176 158h26v26h-26z" fill="#d8a23c" />
        </Ink>
        <path d="M184 166h10v10h-10z" fill={LINE} />
        <path d="M150 118c16 14 38 12 48-2 12 10 24 8 34-2M196 122v30M172 142h14M206 142h14" fill="none" stroke="#3c1c12" strokeWidth="5" strokeLinecap="round" />
        <path d="M152 66c22-18 56-18 78 0" fill="none" stroke="#ffd2ae" strokeWidth="6" strokeLinecap="round" opacity=".8" />
        <path d="M190 84l22 14M194 100l14-18" stroke="#f0b898" strokeWidth="4" strokeLinecap="round" />
        {/* 斧の柄を握る奥の腕 */}
        <Limb d="M236 96c26 14 22 40-6 48-18 4-32 2-44-4" w={30} c="#7a4229" hi="#eab088" />
        {/* 低く構え、左へ突き出した角の頭 */}
        <Ink w={4}>
          <path d="M150 54c26-10 40 4 42 26-8 24-30 38-52 40z" fill="#2c140c" />
          <path d="M120 44C126 14 112-4 84-6 62-6 46 6 38 24c22-10 44-4 54 26z" fill="url(#mn-horn)" />
          <path d="M156 52c14-20 34-24 48-14-4 8-14 16-30 22z" fill="#6a3822" />
          <path d="M94 46c26-14 60-6 70 22 8 26-8 48-34 56-8 14-30 22-50 16-20-4-28-20-20-36 6-10 14-12 16-24 0-16 6-26 18-34z" fill="url(#mn-a)" />
          <path d="M136 50C146 22 138 2 112-12c34-4 60 14 60 42-2 12-8 20-16 28z" fill="url(#mn-horn)" />
          <path d="M84 96c-18-4-30 8-30 24 2 18 22 24 40 20 14-4 20-16 16-28-4-10-14-14-26-16z" fill="#d8a27c" />
        </Ink>
        <path d="M52 14c16-10 32-10 46 6M130-4c18 4 28 16 28 34" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".85" />
        <path d="M64 110l8 5M88 110l8-3" stroke={LINE} strokeWidth="8" strokeLinecap="round" />
        <path d="M66 118c-6 18 16 24 20 4" fill="none" stroke={LINE} strokeWidth="9" />
        <path d="M66 118c-6 18 16 24 20 4" fill="none" stroke="#ffcf5a" strokeWidth="5" />
        <path d="M62 132c14 6 28 4 40-6" fill="none" stroke={LINE} strokeWidth="4" strokeLinecap="round" />
        <path d="M82 68l16 9-14 8zM112 78l28-8c0 18-22 24-28 8z" fill="#ff5a2a" stroke={LINE} strokeWidth="3" strokeLinejoin="round" />
        <circle cx="120" cy="79" r="3.500" fill="#fff2b0" />
        <path d="M78 60l22 12M108 70l36-10" stroke="#2c140c" strokeWidth="9" strokeLinecap="round" />
        <path d="M104 44c8 8 20 10 30 4-4 12-20 18-30-4z" fill="#2c140c" />
        {/* 荒い鼻息 */}
        <g className="art-bubble" fill="#ffe8d8" opacity=".75">
          <circle cx="40" cy="128" r="9" />
          <circle cx="26" cy="138" r="7" />
          <circle cx="14" cy="132" r="5" />
        </g>
        {/* 地を打つ手前の拳 */}
        <Swing at="150px 104px" turn={22}>
          <Limb d="M150 104C120 136 104 150 84 176" w={34} c="#9c5a38" hi="#ffcfa8" />
          <Ink w={4}>
            <path d="M80 152l32 24-12 16-34-24z" fill="#d8a23c" />
            <path d="M60 172c10-10 34-2 34 14 0 16-22 24-36 14-10-8-8-20 2-28z" fill="#b87048" />
          </Ink>
          <path d="M54 188h18M58 196h16" stroke="#3c1c12" strokeWidth="4" strokeLinecap="round" />
        </Swing>
      </>
    ),
  },
}
