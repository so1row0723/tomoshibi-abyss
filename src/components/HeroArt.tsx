import type { RoleId } from '../game/types'
import { Glow, Ink, Limb, Swing, Tone } from './artParts'
import { AssassinArt } from './AssassinArt'
import { EngineerArt } from './EngineerArt'
import { KeeperArt } from './KeeperArt'
import { RangerArt } from './RangerArt'
import { StargazerArt } from './StargazerArt'
import { SummonerArt } from './SummonerArt'
import { TricksterArt } from './TricksterArt'

/** 嵐の海賊船長。羽根つきの三角帽と赤い長外套。曲刀を振りかぶり、短銃を突き出す */
function CaptainArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 220" className={className} aria-hidden>
      <Tone id="cp-coat" c={['#d2483c', '#8c1f2a', '#430d1b']} tilt />
      <Tone id="cp-in" c={['#f1e2c4', '#a99470']} />
      <Tone id="cp-hat" c={['#3c4862', '#1a2136', '#0c101d']} tilt />
      <Tone id="cp-skin" c={['#e8b083', '#a9683f']} />
      <Tone id="cp-steel" c={['#ffffff', '#b9cad6', '#6b8291']} tilt />
      <Tone id="cp-gold" c={['#ffe9a0', '#d99a2b']} />
      <Glow id="cp-light" color="#ffd27a" x={214} y={100} r={40} opacity={0.55} />

      {/* 風にはためく外套の後ろ */}
      <g className="art-cloth" style={{ transformOrigin: '92px 118px' }}>
        <Ink>
          <path d="M92 112C70 126 56 128 28 160c12-2 14 6 6 18 16-6 20 2 18 16 20-14 38-18 50-22z" fill="#6d1623" />
        </Ink>
        <path d="M82 130c-14 12-24 20-34 34" fill="none" stroke="#e0705c" strokeWidth="2.500" strokeLinecap="round" opacity=".7" />
      </g>

      {/* 振りかぶった曲刀 */}
      <Swing at="86px 126px" turn={118} push={20}>
        <g transform="translate(86 126) rotate(-76) scale(.9) translate(-86 -126)">
        <Ink>
          <path d="M80 116C84 82 104 48 154 14 158 46 138 86 96 122z" fill="url(#cp-steel)" />
          <path d="M66 112c10-10 28-6 38 14l-8 5c-8-12-18-15-26-11z" fill="url(#cp-gold)" />
          <path d="M80 122l10 8-14 24-11-7z" fill="#3a1c12" />
        </Ink>
        <path d="M94 104C106 78 126 52 148 32" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
        </g>
      </Swing>

      {/* 折り返しの付いた長靴 */}
      <Limb d="M94 164 82 198" w={19} c="#d9c7a2" />
      <Limb d="M124 164 140 196" w={19} c="#efdfbc" />
      <Ink>
        <path d="M66 182h32l-2 18c4 2 6 6 6 12H62c0-6 2-10 6-12z" fill="#2c1a14" />
        <path d="M122 180h34l-1 18c12 1 19 7 20 14h-51z" fill="#40261b" />
        <path d="M63 178h38v10H63zM120 176h39v10h-39z" fill="#6b422c" />
      </Ink>

      {/* 外套と、胸元のシャツ */}
      <Ink>
        <path d="M98 78C74 90 72 134 58 176l24 6 14-10 18 12 18-12 26 6C156 146 160 100 144 80z" fill="url(#cp-coat)" />
        <path d="M118 84c-4 20-4 44-2 66h22c4-24 2-48-4-66z" fill="url(#cp-in)" />
        <path d="M80 86c8-10 24-10 30 0l-3 9c-8-5-18-5-26 0z" fill="url(#cp-gold)" />
      </Ink>
      <path d="M116 92C108 122 110 150 100 174M136 90c10 30 8 56 18 84" fill="none" stroke="url(#cp-gold)" strokeWidth="4.500" strokeLinecap="round" />
      <path d="M90 104c-10 22-10 44-18 66" fill="none" stroke="#ff9a82" strokeWidth="2.500" strokeLinecap="round" opacity=".6" />
      <path d="M80 144c22 8 46 8 72 0" fill="none" stroke="#0a0e16" strokeWidth="17" />
      <path d="M80 144c22 8 46 8 72 0" fill="none" stroke="#2f3b57" strokeWidth="11" />
      <Ink w={2.5}>
        <path d="M118 139h19v18h-19z" fill="url(#cp-gold)" />
      </Ink>
      <path d="M124 145h7v6h-7z" fill="#5a2a12" />
      <g fill="#ffe08a">
        <circle cx="106" cy="112" r="3" />
        <circle cx="103" cy="126" r="3" />
        <circle cx="149" cy="112" r="3" />
        <circle cx="152" cy="126" r="3" />
      </g>

      {/* 曲刀を握る腕。袖口は金の縁取り */}
      <Limb d="M100 96C80 106 76 118 86 128" w={21} c="#a02a30" hi="#ffb0a0" />
      <Ink>
        <path d="M78 122c6-8 21-6 22 3 0 10-14 14-21 7z" fill="#c98a5c" />
      </Ink>

      {/* 頭。眼帯と、編んだ黒いひげ */}
      <Ink>
        <path d="M106 44h38l2 13 9 9-9 4v8c-5 9-24 11-36 4z" fill="url(#cp-skin)" />
        <path d="M104 52c-2 22 2 38 14 46l6 10 5-9 8 6 1-10c9-4 12-12 11-22-9 3-15 0-19-5-8-1-14-7-15-17z" fill="#241a1c" />
      </Ink>
      <path d="M126 73c6 3 14 3 20-1" fill="none" stroke="#6a4a42" strokeWidth="3" strokeLinecap="round" />
      <path d="M106 48 150 58" stroke="#0a0e16" strokeWidth="3" />
      <path d="M128 52h13l-2 11h-8z" fill="#0a0e16" stroke="#0a0e16" strokeWidth="2" strokeLinejoin="round" />
      <circle cx="108" cy="72" r="4" fill="none" stroke="#ffd86a" strokeWidth="3" />

      {/* 羽根飾りの三角帽 */}
      <g className="art-cloth" style={{ transformOrigin: '96px 32px' }}>
        <Ink>
          <path d="M98 34C76 34 54 22 46-2 68 0 92 6 106 26z" fill="#f4f0e4" />
        </Ink>
        <path d="M60 8c12 10 24 16 38 20" fill="none" stroke="#a9a28c" strokeWidth="2.500" strokeLinecap="round" />
      </g>
      <Ink>
        <path d="M98 42c0-24 12-32 28-32s26 10 28 34z" fill="url(#cp-hat)" />
        <path d="M72 38c14 2 22-4 34-6 14-3 30-3 42 1 10 3 18 2 26-3-2 14-12 22-24 22-18-1-34-1-48 4-14 4-28-4-30-18z" fill="url(#cp-hat)" />
      </Ink>
      <path d="M76 42c12 4 24-3 36-6 14-3 28-2 38 1 8 2 14 1 20-2" fill="none" stroke="#ffcf6a" strokeWidth="3.500" strokeLinecap="round" />
      {/* 帽子のしるし（交差した錨と月） */}
      <path d="M128 16v14M122 20h12M120 26c2 6 14 6 16 0" fill="none" stroke="#ffe9b0" strokeWidth="3" strokeLinecap="round" />

      {/* 突き出した短銃 */}
      <Limb d="M136 98C150 112 164 112 180 106" w={20} c="#b8353a" hi="#ffc0b0" />
      <Ink>
        <path d="M176 96l12 6-8 28c-8 2-13-2-13-8z" fill="#6b3d22" />
        <path d="M174 92h46v11h-34l-12 4z" fill="#4c5c68" />
        <path d="M214 88h9v18h-9z" fill="url(#cp-gold)" />
        <path d="M182 92c-2-8 4-12 10-10l-2 10z" fill="url(#cp-gold)" />
      </Ink>
      <path d="M190 96h22" stroke="#c9dae4" strokeWidth="2.500" strokeLinecap="round" />
      <Ink>
        <path d="M168 100c7-6 19-2 19 6 0 9-13 12-19 6z" fill="#d89a6a" />
      </Ink>
    </svg>
  )
}

const ART: Partial<Record<RoleId, typeof KeeperArt>> = {
  pirate: CaptainArt,
  assassin: AssassinArt,
  engineer: EngineerArt,
  stargazer: StargazerArt,
  summoner: SummonerArt,
  trickster: TricksterArt,
  ranger: RangerArt,
}

/** 左向きに描いた役職 */
const FACES_LEFT: RoleId[] = ['summoner', 'trickster', 'ranger']

/**
 * 役職ごとの主人公の姿。まだ描いていない役職は、灯台守の姿で代わりをする。
 * facingFoes を付けると、左向きに描いた役職も、右（敵の方）を向く
 */
export function HeroArt({ role, className = '', facingFoes = false }: { role: RoleId; className?: string; facingFoes?: boolean }) {
  const Art = ART[role] ?? KeeperArt
  return <Art className={`${className} ${facingFoes && FACES_LEFT.includes(role) ? 'art-mirrored' : ''}`} />
}
