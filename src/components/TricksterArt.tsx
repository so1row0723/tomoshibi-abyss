import { Glow, Ink, Limb, Swing, Tone } from './artParts'

/** 扇に開いたトランプの1枚。(0,0) が下の端で、上へ伸びる。戦闘では左右が反転するので、文字は描かない */
function PlayingCard({ turn, suit, color, back = false }: { turn: number; suit: string; color: string; back?: boolean }) {
  return (
    <g transform={`rotate(${turn})`}>
      <Ink w={2.5}>
        <path d="M-12-44h24c2 0 3 1 3 3v36c0 2-1 3-3 3h-24c-2 0-3-1-3-3v-36c0-2 1-3 3-3z" fill={back ? 'url(#tr-gold)' : '#fffaf0'} />
      </Ink>
      <path d={suit} transform="translate(0 -23) scale(.62)" fill={color} />
      {!back && <path d={suit} transform="translate(-9 -37) scale(.2)" fill={color} />}
      {!back && <path d={suit} transform="translate(9 -9) rotate(180) scale(.2)" fill={color} />}
    </g>
  )
}
const SPADE = 'M0-20C6-10 18-4 16 6 14 14 5 13 2 8 2 14 4 18 8 20H-8C-4 18-2 14-2 8-5 13-14 14-16 6-18-4-6-10 0-20z'
const HEART = 'M0 19C-6 11-19 4-18-7-17-17-4-18 0-8 4-18 17-17 18-7 19 4 6 11 0 19z'
const DIAMOND = 'M0-21 14 0 0 21-14 0z'
const STAR = 'M0-20l6 13 14 2-10 10 2 14L0 12l-12 7 2-14-10-10 14-2z'

/** 帽子や靴の先に下がる、金の鈴 */
function Bell({ x, y, r = 6 }: { x: number; y: number; r?: number }) {
  return (
    <g>
      <Ink w={2.5}>
        <circle cx={x} cy={y} r={r} fill="url(#tr-gold)" />
      </Ink>
      <path d={`M${x - r * 0.6} ${y + r * 0.2}h${r * 1.2}`} stroke="#5a3208" strokeWidth="2" strokeLinecap="round" />
      <circle cx={x - r * 0.35} cy={y - r * 0.4} r={r * 0.25} fill="#fff" />
    </g>
  )
}

/**
 * 空間の道化師。左右で色の違う燕尾服に、傾けたシルクハットと白い仮面。
 * 前の手にトランプの扇を、後ろの手に大きな銀のハサミを構える。左を向いているので、戦闘では HeroArt が左右を反転する
 */
