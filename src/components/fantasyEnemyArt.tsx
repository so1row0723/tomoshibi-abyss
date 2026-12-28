import { type EnemyLook, Glow, Ink, LINE, Limb, Tone, Swing } from './artParts'

/** 羽根の束。(0,0) が付け根で、右上へ広がる。向きは transform で変える */
function Wing({ fill, shade, transform }: { fill: string; shade: string; transform: string }) {
  return (
    <g transform={transform}>
      <Ink>
        <path
          d="M0 0C-6-40 20-76 66-92c24-8 44-6 62-16-2 16-10 26-22 32 8 0 14-2 20-6-4 16-14 24-28 28 8 2 14 0 20-2-6 14-18 20-32 22 6 2 10 2 16 2-10 12-24 16-40 16C46-4 22 8 0 0z"
          fill={fill}
        />
      </Ink>
      <path d="M12-16C18-46 44-68 98-78M22-10C34-34 58-46 92-52M32-6C46-20 62-28 84-30" fill="none" stroke={shade} strokeWidth="4" strokeLinecap="round" />
    </g>
  )
}

/** ファンタジー世界の敵の絵。キーは data/enemies/fantasy.ts の id。通常は 240×220、ボスは 320×250 に描く */
export const FANTASY_ENEMY_ART: Record<string, EnemyLook> = {
  'horned-rabbit': {
    motion: 'breathe',
    art: (
      <>
        <Tone id="hr-a" c={['#fffaf0', '#e6cfae', '#a98260']} tilt />
        <Tone id="hr-horn" c={['#fff4b0', '#f0b030', '#a86a14']} tilt />
        <circle cx="206" cy="152" r="19" fill="#fffdf6" stroke={LINE} strokeWidth="3" />
        <path d="M200 142q10 2 14 10" fill="none" stroke="#d8c4a8" strokeWidth="3" strokeLinecap="round" />
        {/* 後ろへなびく長い耳 */}
        <Ink>
          <path d="M112 74C128 38 168 14 206 22c-8 30-44 56-80 66z" fill="#c9a884" />
        </Ink>
        {/* 今にも跳びかかる低い体 */}
        <Ink>
          <path d="M92 118c26-24 84-26 106 10 14 26 8 56-12 72H112c-20-12-32-50-20-82z" fill="url(#hr-a)" />
        </Ink>
        <Limb d="M108 158 88 200" w={15} c="#c9a884" />
        <Limb d="M126 160 116 200" w={17} c="#ead6ba" />
        <Ink>
          <path d="M138 176c-2-32 22-48 44-38 22 12 22 44 6 62h-54c-10 0-14 10-10 11h66c10-2 14-18 8-28" fill="url(#hr-a)" />
          <path d="M96 194H80c-10 2-16 8-16 17h34zM126 194h-18c-10 2-16 8-16 17h36z" fill="#fffaf0" />
          <path d="M150 196h-24c-14 2-20 8-20 15h70z" fill="#fffaf0" />
        </Ink>
        <path d="M148 172c4-14 14-20 26-18" fill="none" stroke="#8a6848" strokeWidth="4" strokeLinecap="round" />
        <Ink>
          <path d="M84 118c10 6 32 8 44-4 4 18-2 32-16 42-6-8-10-8-14 0-12-8-18-22-14-38z" fill="#fffdf6" />
        </Ink>
        {/* 左を向いた頭と、突き出した角 */}
        <Ink>
          <path d="M52 62 4 14l66 26z" fill="url(#hr-horn)" />
          <path d="M44 92c-6-28 20-50 50-46 30 2 46 28 38 52-8 24-40 32-64 24-12-2-28-14-24-30z" fill="url(#hr-a)" />
          <path d="M96 58C104 22 138-6 176-8c0 32-26 62-60 80z" fill="url(#hr-a)" />
        </Ink>
        <path d="M108 58c10-26 32-46 56-54-4 24-24 46-50 60z" fill="#f09a98" />
        <path d="m22 24-2 9M36 32l-4 13M52 40l-6 16" stroke="#a86a14" strokeWidth="4" strokeLinecap="round" />
        <path d="M56 60c10-8 22-10 34-6" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
        <path d="M70 76l28 4c-2 18-26 16-28-4z" fill="#e0304a" stroke={LINE} strokeWidth="3" strokeLinejoin="round" />
        <circle cx="80" cy="82" r="3.500" fill="#fff" />
        <path d="M66 68l34 8" stroke="#6b4a30" strokeWidth="6" strokeLinecap="round" />
        <path d="M40 90l12-2-4 9z" fill="#e0607a" stroke={LINE} strokeWidth="2.500" strokeLinejoin="round" />
        <path d="M50 98c4 10 14 12 22 8" fill="none" stroke={LINE} strokeWidth="3" strokeLinecap="round" />
        <path d="M53 102v10h8v-8" fill="#fff" stroke={LINE} strokeWidth="2.500" strokeLinejoin="round" />
        <path d="M78 100l18 4M78 106l14 8" stroke="#8a6848" strokeWidth="2.500" strokeLinecap="round" />
      </>
    ),
  },
  'light-wisp': {
    motion: 'float',
    art: (
      <>
        <Tone id="lw-a" c={['#fffbe0', '#ffd24a', '#f0862a']} tilt />
        <Tone id="lw-w" c={['#ffffff', '#8fe0ff', '#4aa8ec']} tilt />
        <Glow id="lw-g" color="#ffd84a" x={110} y={104} r={112} opacity={0.8} />
        {/* 後ろへ流れる光の尾と羽 */}
        <g className="art-wing" style={{ transformOrigin: '130px 90px' }}>
          <Ink w={2.5}>
            <path d="M126 88C142 34 186 6 226 16c4 36-34 72-88 86z" fill="url(#lw-w)" opacity=".92" />
            <path d="M134 108c44-14 80 4 86 34-28 18-66 6-90-18z" fill="url(#lw-w)" opacity=".92" />
          </Ink>
          <path d="M136 88c20-32 48-54 80-64M142 112c26-4 48 6 68 26" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
        </g>
        <Ink>
          <path className="flame flame-slow" d="M60 102C56 62 96 60 108 14c20 18 22 34 20 46 12-6 20-14 26-26 12 36 24 66 6 100 10 0 18-4 26-12-2 34-34 64-70 62-34 0-54-34-56-82z" fill="url(#lw-a)" />
        </Ink>
        <path d="M76 110c0-24 20-32 34-52 6 16 26 24 30 48 2 28-14 50-34 50-18 0-30-20-30-46z" fill="#fff8c8" />
        {/* 左を向いた、いたずらな顔 */}
        <path d="M74 98l22 6c-2 18-20 14-22-6zM108 104l24-8c2 22-20 28-24 8z" fill="#5a2a08" />
        <circle cx="82" cy="103" r="3.500" fill="#8ff0ff" />
        <circle cx="115" cy="105" r="4" fill="#8ff0ff" />
        <path d="M70 90l26 8M106 98l28-10" stroke="#c0641a" strokeWidth="5" strokeLinecap="round" />
        <path d="M78 128c12 6 24 4 34-4-2 16-28 22-34 4z" fill="#5a2a08" />
        {/* 左へ伸ばした、光を集める手 */}
        <Swing at="70px 124px" push={-24}>
          <Limb d="M70 124C50 132 42 124 34 112" w={9} c="#ffc040" />
          <circle className="art-glow" cx="26" cy="98" r="17" fill="#fff6b0" opacity=".7" />
          <circle cx="26" cy="98" r="9" fill="#fff" stroke="#ffb02e" strokeWidth="3" />
        </Swing>
        <Limb d="M122 154c12 10 14 18 26 20" w={8} c="#ffb02e" />
        <path className="art-spark" d="m44 40 5 12 12 5-12 5-5 12-5-12-12-5 12-5zM194 164l4 9 9 4-9 4-4 9-4-9-9-4 9-4zM62 172l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#fff" />
      </>
    ),
  },
  'dark-apprentice': {
    motion: 'breathe',
    art: (
      <>
        <Tone id="da-robe" c={['#8a6ad8', '#4d3796', '#231652']} tilt />
        <Tone id="da-hat" c={['#7a5cc8', '#33226e']} tilt />
        <Glow id="da-g" color="#c05aff" x={34} y={84} r={64} opacity={0.85} />
        {/* 奥の手に開いた魔導書 */}
        <Limb d="M142 112c24 8 34 16 38 28" w={19} c="#36246e" />
        <Ink>
          <path d="M160 146 196 132l28 12-34 18z" fill="#fff2cc" />
          <path d="M160 146l30 16 34-18v9l-34 20-30-18z" fill="#a02a5a" />
        </Ink>
        <path d="M174 146l18-7M196 154l18-9" stroke="#8a5a6a" strokeWidth="2.500" />
        {/* だぶだぶのローブ */}
        <Ink>
          <path d="M96 100c22-10 46-6 56 12 12 28 16 62 30 98H60c14-32 20-74 36-110z" fill="url(#da-robe)" />
          <path d="M60 210c2-6 5-12 7-18l106-2 8 20z" fill="#e0b0ff" />
          <path d="M84 206H62c-8 0-12 2-12 6h34zM132 206h-24c-8 0-14 2-14 6h40z" fill="#4a2c1c" />
        </Ink>
        <path d="M104 112C92 140 88 164 82 186M144 122c8 24 10 42 16 64" fill="none" stroke="#c0a4ff" strokeWidth="3" strokeLinecap="round" opacity=".6" />
        <path d="M88 150c22 8 46 8 68 0" fill="none" stroke={LINE} strokeWidth="12" />
        <path d="M88 150c22 8 46 8 68 0" fill="none" stroke="#d8a23c" strokeWidth="7" />
        <path d="M120 164l4 9 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z" fill="#ffd35c" />
        {/* 影に沈んだ左向きの顔と、折れたとんがり帽子 */}
        <Ink>
          <path d="M72 72c0-20 16-32 38-32 26 0 42 16 40 40-2 24-22 36-44 34-20 0-30-10-32-22l-10-6z" fill="#160c30" />
        </Ink>
        <path d="M74 78l16 5c-2 12-14 10-16-5zM98 84l22-5c0 16-18 20-22 5z" fill="#ffe05a" />
        <circle cx="82" cy="84" r="2.500" fill={LINE} />
        <circle cx="106" cy="85" r="3" fill={LINE} />
        <Ink>
          <path d="M44 72c30-4 48-16 58-34 6-22 26-40 58-40 26 0 44 14 56 34-22-8-36-6-46 4 2 12 6 20 18 26-10 16-36 12-62 10-30-2-56 12-82 0z" fill="url(#da-hat)" />
          <path d="M94 50c22-10 50-10 76-4l6 14c-30-8-60-6-88 4z" fill="#e0b0ff" />
        </Ink>
        <path d="M116 30c8-14 20-20 34-20" fill="none" stroke="#d8c4ff" strokeWidth="4" strokeLinecap="round" opacity=".8" />
        <circle cx="215" cy="36" r="7" fill="#ffd35c" stroke={LINE} strokeWidth="2.500" />
        {/* 左へ突き出した杖と闇の弾 */}
        <Swing at="106px 116px" turn={-24} push={-10}>
          <Limb d="M108 196 50 98" w={7} c="#8a5a34" hi="#e0b080" />
          <Limb d="M52 104c-14-2-18-12-14-22M54 100c8-6 8-16 2-22" w={6} c="#8a5a34" hi="#e0b080" />
          <circle cx="38" cy="78" r="17" fill="#7a28d0" stroke={LINE} strokeWidth="3" />
          <path d="M30 74c4-8 12-10 18-5M44 88c-6 3-12 1-15-4" fill="none" stroke="#f0c8ff" strokeWidth="3.500" strokeLinecap="round" />
          <Limb d="M106 116C96 132 88 138 74 138" w={20} c="#6a4cb8" hi="#d8c4ff" />
          <Ink>
            <path d="M62 134c6-8 20-4 20 6 0 9-14 13-20 6z" fill="#f0c8a4" />
          </Ink>
        </Swing>
        <path className="art-spark" d="m10 52 3 8 8 3-8 3-3 8-3-8-8-3 8-3zM66 44l3 6 6 3-6 3-3 6-3-6-6-3 6-3zM14 112l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#f0c8ff" />
      </>
    ),
  },
  treant: {
    motion: 'breathe',
    art: (
      <>
        <Tone id="tr-bark" c={['#b8895a', '#7a5232', '#3a2314']} tilt />
        <Tone id="tr-leaf" c={['#a8e06a', '#4a9e48', '#1d5a34']} tilt />
        {/* 奥の枝の腕 */}
        <Limb d="M162 118c26-4 40-22 44-46M200 92l24-10M206 74l-10-18" w={13} c="#5a3a22" />
        <Ink>
          <circle cx="226" cy="78" r="13" fill="url(#tr-leaf)" />
          <circle cx="194" cy="52" r="14" fill="url(#tr-leaf)" />
        </Ink>
        {/* 太い幹と根 */}
        <Ink>
          <path d="M92 88c24-10 56-8 74 2 0 36 4 66 14 88 8 14 24 20 42 32H174l-12-10-10 11h-30l-10-12-14 12H58l20-14-34 4c26-10 40-20 44-38-4-24-2-50 4-75z" fill="url(#tr-bark)" />
        </Ink>
        <path d="M146 100c-4 36 0 66 10 94M160 110c0 28 4 48 12 68M104 172c-2 12-6 20-14 28M126 176v24" fill="none" stroke="#2c1a0e" strokeWidth="4" strokeLinecap="round" opacity=".7" />
        <path d="M94 104c-2 14-2 26 0 40" fill="none" stroke="#ecc898" strokeWidth="4" strokeLinecap="round" opacity=".7" />
        {/* 茂った葉 */}
        <Ink>
          <path d="M58 78C36 74 34 46 56 40 54 16 86 6 102 18c12-22 48-22 60-2 24-10 48 8 42 32 18 12 10 38-12 38-10 16-32 16-44 6-14 14-34 12-44-2-16 12-40 6-46-12z" fill="url(#tr-leaf)" />
        </Ink>
        <path d="M66 50c4-14 16-20 30-18M112 32c8-10 24-12 36-4M168 40c10-2 18 4 20 12M96 62c8-8 18-8 26-2M138 66c8-6 18-6 24 0" fill="none" stroke="#dcffa0" strokeWidth="5" strokeLinecap="round" opacity=".7" />
        <g fill="#ff6a7a" stroke={LINE} strokeWidth="2.500">
          <circle cx="82" cy="58" r="8" />
          <circle cx="130" cy="48" r="8" />
          <circle cx="178" cy="66" r="8" />
        </g>
        {/* 左を向いた古い顔。枝の鼻が左へ伸びる */}
        <path d="M82 104l24 10c-4 14-22 10-24-10zM118 116l28-8c0 20-24 24-28 8z" fill="#1c0f06" stroke={LINE} strokeWidth="3" strokeLinejoin="round" />
        <circle cx="93" cy="112" r="4.500" fill="#c8ff6a" />
        <circle cx="129" cy="115" r="5" fill="#c8ff6a" />
        <path d="M76 96l32 12M114 108l36-10" stroke="#3a2314" strokeWidth="9" strokeLinecap="round" />
        <Limb d="M110 122C94 126 82 132 66 126" w={11} c="#94683e" hi="#ecc898" />
        <Ink>
          <path d="M66 122c-8-10-4-18 8-20 4 10 2 16-8 20z" fill="url(#tr-leaf)" />
          <path d="M88 144c20 8 42 4 58-8 4 22-10 38-30 38-16 0-26-12-28-30z" fill="#1c0f06" />
        </Ink>
        <path d="m94 146 5 12 8-10M114 148l7 12 8-14M108 172l5-9 7 8" fill="#ecd0a0" />
        {/* 左へ振りかぶる大枝の腕 */}
        <Swing at="92px 134px" turn={-38}>
          <g className="art-claw" style={{ transformOrigin: '92px 134px' }}>
            <Limb d="M94 132C62 140 42 120 36 86M36 92 10 78M36 88l18-26M42 110l-26 8" w={15} c="#94683e" hi="#ecc898" />
            <Ink>
              <circle cx="10" cy="74" r="13" fill="url(#tr-leaf)" />
              <circle cx="32" cy="66" r="10" fill="url(#tr-leaf)" />
            </Ink>
          </g>
        </Swing>
        <path d="M150 192q8-10 18-2M72 200q8-8 16-2" fill="none" stroke="#7ac85a" strokeWidth="7" strokeLinecap="round" />
      </>
    ),
  },
  griffon: {
    motion: 'breathe',
    art: (
      <>
        <Tone id="gf-lion" c={['#f0bc6a', '#c07e34', '#6e3f16']} tilt />
        <Tone id="gf-wing" c={['#fffdf4', '#d8c09a', '#8e6a40']} tilt />
        <Tone id="gf-head" c={['#ffffff', '#efe0c4', '#b89a70']} tilt />
        <Tone id="gf-beak" c={['#ffe48a', '#f0a020', '#a05a10']} tilt />
        <g className="art-wing" style={{ transformOrigin: '120px 110px' }}>
          <Wing transform="translate(112 112) rotate(-28) scale(.86)" fill="#b89a70" shade="#7a5a34" />
        </g>
        <g className="art-tail" style={{ transformOrigin: '194px 150px' }}>
          <Limb d="M194 150c30-2 34 22 26 40" w={8} c="#c07e34" />
          <Ink>
            <path d="M212 184c12 0 18 8 14 24-12 0-20-10-14-24z" fill="#5a3010" />
          </Ink>
        </g>
        {/* 獅子の胴と後ろ脚 */}
        <Limb d="M176 160c18 12 6 26 8 40" w={18} c="#94602a" />
        <Ink>
          <path d="M92 120c28-24 84-24 104 6 12 24 2 50-18 56-30 4-60 4-80-8-14-14-16-36-6-54z" fill="url(#gf-lion)" />
        </Ink>
        <Limb d="M160 166c-14 12 6 20-4 34" w={20} c="#c98a3e" hi="#ffe0a8" />
        <Ink>
          <path d="M164 198h-20c-8 2-12 6-12 13h34zM194 198h-18c-8 2-12 6-12 13h32z" fill="#e0a858" />
        </Ink>
        {/* 手前の大きな翼 */}
        <g className="art-wing art-late" style={{ transformOrigin: '136px 124px' }}>
          <Wing transform="translate(130 130) rotate(-6) scale(.94)" fill="url(#gf-wing)" shade="#a07c4c" />
        </g>
        {/* 鷲の前脚 */}
        <Limb d="M116 164 122 198" w={11} c="#c88a18" />
        <Limb d="M96 158C76 160 64 168 54 184" w={12} c="#f0b030" />
        <path d="M54 184l-22 2M54 184l-16 14M54 184l0 18M122 198l-18 10M122 198l-4 12M122 198l14 10" stroke={LINE} strokeWidth="11" strokeLinecap="round" />
        <path d="M54 184l-22 2M54 184l-16 14M54 184l0 18M122 198l-18 10M122 198l-4 12M122 198l14 10" stroke="#ffc84a" strokeWidth="6" strokeLinecap="round" />
        {/* 白い羽毛の胸と、左を向いた鷲の頭 */}
        <Ink>
          <path d="M72 80c20-14 46-10 56 10 8 26 4 54-8 76l-10-8-6 14-12-12-8 10-6-16-12 4c-4-28-4-56 6-78z" fill="url(#gf-head)" />
          <path d="M108 36l24-18 0 22 22-6-14 22 18 4-22 12 10 12-24 0z" fill="url(#gf-head)" />
          <path d="M60 50c8-22 36-28 54-14 18 14 18 40 4 54-16 12-40 10-52-4z" fill="url(#gf-head)" />
          <path d="M70 54C44 44 20 54 10 78c-2 8 0 16 4 20 6-10 14-14 26-14 14 4 28 2 36-6z" fill="url(#gf-beak)" />
        </Ink>
        <path d="M20 80c14-6 34-4 50-6" fill="none" stroke="#7a4210" strokeWidth="4" strokeLinecap="round" />
        <path d="M36 62h.01" stroke="#7a4210" strokeWidth="6" strokeLinecap="round" />
        <path d="M74 52l26 6c-2 16-22 14-26-6z" fill="#ffd22e" stroke={LINE} strokeWidth="3" strokeLinejoin="round" />
        <circle cx="86" cy="58" r="4" fill={LINE} />
        <path d="M66 46l38 9" stroke="#7a5a34" strokeWidth="7" strokeLinecap="round" />
        <path d="M84 104l-6 12M100 102l-4 14M112 118l-6 12M92 126l-4 12M106 140l-4 10" stroke="#b89a70" strokeWidth="4" strokeLinecap="round" />
      </>
    ),
  },
  mandragora: {
    motion: 'breathe',
    art: (
      <>
        <Tone id="md-a" c={['#f4d49a', '#c98e52', '#7a4a24']} tilt />
        <Tone id="md-leaf" c={['#b0f070', '#4aa84a', '#1c5e34']} tilt />
        <Tone id="md-fl" c={['#ffc0ff', '#c050e0', '#6a1e96']} tilt />
        <Ink>
          <path d="M52 200c24-18 128-20 156 0 6 6 2 11-6 11H60c-10 0-14-5-8-11z" fill="#6a4426" />
        </Ink>
        <path d="M76 202h.01M108 206h.01M160 203h.01M186 206h.01" stroke="#b08452" strokeWidth="6" strokeLinecap="round" />
        <Limb d="M152 128c30-2 36 22 56 14M190 142l10 18M200 144l18-8" w={10} c="#a86e3c" />
        <Limb d="M142 184c8 10 20 14 34 16" w={14} c="#a86e3c" />
        <Limb d="M112 184c-6 10-18 14-32 16" w={14} c="#c98e52" />
        {/* 頭から生えた葉と花 */}
        <g className="art-cloth" style={{ transformOrigin: '132px 74px' }}>
          <Ink>
            <path d="M136 74c10-34 42-54 84-46-10 32-44 54-80 52z" fill="url(#md-leaf)" />
            <path d="M130 76C146 44 146 12 122-10c-20 24-22 60-4 88z" fill="url(#md-leaf)" />
            <path d="M126 78C112 44 82 24 44 30c8 30 38 50 74 54z" fill="url(#md-leaf)" />
          </Ink>
          <path d="M142 72c18-20 40-32 66-38M126 68c4-24 4-44-2-64M116 74C98 54 78 42 56 38" fill="none" stroke="#e4ffb0" strokeWidth="3" strokeLinecap="round" opacity=".7" />
          <Ink>
            <path d="M112 62c-14-4-16-18-4-22 0-14 16-16 22-6 10-8 24 0 20 12 12 4 8 20-6 20-8 10-26 8-32-4z" fill="url(#md-fl)" />
          </Ink>
          <circle cx="128" cy="54" r="7" fill="#ffe860" stroke={LINE} strokeWidth="2.500" />
        </g>
        {/* 左へ身を乗り出して叫ぶ根の体 */}
        <Ink>
          <path d="M80 112c0-28 24-42 50-40 28 0 44 22 42 48-2 34-18 74-44 76-28 0-50-44-48-84z" fill="url(#md-a)" />
        </Ink>
        <path d="M150 92q12 4 16 14M150 156q8-2 12-8M142 174q6 0 12-6M154 130q8 0 12-4" fill="none" stroke="#6a3e1c" strokeWidth="4" strokeLinecap="round" />
        <path d="M98 88c8-6 18-8 28-7" fill="none" stroke="#fff4d0" strokeWidth="6" strokeLinecap="round" opacity=".85" />
        <path d="M84 102l20 9-18 8M136 100l-22 11 22 7" fill="none" stroke={LINE} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        <Ink>
          <path d="M84 138c4-16 32-18 38 0 4 22-6 42-18 42-14-2-24-22-20-42z" fill="#2e1208" />
          <path d="M92 164c6-8 18-8 24-2-2 10-6 16-12 16-6-2-10-8-12-14z" fill="#e85a78" />
        </Ink>
        <path d="m88 134 5 9 6-10M104 131l5 9 6-7" fill="#fff6dc" />
        {/* 左へ伸びる根の腕 */}
        <Swing at="88px 140px" push={-22}>
          <Limb d="M88 140C62 144 54 124 32 134M44 130 28 114M36 134l-20 8M42 134l-8 16" w={10} c="#c98e52" hi="#ffe8bc" />
        </Swing>
        {/* 左へ響く金切り声 */}
        <g className="art-spark" fill="none" stroke="#e08aff" strokeWidth="5" strokeLinecap="round">
          <path d="M60 86q-12 10-10 24M44 74q-20 16-16 36M28 62Q0 82 4 110" />
        </g>
      </>
    ),
  },
  'mirror-mage': {
    motion: 'float',
    art: (
      <>
        <Tone id="mm-robe" c={['#b8c8ff', '#6a70d8', '#6a70d800']} />
        <Tone id="mm-glass" c={['#ffffff', '#a8e4ff', '#7a9af0']} tilt />
        <Tone id="mm-silver" c={['#ffffff', '#b8c4da', '#6a7898']} tilt />
        <Glow id="mm-g" color="#a8c0ff" x={120} y={100} r={108} opacity={0.4} />
        {/* ずれて重なる幻影 */}
        <g opacity=".35" transform="translate(34 -8)">
          <path d="M92 76c-18 32-24 72-20 124l20-14 16 18 18-18 18 16 20-16C166 150 160 106 144 76z" fill="#c8d4ff" />
          <path d="M84 66C88 28 104 6 128-6c10 16 26 30 28 70z" fill="#c8d4ff" />
        </g>
        {/* 浮かぶ鏡のかけら */}
        <g className="art-bubble" fill="url(#mm-glass)" stroke={LINE} strokeWidth="2.500" strokeLinejoin="round">
          <path d="M184 40l18 8-6 24-16-10zM206 100l16-6 2 24-14 6zM180 150l18 4-8 20-14-8z" />
        </g>
        {/* 法衣 */}
        <path d="M92 78c-18 32-24 72-20 124l18-14 16 18 18-18 18 16 20-16C166 150 160 106 144 78z" fill="url(#mm-robe)" stroke="#eef2ff" strokeWidth="2.500" strokeLinejoin="round" />
        <path d="M100 112c-6 24-10 48-10 70M124 116v66M142 112c4 22 8 40 8 60" fill="none" stroke="#f4f6ff" strokeWidth="3" strokeLinecap="round" opacity=".6" />
        <Ink>
          <path d="M86 86c16-14 46-16 64 0l8 26c-14 0-22-4-28-10-12 8-22 8-30 2-6 6-14 8-22 8z" fill="#3c3f94" />
          <path d="M108 100l10-6 10 6-2 16-8 8-8-8z" fill="url(#mm-glass)" />
        </Ink>
        {/* 顔の半分が鏡になった仮面 */}
        <Ink>
          <path d="M88 66c-4-18 8-32 28-32 20 0 32 16 26 36-6 14-20 20-32 18-14-2-20-10-22-22z" fill="#1c1a48" />
          <path d="M90 62c0-14 10-22 24-22l4 46c-16 2-26-8-28-24z" fill="url(#mm-glass)" />
          <path d="M70 58C84 30 100 8 134-8c8 20 22 34 32 66-30-12-66-12-96 0z" fill="#4c50b4" />
          <path d="M66 62c30-16 74-16 104 0l-4 9c-32-12-66-12-96 0z" fill="url(#mm-silver)" />
        </Ink>
        <path d="M94 70l12 3" stroke="#3c3f94" strokeWidth="5" strokeLinecap="round" />
        <circle cx="130" cy="70" r="5" fill="#ff7ae0" />
        <path d="M98 50l12 14M102 80l10-8" stroke="#fff" strokeWidth="2.500" strokeLinecap="round" />
        <path d="M100 34c8-14 18-24 30-30" fill="none" stroke="#c0c8ff" strokeWidth="4" strokeLinecap="round" />
        <path d="m128 24 4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z" fill="#ffe27a" stroke={LINE} strokeWidth="1.500" />
        <Limb d="M146 100c16 12 20 28 12 46" w={13} c="#4c50b4" />
        <circle cx="157" cy="148" r="8" fill="#e8ecff" stroke={LINE} strokeWidth="3" />
        {/* 左へ向けた大きな手鏡 */}
        <Swing at="96px 102px" turn={-18} push={-18}>
          <Limb d="M98 102C86 122 74 128 62 128" w={13} c="#5a5ec8" hi="#e0e4ff" />
          <Ink w={3.5}>
            <path d="M52 118l12 8-14 44-12-4z" fill="url(#mm-silver)" />
            <path d="M36 28c24-4 42 18 40 48-2 28-20 48-42 46C12 120 0 98 4 70 6 46 18 30 36 28z" fill="url(#mm-silver)" />
            <path d="M36 40c16-2 28 14 26 36-2 20-14 34-28 34-14-2-22-18-20-38 2-18 10-30 22-32z" fill="url(#mm-glass)" />
          </Ink>
          {/* 鏡の中で笑う、こちらの影 */}
          <path d="M26 96c0-14 4-18 12-18s14 4 14 18zM30 66a8 9 0 1 1 16 0 8 9 0 1 1-16 0" fill="#5a4ab0" opacity=".75" />
          <path d="M34 64h2M41 64h2M34 70q4 3 8 0" stroke="#fff" strokeWidth="2.500" strokeLinecap="round" />
          <path d="M20 62c2-8 6-14 12-16" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
          <circle cx="40" cy="28" r="6" fill="#ff7ae0" stroke={LINE} strokeWidth="2.500" />
          <circle cx="58" cy="130" r="8" fill="#e8ecff" stroke={LINE} strokeWidth="3" />
        </Swing>
      </>
    ),
  },
  'hourglass-golem': {
    motion: 'breathe',
    size: 'elite',
    art: (
      <>
        <Tone id="hg-stone" c={['#f0dcac', '#b98c52', '#634226']} tilt />
        <Tone id="hg-dark" c={['#c89c60', '#7c5630', '#3f2918']} tilt />
        <Tone id="hg-gold" c={['#fff4c0', '#e0a838', '#8f5c18']} tilt />
        <Glow id="hg-g" color="#ffc84a" x={128} y={104} r={112} opacity={0.4} />
        {/* 奥の腕 */}
        <Limb d="M174 74c26 8 34 28 32 52" w={26} c="#7c5630" hi="#f0d8a0" />
        <Ink w={3.5}>
          <path d="M188 118l34-2 10 20-8 28-32 2-12-22z" fill="url(#hg-dark)" />
        </Ink>
        <path d="M198 144v18M210 142v18" stroke="#3f2918" strokeWidth="3.500" />
        {/* 脚 */}
        <Ink w={3.5}>
          <path d="M136 168h36l10 40h-46z" fill="url(#hg-dark)" />
          <path d="M80 168h38l-2 40H68z" fill="url(#hg-stone)" />
        </Ink>
        <path d="M74 194h42M138 194h40" stroke="#634226" strokeWidth="3.500" />
        {/* 上下の石と、胴になった砂時計 */}
        <Ink w={3.5}>
          <path d="M76 52h102l10 22-10 10H76L66 72z" fill="url(#hg-stone)" />
          <path d="M80 150h96l10 12-8 14H76l-8-14z" fill="url(#hg-stone)" />
          <path d="M88 84h78c0 20-26 24-32 34 6 10 32 14 32 32H88c0-18 26-22 32-32-6-10-32-14-32-34z" fill="#dff4ff" opacity=".92" />
        </Ink>
        <path d="M100 94h54c-6 12-20 16-26 22-8-6-22-10-28-22z" fill="#ffc23a" />
        <path className="art-glow" d="M127 114v32" stroke="#ffd86a" strokeWidth="4" strokeDasharray="5 4" />
        <path d="M98 148c8-14 20-18 30-20 10 2 22 6 30 20z" fill="#ffb21e" />
        <path d="M96 92c2 8 10 14 20 18M96 144c2-8 8-12 16-16" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
        <Ink>
          <path d="M72 82h12v70H72zM170 82h12v70h-12z" fill="url(#hg-gold)" />
        </Ink>
        <path d="M84 60h34M130 60h20M86 164h24M126 164h40" stroke="#634226" strokeWidth="3.500" strokeLinecap="round" />
        <path d="M80 56h92" stroke="#fff6d8" strokeWidth="3.500" strokeLinecap="round" opacity=".8" />
        {/* 古代文字の刻まれた頭 */}
        <Ink w={3.5}>
          <path d="M86 6l48-6 22 16-2 34-24 8H92L80 40z" fill="url(#hg-stone)" />
          <path d="M80 4 92-16h40l22 24-24-2-46 4z" fill="url(#hg-gold)" />
          <path d="M84 24l44-2 2 12-44 3z" fill="#3f2918" />
        </Ink>
        <path d="M91 30h12M112 29h11" stroke="#ffe05a" strokeWidth="7" strokeLinecap="round" />
        <path d="M91 30h12M112 29h11" stroke="#fffbe0" strokeWidth="2.500" strokeLinecap="round" />
        <path d="M92 46h26M100 46v6M110 46v6M138 26v16M144 30h-10" stroke="#634226" strokeWidth="3.500" strokeLinecap="round" />
        <circle cx="112" cy="-6" r="6" fill="#4ae0d8" stroke={LINE} strokeWidth="2.500" />
        {/* 手前の拳 */}
        <Swing at="82px 74px" turn={-22} push={-28}>
          <Limb d="M80 74C54 82 40 98 38 120" w={28} c="#b98c52" hi="#fff0c8" />
          <Ink w={3.5}>
            <path d="M14 116l44-6 12 22-6 32-40 6-20-24z" fill="url(#hg-stone)" />
            <path d="M22 106l36-6 4 12-38 7z" fill="url(#hg-gold)" />
          </Ink>
          <path d="M16 142v18M30 140v24M46 138v24" stroke="#634226" strokeWidth="4" />
        </Swing>
        {/* こぼれ落ちる砂 */}
        <g className="art-bubble" fill="#ffd86a">
          <circle cx="60" cy="190" r="4" />
          <circle cx="196" cy="186" r="4" />
          <circle cx="190" cy="198" r="3" />
          <circle cx="50" cy="204" r="3" />
        </g>
      </>
    ),
  },
  'ancient-elf': {
    motion: 'breathe',
    size: 'elite',
    art: (
      <>
        <Tone id="ae-cloak" c={['#5ac08a', '#1f7250', '#0c3a2c']} tilt />
        <Tone id="ae-gold" c={['#fff0a8', '#d8a23c', '#86581a']} tilt />
        <Tone id="ae-hair" c={['#ffffff', '#cfdce4', '#8aa0b0']} />
        <Glow id="ae-g" color="#8cf0b4" x={30} y={104} r={80} opacity={0.65} />
        {/* 風になびく外套 */}
        <g className="art-cloth" style={{ transformOrigin: '140px 84px' }}>
          <Ink>
            <path d="M126 80c44 0 70 40 104 54-16 8-14 24-2 38-20-4-28 4-22 28-20-10-30-6-34 11H112z" fill="url(#ae-cloak)" />
          </Ink>
          <path d="M154 98c20 18 38 32 56 40M148 122c14 24 30 42 48 56" fill="none" stroke="#a8f0c8" strokeWidth="3" strokeLinecap="round" opacity=".6" />
        </g>
        {/* 背の矢筒 */}
        <Ink>
          <path d="M160 76l24-16 14 24-26 40z" fill="#6b431f" />
        </Ink>
        <path d="m176 64 14-30M184 66l22-24M190 74l28-14" stroke={LINE} strokeWidth="7" strokeLinecap="round" />
        <path d="m176 64 14-30M184 66l22-24M190 74l28-14" stroke="#c8ffdc" strokeWidth="3.500" strokeLinecap="round" />
        <Limb d="M134 158 150 200" w={16} c="#5a4020" />
        <Limb d="M112 158 92 200" w={16} c="#7a5a30" />
        <Ink>
          <path d="M100 194H84c-12 2-18 8-20 17h38zM158 194h-18c-10 2-16 8-18 17h38z" fill="#4a2f18" />
          <path d="M98 86c16-10 40-8 50 6 6 26 4 46 8 80l-18-8-12 14-12-12-22 10c2-32 0-62 6-90z" fill="#f0e8cc" />
          <path d="M114 86l18 0 4 84-10 10-12-12z" fill="url(#ae-cloak)" />
          <path d="M94 136c20 8 40 8 60 0l1 12c-20 8-42 8-62 0z" fill="url(#ae-gold)" />
          <path d="M92 94c12-14 46-16 62 2l-8 14c-16-10-34-10-48 0z" fill="url(#ae-gold)" />
        </Ink>
        <path d="M124 100c-8 8-2 16-8 26M126 154l0 14" stroke="#ffe48a" strokeWidth="3.500" fill="none" strokeLinecap="round" />
        {/* 長い髪と、尖った耳の横顔 */}
        <Ink>
          <path d="M112 34c36-12 60 14 54 50-2 22 6 36 14 48-18 2-34-10-38-30-4-14-8-20-20-26z" fill="url(#ae-hair)" />
          <path d="M94 44h34l4 30c-6 12-26 14-34 6l-2-9-9-4 8-9z" fill="#ffdcb4" />
          <path d="M126 58c12-10 26-14 42-12-8 14-20 24-38 26z" fill="#f4c498" />
          <path d="M94 50c0-18 14-26 30-24 20 2 28 18 24 36-10-2-16-8-20-16-12 4-24 4-34 4z" fill="url(#ae-hair)" />
        </Ink>
        <path d="M96 59l12-1" stroke="#136a48" strokeWidth="5" strokeLinecap="round" />
        <path d="M92 53l18-1" stroke="#a8b8c4" strokeWidth="4" strokeLinecap="round" />
        <path d="M99 76l10-1" stroke="#a8694a" strokeWidth="3" strokeLinecap="round" />
        <Ink>
          <path d="M88 42C80 24 72 14 58 6c20-2 32 6 40 20 0-14 6-24 16-34 4 12 4 22 6 32 8-14 20-22 36-24-10 10-14 24-14 40-18-8-36-8-54 2z" fill="url(#ae-gold)" />
        </Ink>
        <path d="M112 24l6 8-6 9-6-9z" fill="#3fe08a" stroke={LINE} strokeWidth="2.500" />
        {/* 左へ引き絞った大弓 */}
        <Swing at="106px 100px" turn={-8} push={-18}>
          <path d="M52 18 128 104 52 192" fill="none" stroke="#fffbe0" strokeWidth="2.500" />
          <Limb d="M54 14C8 40 10 74 34 104 10 134 8 168 54 196" w={8} c="#a8743a" hi="#ffe0a8" />
          <path d="M22 60l-12-6M22 150l-12 6" stroke="#4aa84a" strokeWidth="6" strokeLinecap="round" />
          <path d="M128 104H14" stroke={LINE} strokeWidth="8" />
          <path d="M128 104H14" stroke="#e8d8a8" strokeWidth="4" />
          <path d="M20 92 -6 104l26 12-6-12z" fill="#b0ffd0" stroke={LINE} strokeWidth="3" strokeLinejoin="round" />
          <Limb d="M106 100C86 112 64 110 42 104" w={14} c="#2f8a62" hi="#c0ffe0" />
          <circle cx="36" cy="104" r="9" fill="#ffdcb4" stroke={LINE} strokeWidth="3" />
          <Limb d="M142 98c16 14 8 22-10 8" w={14} c="#1f7250" hi="#c0ffe0" />
          <circle cx="130" cy="104" r="8" fill="#ffdcb4" stroke={LINE} strokeWidth="3" />
        </Swing>
      </>
    ),
  },
  'silver-paladin': {
    motion: 'breathe',
    size: 'elite',
    art: (
      <>
        <Tone id="sp-steel" c={['#ffffff', '#c2cfde', '#6f8098']} tilt />
        <Tone id="sp-cape" c={['#5a94ec', '#2a56a8', '#142c5e']} tilt />
        <Tone id="sp-gold" c={['#fff2b0', '#e0a830', '#8a5c18']} tilt />
        {/* 高く振りかぶった聖剣 */}
        <Swing at="150px 98px" turn={-96} push={-22}>
          <Glow id="sp-g" color="#8fe6ff" x={204} y={30} r={60} opacity={0.7} />
          <Ink>
            <path d="M176 78 206 0l12-16 4 20-30 80z" fill="url(#sp-steel)" />
          </Ink>
          <path d="M186 76 214-4" stroke="#6fd8ff" strokeWidth="3.500" strokeLinecap="round" />
        </Swing>
        <g className="art-cloth" style={{ transformOrigin: '140px 88px' }}>
          <Ink>
            <path d="M132 84c40 6 62 44 98 56-16 8-16 24-6 36-20-2-28 8-24 26-18-6-30-2-36 9h-44z" fill="url(#sp-cape)" />
          </Ink>
          <path d="M158 104c18 18 34 30 54 38M152 128c14 22 26 38 42 50" fill="none" stroke="#b0d4ff" strokeWidth="3" strokeLinecap="round" opacity=".6" />
        </g>
        <Swing at="150px 98px" turn={-96} push={-22}>
          <Limb d="M150 98c26 8 36 0 32-18" w={20} c="#8c9db4" />
          <path d="M164 72l38 16" stroke={LINE} strokeWidth="14" strokeLinecap="round" />
          <path d="M164 72l38 16" stroke="#f0bc42" strokeWidth="8" strokeLinecap="round" />
          <circle cx="180" cy="90" r="11" fill="#dfe8f2" stroke={LINE} strokeWidth="3" />
        </Swing>
        {/* 鎧の脚と胴 */}
        <Limb d="M144 156 158 198" w={24} c="#8c9db4" />
        <Limb d="M116 156 100 198" w={24} c="#c2cfde" />
        <Ink>
          <path d="M116 190H92c-14 4-22 11-24 21h50zM174 190h-26c-10 4-18 11-20 21h48z" fill="url(#sp-steel)" />
          <path d="M98 80c18-10 48-10 60 2 10 26 4 54-2 78-18 8-42 8-58 0-8-26-10-54 0-80z" fill="url(#sp-steel)" />
          <path d="M96 150c20 8 44 8 64-2l10 30-20-6-20 12-20-10-20 8z" fill="url(#sp-cape)" />
          <path d="M94 144c22 8 46 8 68-2l1 13c-22 10-48 10-68 2z" fill="url(#sp-gold)" />
        </Ink>
        <path d="M132 84v54M118 104h28" stroke="#e0a830" strokeWidth="8" strokeLinecap="round" />
        <Ink>
          <path d="M140 82c20-8 38 4 40 24-12 2-24 0-32-6z" fill="url(#sp-gold)" />
        </Ink>
        {/* 翼飾りの兜。左を向く */}
        <Ink>
          <path d="M116 18c10-20 46-26 70-2-14 0-20 6-22 16 10 0 16 6 18 16-18 4-38-4-46-14z" fill="url(#sp-cape)" />
          <path d="M88 48c0-24 18-36 40-34 22 2 34 20 32 44l-6 26H104l-14-14z" fill="url(#sp-steel)" />
          <path d="M84 56l36-6 6 12-20 24-16-8z" fill="#a4b4c8" />
          <path d="M126 46c8-20 24-34 46-38 0 16-4 26-12 34 6 0 10 0 14-2-4 16-18 26-38 26z" fill="#fff" />
        </Ink>
        <path d="M86 57l32-5v8l-32 5z" fill={LINE} />
        <path d="M91 60l18-3" stroke="#6fe0ff" strokeWidth="4" strokeLinecap="round" />
        <path d="M94 72l0 6M101 70l0 10M108 68l0 8" stroke={LINE} strokeWidth="3" strokeLinecap="round" />
        <path d="M136 50c8-14 18-24 30-32M102 26c6-6 14-8 22-7" fill="none" stroke="#a8b8cc" strokeWidth="3.500" strokeLinecap="round" />
        {/* 左へ構えた大盾 */}
        <Limb d="M108 98C92 108 82 116 74 128" w={20} c="#c2cfde" />
        <Ink w={4}>
          <path d="M44 78c14 10 34 12 50 6 6 46-4 86-38 114C22 176 2 138 6 90c14 2 28-2 38-12z" fill="url(#sp-gold)" />
          <path d="M45 90c12 8 26 10 40 7 2 38-8 66-30 87C30 166 16 136 17 100c12 0 20-4 28-10z" fill="url(#sp-steel)" />
        </Ink>
        <path d="M50 96v82M22 124c18 2 40 2 60-2" stroke="#3a74d0" strokeWidth="11" />
        <circle cx="50" cy="124" r="13" fill="url(#sp-gold)" stroke={LINE} strokeWidth="3" />
        <circle cx="47" cy="121" r="4.500" fill="#fff" />
        <path d="M24 108c0 18 4 32 10 44" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
      </>
    ),
  },
  'great-boar': {
    motion: 'breathe',
    size: 'boss',
    art: (
      <>
        <Tone id="gb-a" c={['#c08a58', '#7c4a30', '#36201c']} tilt />
        <Tone id="gb-mane" c={['#f0b45a', '#a8542a', '#5a2618']} tilt />
        <Tone id="gb-tusk" c={['#fffdf0', '#e0c890', '#8c6a3c']} tilt />
        <Glow id="gb-g" color="#ffd070" x={150} y={130} r={150} opacity={0.3} />
        <g className="art-tail" style={{ transformOrigin: '286px 110px' }}>
          <Limb d="M280 112c20-4 30 8 24 22" w={7} c="#6a3c28" />
          <Ink>
            <path d="M300 130c10 2 14 14 8 24-10-4-14-14-8-24z" fill="#a8542a" />
          </Ink>
        </g>
        {/* 奥の脚 */}
        <Limb d="M238 180c14 14 4 30 12 46" w={24} c="#4a2a20" />
        <Limb d="M142 186c-8 14-2 26-6 40" w={24} c="#4a2a20" />
        {/* 巨大な胴 */}
        <Ink w={4}>
          <path d="M86 118c10-56 74-84 136-68 50 12 76 50 68 92-8 40-46 60-96 62-56 2-112-22-108-86z" fill="url(#gb-a)" />
        </Ink>
        <path d="M214 78c34 8 54 30 54 56M196 180c30 2 54-6 70-24" fill="none" stroke="#e8b888" strokeWidth="6" strokeLinecap="round" opacity=".5" />
        <path d="M222 112l10 12M242 104l8 14M232 140l12 8M208 134l8 12" stroke="#36201c" strokeWidth="5" strokeLinecap="round" opacity=".6" />
        {/* 背中に咲いた草花 */}
        <g className="art-cloth" style={{ transformOrigin: '220px 60px' }}>
          <Ink>
            <path d="M176 48c0-16 8-22 6-34 12 6 14 16 14 26 6-14 16-16 20-28 8 12 4 22 0 32 10-8 20-6 28-14 2 14-6 22-14 28z" fill="#6fbf58" />
          </Ink>
          <g fill="#fff" stroke={LINE} strokeWidth="2">
            <circle cx="184" cy="14" r="7" />
            <circle cx="246" cy="28" r="7" />
          </g>
          <circle cx="218" cy="10" r="8" fill="#ff9db8" stroke={LINE} strokeWidth="2" />
          <g fill="#f0a020">
            <circle cx="184" cy="14" r="3" />
            <circle cx="246" cy="28" r="3" />
            <circle cx="218" cy="10" r="3" />
          </g>
        </g>
        {/* 手前の脚 */}
        <Limb d="M216 184c18 12-2 28 6 42" w={30} c="#7c4a30" hi="#eab888" />
        <Limb d="M116 184c-16 14-2 28-10 42" w={30} c="#84502f" hi="#eab888" />
        <Ink w={4}>
          <path d="M206 222h34l6 18h-46zM90 222h34l6 18H84zM124 224h26l4 14h-30zM238 224h26l4 14h-28z" fill="#241614" />
        </Ink>
        {/* 逆立つたてがみ */}
        <Ink w={4}>
          <path d="M108 150l-14-34-8-8 4-26-6-30 26 10 6-34 24 22 18-32 14 32 30-18-2 32 26 2-22 26c-6 40-40 70-96 58z" fill="url(#gb-mane)" />
        </Ink>
        <path d="M120 44l8 30M150 40l0 32M182 52l-14 28M196 78l-24 16" stroke="#ffe0a0" strokeWidth="5" strokeLinecap="round" opacity=".7" />
        {/* 突き出した顔 */}
        <Swing at="130px 120px" turn={-12} push={-34}>
          <Ink w={4}>
            <path d="M118 78 126 46l24 26z" fill="#7c4a30" />
            <path d="M138 78c24 22 22 66-8 84-24 14-62 14-88 4-16-8-20-28-8-40 26-10 34-46 60-54 18-4 32-2 44 6z" fill="url(#gb-a)" />
            <path d="M46 124c-18-4-32 8-32 24 0 18 16 26 32 22 12-4 18-14 16-26-2-10-8-18-16-20z" fill="#d89a80" />
          </Ink>
          <path d="M24 142v10M40 140v12" stroke="#36140e" strokeWidth="7" strokeLinecap="round" />
          <path d="M20 134c4-6 12-8 20-6M92 82c12-6 24-6 34 0" fill="none" stroke="#ffe0c0" strokeWidth="5" strokeLinecap="round" opacity=".8" />
          <path d="M48 170c24 8 50 4 66-10" fill="none" stroke="#36140e" strokeWidth="5" strokeLinecap="round" />
          {/* 牙 */}
          <Ink w={4}>
            <path d="M60 168C34 170 14 150 14 118c0-10 4-18 8-24 2 28 16 44 48 48z" fill="url(#gb-tusk)" />
            <path d="M88 168c-14 0-28-10-30-28 6 6 16 8 32 8z" fill="url(#gb-tusk)" />
          </Ink>
          <path d="M20 112c2 22 14 38 34 44" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".8" />
          {/* 怒った目 */}
          <path d="M82 104l28 8c-4 14-22 14-28-8z" fill="#ffe05a" stroke={LINE} strokeWidth="3" strokeLinejoin="round" />
          <circle cx="93" cy="111" r="4" fill="#5a0c08" />
          <path d="M76 96l38 14" stroke="#2a1410" strokeWidth="9" strokeLinecap="round" />
          <path d="M112 122l16 20M122 116l14 16" stroke="#f0c8a0" strokeWidth="4" strokeLinecap="round" />
        </Swing>
        <g className="art-bubble" fill="#fff" opacity=".7">
          <circle cx="4" cy="160" r="8" />
          <circle cx="-8" cy="170" r="6" />
        </g>
        <path d="M30 240q10-14 20 0M176 242q10-12 20 0M272 240q10-14 20 0" fill="none" stroke="#6fbf58" strokeWidth="5" strokeLinecap="round" />
      </>
    ),
  },
  seraphim: {
    motion: 'float',
    size: 'boss',
    art: (
      <>
        <Tone id="se-wing" c={['#ffffff', '#fff0c4', '#e0b060']} tilt />
        <Tone id="se-wing2" c={['#ffe8b0', '#d09a48']} tilt />
        <Tone id="se-robe" c={['#ffffff', '#f4e4c0', '#c09a60']} tilt />
        <Tone id="se-gold" c={['#fff6b8', '#eab030', '#94611a']} tilt />
        <Glow id="se-g" color="#ffe27a" x={160} y={92} r={164} opacity={0.75} />
        {/* 光輪 */}
        <g className="art-halo" style={{ transformOrigin: '152px 48px' }} fill="none">
          <circle cx="152" cy="48" r="56" stroke="#e0a030" strokeWidth="7" />
          <circle cx="152" cy="48" r="56" stroke="#fff2a0" strokeWidth="3" />
          <circle cx="152" cy="48" r="68" stroke="#ffd84a" strokeWidth="6" strokeDasharray="3 21" strokeLinecap="round" />
        </g>
        {/* 奥の三翼 */}
        <g className="art-wing art-late" style={{ transformOrigin: '150px 104px' }}>
          <Wing transform="translate(146 104) scale(-1.05 1.05) rotate(2)" fill="url(#se-wing2)" shade="#a87430" />
          <Wing transform="translate(146 114) scale(-.96 .96) rotate(44)" fill="url(#se-wing2)" shade="#a87430" />
          <Wing transform="translate(148 126) scale(-.8 .8) rotate(88)" fill="url(#se-wing2)" shade="#a87430" />
        </g>
        {/* 手前の三翼 */}
        <g className="art-wing" style={{ transformOrigin: '176px 108px' }}>
          <Wing transform="translate(174 126) scale(1.02) rotate(82)" fill="url(#se-wing)" shade="#d8a850" />
          <Wing transform="translate(174 114) scale(1.14) rotate(42)" fill="url(#se-wing)" shade="#d8a850" />
          <Wing transform="translate(172 104) scale(1.28) rotate(0)" fill="url(#se-wing)" shade="#d8a850" />
        </g>
        {/* 裾の流れる衣 */}
        <g className="art-cloth" style={{ transformOrigin: '160px 120px' }}>
          <Ink w={4}>
            <path d="M136 92c16-10 40-8 50 4 4 26 0 44 8 70 8 28 24 48 44 66-22-2-36 2-46 14-10-10-22-12-34-2-8-10-20-12-34-4 12-42 12-104 12-148z" fill="url(#se-robe)" />
            <path d="M148 128l22 0c-4 40-2 74 10 112-6-2-14 0-20 6-6-6-12-8-20-6 10-34 12-72 8-112z" fill="url(#se-gold)" />
          </Ink>
          <path d="M184 136c4 34 16 60 34 82M142 140c0 32-2 62-10 92" fill="none" stroke="#c09a60" strokeWidth="3.500" strokeLinecap="round" />
        </g>
        <Ink>
          <path d="M132 96c16-10 42-8 56 4l-6 28c-14 6-30 6-46 0z" fill="url(#se-gold)" />
        </Ink>
        <path d="M144 104c10 8 22 8 32 0" fill="none" stroke="#fff8d0" strokeWidth="4" strokeLinecap="round" />
        <path d="M159 106l8 9-8 11-8-11z" fill="#5ad8ff" stroke={LINE} strokeWidth="2.500" />
        {/* 左を見下ろす横顔 */}
        <Ink>
          <path d="M150 26c30-8 50 12 46 42-2 20 6 30 16 38-18 4-34-4-38-20-2-14-10-20-22-22z" fill="#eab030" />
          <path d="M130 38h36l4 32c-6 14-28 18-36 8l-2-9-10-4 9-10z" fill="#ffe8cc" />
          <path d="M128 44c-2-20 14-32 32-30 22 0 32 18 28 42-10-2-18-8-22-18-12 6-26 6-38 6z" fill="#ffd05a" />
        </Ink>
        <path d="M148 24c8-4 18-4 26 2M178 44c4 14 6 28 14 42" fill="none" stroke="#fff2b0" strokeWidth="4" strokeLinecap="round" />
        <path d="M132 55l15-1" stroke="#2a86e0" strokeWidth="6" strokeLinecap="round" />
        <path d="M128 48l20-1" stroke="#b07a20" strokeWidth="4" strokeLinecap="round" />
        <path d="M136 73l10-2" stroke="#b0604a" strokeWidth="3" strokeLinecap="round" />
        <Ink>
          <path d="M126 40l36-7 0 9-36 7z" fill="url(#se-gold)" />
        </Ink>
        <circle cx="137" cy="42" r="4" fill="#5ad8ff" stroke={LINE} strokeWidth="2" />
        {/* 奥の手に浮かぶ聖なる炎 */}
        <Limb d="M178 108c18 10 22 24 14 40" w={17} c="#e8d0a0" />
        <path className="flame" d="M186 162c-18-12-14-30-2-44 0 8 4 12 8 14 4-6 4-12 2-18 14 14 16 36 0 48z" fill="#ff8a2e" />
        <path className="flame" d="M188 160c-8-6-6-16 0-24 6 8 10 18 0 24z" fill="#fff0a0" />
        {/* 左へ突きつけた光の槍 */}
        <Swing at="142px 104px" turn={-6} push={-34}>
          <Limb d="M232 84 42 148" w={7} c="#eab030" hi="#fffbd8" />
          <Ink>
            <path d="M62 128C42 130 20 142 0 164c30-4 52-6 72-14z" fill="#fff8c0" />
            <path d="M60 124l18-8 10 24-16 14z" fill="url(#se-gold)" />
          </Ink>
          <path d="M14 156c18-8 34-14 52-18" stroke="#ffc83a" strokeWidth="3" strokeLinecap="round" fill="none" />
          <Limb d="M142 104C118 108 106 114 108 124" w={19} c="#fff4d8" />
          <Ink>
            <path d="M98 118c8-8 24-4 24 6 0 11-16 15-24 7z" fill="#ffe8cc" />
            <path d="M116 100c8 4 12 12 10 22l-10 0c0-6-4-10-8-12z" fill="url(#se-gold)" />
          </Ink>
        </Swing>
        <path className="art-spark" d="m24 100 5 13 13 5-13 5-5 13-5-13-13-5 13-5zM66 200l4 10 10 4-10 4-4 10-4-10-10-4 10-4zM296 190l4 10 10 4-10 4-4 10-4-10-10-4 10-4z" fill="#fff" />
      </>
    ),
  },
  zeus: {
    motion: 'breathe',
    size: 'boss',
    art: (
      <>
        <Tone id="zs-skin" c={['#ffd4a8', '#d8925c', '#8a4e2c']} tilt />
        <Tone id="zs-robe" c={['#ffffff', '#e0e8f4', '#94a6c8']} tilt />
        <Tone id="zs-hair" c={['#ffffff', '#dce8f6', '#98b0d0']} />
        <Tone id="zs-gold" c={['#fff6b8', '#e8ac30', '#8c5a18']} tilt />
        <Tone id="zs-bolt" c={['#ffffff', '#ffe84a', '#ffa81e']} />
        <Glow id="zs-g" color="#8fd8ff" x={164} y={100} r={160} opacity={0.65} />
        {/* 背後に湧く雷雲 */}
        <g className="art-wave">
          <Ink>
            <path d="M196 226c-10-26 10-44 32-36-6-28 24-46 46-30 14-22 48-10 46 16 14 20 4 48-18 50z" fill="#6a7cb4" />
          </Ink>
          <path d="M236 192c0-14 14-24 28-18M278 170c8-10 24-8 28 4" fill="none" stroke="#c0d0f8" strokeWidth="5" strokeLinecap="round" />
        </g>
        <path className="art-spark" d="m262 122-14 24h14l-12 26M300 104l-8 18h12l-10 20" fill="none" stroke="#ffe84a" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        {/* 脚と衣 */}
        <Limb d="M164 180 142 222" w={27} c="#c88452" hi="#ffe4c8" />
        <Limb d="M200 180 216 222" w={27} c="#a86a40" hi="#ffe4c8" />
        <Ink w={4}>
          <path d="M160 228h-28c-14 2-20 6-20 13h48zM234 228h-28c-12 2-18 6-18 13h46z" fill="url(#zs-gold)" />
          <path d="M138 152h88c6 24 10 42 22 60-16-6-26-2-34 10-10-12-22-12-34-2-10-10-22-10-36-2 0-26-6-44-6-66z" fill="url(#zs-robe)" />
        </Ink>
        <path d="M160 166c0 18 0 32-4 44M184 168v40M210 166c4 16 8 28 16 38" fill="none" stroke="#94a6c8" strokeWidth="4" strokeLinecap="round" />
        {/* 盛り上がった筋肉の胴 */}
        <Ink w={4}>
          <path d="M132 84c24-16 74-18 98 2 14 24 8 50 0 72-28 10-62 10-90 0-12-22-20-48-8-74z" fill="url(#zs-skin)" />
          <path d="M196 78c18-2 34 6 38 14-10 34-44 62-92 70l-2-14c30-14 50-38 56-70z" fill="url(#zs-robe)" />
          <path d="M136 148c30 10 64 10 94 0l1 18c-32 10-64 10-95 0z" fill="url(#zs-gold)" />
        </Ink>
        <path d="M138 108c12 12 30 10 38-2M176 104v14M152 126h12M150 138h10" fill="none" stroke="#8a4e2c" strokeWidth="4.500" strokeLinecap="round" />
        <circle cx="184" cy="158" r="9" fill="#5ad0ff" stroke={LINE} strokeWidth="3" />
        {/* 高く掲げた腕と稲妻 */}
        <Swing at="224px 94px" turn={-24} push={-34}>
          <Limb d="M224 94c32 0 40-20 34-50" w={29} c="#d8925c" hi="#ffe4c8" />
          <Ink w={4}>
            <path d="M242 62l32-4 2 15-32 6z" fill="url(#zs-gold)" />
            <path d="M250-30 176 26h40l-36 42 104-54h-38l40-36z" fill="url(#zs-bolt)" />
            <path d="M242 30c4-12 28-14 32 0 2 14-6 20-16 20-10 0-18-8-16-20z" fill="#eaa870" />
          </Ink>
          <path d="M244 32h14M244 40h12" stroke="#8a4e2c" strokeWidth="3.500" strokeLinecap="round" />
        </Swing>
        {/* 左をにらむ顔。逆立つ髪とひげ */}
        <Ink w={4}>
          <path d="M150 14c34-14 62 8 58 42 0 18 8 24 18 28-12 12-34 10-44-2-6-14-14-20-24-24z" fill="url(#zs-hair)" />
          <path d="M132 34h46l2 36c-6 14-36 14-44 4l-2-9-14-5 13-12z" fill="url(#zs-skin)" />
          <path d="M126 66c10-6 24 2 32-4 6-6 8-16 12-28l16 4c6 30-2 56-22 74-6 14-22 24-40 28 6-8 6-14 2-20-12 4-22 0-26-10 12 0 18-6 20-14 0-14 0-22 6-30z" fill="url(#zs-hair)" />
          <path d="M130 40C126 20 138 4 158 4c22 0 34 16 34 36-8-2-14-6-18-12-12 8-28 10-44 12z" fill="url(#zs-hair)" />
        </Ink>
        <path d="M134 80c-2 16-6 24-14 32M150 80c-4 20-10 30-22 42M166 72c-2 20-10 32-22 44" fill="none" stroke="#94b0d4" strokeWidth="3.500" strokeLinecap="round" />
        <path d="M130 71q9 5 18-1" fill="none" stroke="#6a3a24" strokeWidth="4" strokeLinecap="round" />
        <path d="M132 52l18-1" stroke="#5ae0ff" strokeWidth="7" strokeLinecap="round" />
        <path d="M126 43l28 5" stroke="#fff" strokeWidth="8" strokeLinecap="round" />
        <Ink>
          <path d="M126 36c22 0 42-6 62-14l4 9c-20 9-42 14-65 15z" fill="url(#zs-gold)" />
          <path d="M136 34l-10-14 16 4zM152 30l-4-18 14 10zM168 25l2-18 10 14z" fill="url(#zs-gold)" />
        </Ink>
        {/* 左へ突き出した裁きの手 */}
        <Swing at="142px 98px" push={-20}>
          <Limb d="M142 98C112 114 94 118 66 110" w={30} c="#e2a06a" hi="#fff0dc" />
          <Ink w={4}>
            <path d="M84 98l18-2 4 36-18 2z" fill="url(#zs-gold)" />
            <path d="M72 96c-14-4-28 0-34 8-6 10 0 24 14 26 12 2 22-2 26-10z" fill="#ffc896" />
          </Ink>
          <Limb d="M44 106 22 102" w={8} c="#ffc896" />
          <path d="M40 116h12M42 123h10" stroke="#8a4e2c" strokeWidth="3.500" strokeLinecap="round" />
          <path className="art-spark" d="M18 102 4 92l4 14-14 6M20 110 6 124l12-2-6 14" fill="none" stroke="#fff27a" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        </Swing>
      </>
    ),
  },
}