export function TricksterArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 220" className={className} aria-hidden>
      <Tone id="tr-violet" c={['#8d52d8', '#50259a', '#25104f']} tilt />
      <Tone id="tr-rose" c={['#ff5d86', '#c11f56', '#5e0c33']} tilt />
      <Tone id="tr-gold" c={['#fff0a8', '#ffc22e', '#b9730f']} tilt />
      <Tone id="tr-mask" c={['#ffffff', '#efe6f6', '#b9a5cf']} tilt />
      <Tone id="tr-hat" c={['#4a3a78', '#1f1740', '#0c081e']} tilt />
      <Tone id="tr-silver" c={['#ffffff', '#c6d3e6', '#7686a4']} tilt />
      <Glow id="tr-light" color="#ffcf3f" x={44} y={92} r={52} opacity={0.6} />
      <Glow id="tr-low" color="#c46bff" x={150} y={96} r={56} opacity={0.32} />

      {/* 後ろの手に構えた、大きな銀のハサミ */}
      <Swing at="180px 92px" turn={-104} push={-26}>
        <g transform="translate(180 92) rotate(24)">
          <Ink>
            <path d="M-3-20C-15-44-17-66-9-88 1-68 6-44 6-20z" fill="url(#tr-silver)" />
            <path d="M3-20C15-44 19-64 16-84 5-66-4-44-6-20z" fill="url(#tr-silver)" />
          </Ink>
          <path d="M-9-78c-3 18 0 36 6 52M14-72C8-56 4-42 1-28" fill="none" stroke="#fff" strokeWidth="2.500" strokeLinecap="round" />
          <g fill="none" strokeLinecap="round">
            <path d="M-3-18 7-4M3-18-7-4" stroke="#0a0e16" strokeWidth="11" />
            <path d="M-3-18 7-4M3-18-7-4" stroke="#ffc22e" strokeWidth="6" />
            <circle cx="-13" cy="7" r="10" stroke="#0a0e16" strokeWidth="11" />
            <circle cx="13" cy="7" r="10" stroke="#0a0e16" strokeWidth="11" />
            <circle cx="-13" cy="7" r="10" stroke="#ffc22e" strokeWidth="6" />
            <circle cx="13" cy="7" r="10" stroke="#ffc22e" strokeWidth="6" />
          </g>
          <Ink w={2.5}>
            <circle cy="-20" r="5" fill="url(#tr-gold)" />
          </Ink>
        </g>
      </Swing>

      {/* 風にひるがえる燕尾 */}
      <g className="art-cloth" style={{ transformOrigin: '136px 132px' }}>
        <Ink>
          <path d="M128 124c26 10 48 32 58 68l-18-7-3 17-18-21-9 12c-2-24-8-46-18-62z" fill="url(#tr-violet)" />
          <path d="M112 128c-6 22-6 40-2 62l12-12 8 10c2-22 2-42-2-58z" fill="url(#tr-rose)" />
        </Ink>
        <path d="M142 138c16 14 26 28 34 46" fill="none" stroke="#d9b4ff" strokeWidth="2.500" strokeLinecap="round" opacity=".65" />
      </g>

      {/* しま模様の細い脚と、先の巻いた靴 */}
      <Limb d="M108 148C98 164 94 180 90 198" w={15} c="#f6eefc" />
      <Limb d="M132 148C144 164 148 180 150 198" w={15} c="#ffcf3f" />
      <path d="M99 160l12 5M95 173l12 5M91 186l12 4" stroke="#8d3bd0" strokeWidth="5" />
      <path d="M137 164l12-6M142 176l12-4M144 189l12-3" stroke="#c11f56" strokeWidth="5" />
      <Ink>
        <path d="M98 192l4 18H66c-16 0-24-10-21-22 2-8 13-9 14-1 1 6-6 7-7 2 0 8 9 11 19 7 9-3 17-6 27-4z" fill="url(#tr-rose)" />
        <path d="M160 192l4 18h-36c-15 0-23-9-20-21 2-8 13-8 13 0 0 5-5 6-6 2 0 7 8 9 18 5 9-3 17-6 27-4z" fill="url(#tr-violet)" />
      </Ink>
      <Bell x={49} y={185} r={5} />
      <Bell x={112} y={186} r={5} />

      {/* 左右で色の違う胴。ひし形の飾りと、金のボタン */}
      <Ink>
        <path d="M98 82c-10 20-12 46-6 72 10 5 20 7 30 7V80z" fill="url(#tr-rose)" />
        <path d="M120 80v81c10 0 20-2 28-7 6-26 2-52-8-72z" fill="url(#tr-violet)" />
      </Ink>
      <g stroke="#0a0e16" strokeWidth="1.500" strokeLinejoin="round">
        <path d="M107 100l8 12-8 12-8-12z" fill="url(#tr-gold)" />
        <path d="M106 128l8 12-8 12-8-12z" fill="#fff4dc" />
        <path d="M134 100l8 12-8 12-8-12z" fill="#fff4dc" />
        <path d="M135 128l8 12-8 12-8-12z" fill="url(#tr-gold)" />
      </g>
      <path d="M94 98c-4 14-5 32-3 46" fill="none" stroke="#ffc0d0" strokeWidth="2.500" strokeLinecap="round" opacity=".75" />
      <g fill="#ffe27a" stroke="#0a0e16" strokeWidth="1.500">
        <circle cx="120" cy="112" r="3.500" />
        <circle cx="120" cy="127" r="3.500" />
        <circle cx="120" cy="142" r="3.500" />
      </g>
      <path d="M92 152c18 8 40 8 57 0" fill="none" stroke="#0a0e16" strokeWidth="11" />
      <path d="M92 152c18 8 40 8 57 0" fill="none" stroke="#ffc22e" strokeWidth="6" />

      {/* ハサミを握る腕 */}
      <Limb d="M138 92C156 102 172 104 180 94" w={16} c="#6a35b8" hi="#e2c8ff" />
      <Ink>
        <path d="M168 104l10-14 8 6-9 15z" fill="#fff4dc" />
        <path d="M172 88c5-8 19-5 19 4 0 9-14 12-20 5z" fill="#fff" />
      </Ink>

      {/* ひだの付いた大きな襟 */}
      <Ink>
        <path d="M84 80l2 15 11-7 7 13 10-9 8 13 9-12 10 8 5-13 11 4-3-15C134 90 104 90 84 80z" fill="#fff8ea" />
      </Ink>
      <path d="M97 88l-1-5M114 92l0-6M131 91l1-5" stroke="#cbb6dc" strokeWidth="2.500" strokeLinecap="round" />

      {/* 道化の頭巾。二股に垂れた先に鈴が付く */}
      <Ink>
        <path d="M130 34c26-4 44 10 46 38-10-10-22-12-34-8z" fill="url(#tr-rose)" />
        <path d="M126 32c-14 6-20 22-14 44 10 14 26 14 36 2 6-18-2-38-22-46z" fill="url(#tr-violet)" />
      </Ink>
      <Bell x={177} y={77} />

      {/* 白い仮面。左を向き、片目にダイヤの化粧をして、にやりと笑う */}
      <Ink>
        <path d="M90 42c-3 8-4 13-11 21-2 3 0 5 5 6 0 11 8 22 24 21 18-1 28-13 28-28 0-12-5-20-12-24z" fill="url(#tr-mask)" />
      </Ink>
      <path d="M114 44l8 14-8 16-8-16z" fill="#ff4f7b" />
      <path d="M93 45l4 9-4 9-4-9z" fill="#8d3bd0" />
      <path d="M106 58c5-5 12-5 16 0-5 4-12 4-16 0zM89 56c3-4 7-4 9 0-3 3-7 3-9 0z" fill="#170a28" />
      <circle cx="112" cy="58" r="2.800" fill="#ffe14a" />
      <circle cx="93" cy="56" r="2.200" fill="#ffe14a" />
      <path d="M86 73c8 9 24 9 36-5" fill="none" stroke="#a3123f" strokeWidth="4" strokeLinecap="round" />
      <path d="M89 75c9 5 19 4 28-3" fill="none" stroke="#fff" strokeWidth="1.500" strokeLinecap="round" />
      <path d="M122 68l4-4" stroke="#a3123f" strokeWidth="3" strokeLinecap="round" />
      <circle cx="80" cy="64" r="5" fill="#ff4f7b" stroke="#0a0e16" strokeWidth="2.500" />

      {/* 傾けたシルクハット。帯にトランプを1枚はさむ */}
      <g transform="rotate(-9 108 38)">
        <Ink>
          <path d="M82 36C80 20 74 8 78-1c18-6 44-6 62 0 3 10-4 22-6 37z" fill="url(#tr-hat)" />
          <path d="M82 36c-1-5-2-9-3-13 18 5 42 5 58 0-1 4-2 8-3 13z" fill="url(#tr-gold)" />
          <path d="M62 36c4-6 14-4 20-2 16 5 36 5 52 0 7-2 17-4 20 2-3 12-22 17-46 17S66 48 62 36z" fill="url(#tr-hat)" />
        </Ink>
        <path d="M86 3c2 6 3 10 4 14M68 38c10 8 24 10 40 10" fill="none" stroke="#b79cf2" strokeWidth="3" strokeLinecap="round" opacity=".8" />
        <g transform="translate(130 32) scale(.62)">
          <PlayingCard turn={16} suit={HEART} color="#e0305f" />
        </g>
      </g>

      {/* 前の手に、扇のように開いたトランプ */}
      <Swing at="48px 108px" turn={-46} push={-34}>
        <g transform="translate(48 106)">
          <PlayingCard turn={-74} suit={SPADE} color="#1d1433" />
          <PlayingCard turn={-44} suit={HEART} color="#e0305f" />
          <PlayingCard turn={-14} suit={DIAMOND} color="#e0305f" />
          <PlayingCard turn={16} suit={STAR} color="#7a2a08" back />
        </g>
      </Swing>
      <Limb d="M102 94C88 112 72 118 54 110" w={16} c="#d63a68" hi="#ffd0dc" />
      <Ink>
        <path d="M60 102l-4 17 9 3 6-17z" fill="#fff4dc" />
        <path d="M41 108c0-9 17-10 19-1 1 9-13 14-19 7z" fill="#fff" />
      </Ink>

      {/* まわりに浮かぶ、トランプの印 */}
      <g className="art-cloth" style={{ transformOrigin: '30px 40px' }}>
        <path d={HEART} transform="translate(26 32) rotate(-16) scale(.42)" fill="#ff6f97" />
        <path d={SPADE} transform="translate(214 128) rotate(18) scale(.42)" fill="#c69bff" />
        <path d={DIAMOND} transform="translate(56 14) rotate(12) scale(.32)" fill="#ffe27a" />
      </g>
    </svg>
  )
}
