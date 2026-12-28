import { Glow, Ink, Limb, Skull, Swing, Tone } from './artParts'

/**
 * 幽霊船の召喚士。裂けた船長服をまとった骸骨の亡霊で、足はなく、裾が霊気になって漂う。
 * この絵だけは左を向いているので、戦闘では HeroArt が左右を反転する
 */
export function SummonerArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 220" className={className} aria-hidden>
      <Tone id="nv-coat" c={['#35607a', '#1c3350', '#0d1830']} tilt />
      <Tone id="nv-in" c={['#122238', '#050a14']} />
      <Tone id="nv-hat" c={['#2f4a66', '#16243c', '#090f1e']} tilt />
      <Tone id="nv-gold" c={['#f4e3a4', '#b98f3c']} />
      <Tone id="nv-steel" c={['#f0fffb', '#86d8d0', '#2f7f8a']} tilt />
      <Tone id="nv-soul" c={['#d6fff4', '#4ff0cf', '#168a96']} />
      <linearGradient id="nv-mist" x1="0" y1="0" x2="0" y2="1">
        <stop stopColor="#1c3350" />
        <stop offset=".55" stopColor="#2f9c9f" stopOpacity=".85" />
        <stop offset="1" stopColor="#7dfbe2" stopOpacity="0" />
      </linearGradient>
      <Glow id="nv-light" color="#5cf5d8" x={56} y={138} r={54} opacity={0.7} />
      <Glow id="nv-low" color="#4be0d0" x={128} y={192} r={52} opacity={0.4} />

      {/* 後ろの手に構えた、霊気をまとう曲刀 */}
      <Swing at="164px 128px" turn={-118} push={-24}>
        <Ink>
          <path d="M160 122C174 98 196 78 214 40c12 34-4 66-40 94z" fill="url(#nv-steel)" />
          <path d="M148 118c12-6 28 2 32 16l-6 6c-10-2-20-8-26-22z" fill="url(#nv-gold)" />
          <path d="M156 130l9 7-12 18-9-6z" fill="#14233c" />
        </Ink>
        <path d="M170 120C186 100 202 82 212 56" fill="none" stroke="#fff" strokeWidth="2.500" strokeLinecap="round" opacity=".85" />
      </Swing>

      {/* 足の代わりに、ゆらめきながら消えていく霊気 */}
      <g className="art-cloth" style={{ transformOrigin: '122px 150px' }}>
        <path d="M88 146C78 176 94 186 80 212c20-4 22-16 28-22 4 12 0 20 10 28 6-10 8-18 18-24 2 12 10 18 26 18-10-22 2-38-8-66z" fill="url(#nv-mist)" />
        <path d="M100 160c-4 16 2 22-4 36M122 164c4 14-2 22 2 34M144 160c0 14 4 20 6 30" fill="none" stroke="#b8fff0" strokeWidth="2.500" strokeLinecap="round" opacity=".6" />
      </g>

      {/* 裂けた長い船長服 */}
      <Ink>
        <path d="M104 88c-10 22-12 50-8 78 14 6 30 6 44 0 4-28 2-54-8-78z" fill="url(#nv-in)" />
        <path d="M102 84C86 98 80 134 74 172l12-6 4 14 12-16c-4-26 0-52 10-74z" fill="url(#nv-coat)" />
        <path d="M130 82c26 12 36 52 42 100l-14-10-6 16-10-16-8 10c0-34-4-68-14-94z" fill="url(#nv-coat)" />
      </Ink>
      {/* 胸の奥で燃える魂と、あばら */}
      <path d="M116 104c6 8 10 12 8 20-2 7-14 7-16 0-2-7 5-11 8-20z" fill="url(#nv-soul)" className="flame" />
      <path d="M104 106q12 8 24 0M102 118q14 9 28 0M102 130q14 8 28 0" fill="none" stroke="#cfe6dc" strokeWidth="3" strokeLinecap="round" opacity=".85" />
      <path d="M99 92c-9 20-12 42-16 66M140 94c12 22 17 46 20 70" fill="none" stroke="#7fd8dc" strokeWidth="2.500" strokeLinecap="round" opacity=".7" />
      <g fill="url(#nv-gold)" stroke="#0a0e16" strokeWidth="1.500">
        <circle cx="92" cy="122" r="3.500" />
        <circle cx="89" cy="138" r="3.500" />
        <circle cx="148" cy="122" r="3.500" />
        <circle cx="151" cy="138" r="3.500" />
      </g>
      <path d="M92 148c16 7 34 7 52 0" fill="none" stroke="#0a0e16" strokeWidth="12" />
      <path d="M92 148c16 7 34 7 52 0" fill="none" stroke="#6d5630" strokeWidth="7" />
      <Ink w={2.5}>
        <path d="M110 145h14v13h-14z" fill="url(#nv-gold)" />
      </Ink>

      {/* 曲刀を握る腕と、金の肩章 */}
      <Limb d="M136 94C156 100 168 112 164 128" w={16} c="#26456a" hi="#a8e4ec" />
      <Ink>
        <path d="M155 124c4-8 18-7 20 2 1 9-12 13-18 7z" fill="#dfeee4" />
        <path d="M126 82c12-5 26 0 30 12l-8 6-24-6z" fill="url(#nv-gold)" />
      </Ink>

      {/* 頭蓋骨と、高い襟 */}
      <Ink>
        <path d="M94 92c-2-10 2-16 8-20l34 2c6 6 8 14 4 22-14 6-32 6-46-4z" fill="#16294a" />
      </Ink>
      <Skull x={114} y={58} size={0.82} bone="#e6f5ea" shade="#8fb9b4" eye="#58ffdc" />

      {/* 擦り切れた三角帽と、風になびく霊気の羽根 */}
      <g className="art-cloth" style={{ transformOrigin: '146px 34px' }}>
        <path d="M140 34c16-22 38-26 62-18-14 2-18 6-24 12 8 0 12 2 18 6-20-2-34 6-52 10z" fill="url(#nv-soul)" stroke="#0a0e16" strokeWidth="3" strokeLinejoin="round" />
      </g>
      <Ink>
        <path d="M66 44C82 38 84 12 118 8c30 0 34 20 56 30-6 12-20 14-30 10-24-8-50-6-68 6-6-1-9-5-10-10z" fill="url(#nv-hat)" />
      </Ink>
      <path d="M70 45C92 34 128 32 170 40" fill="none" stroke="url(#nv-gold)" strokeWidth="3.500" strokeLinecap="round" />
      <path d="M92 26c6-8 14-12 24-12" fill="none" stroke="#a8d4e8" strokeWidth="3" strokeLinecap="round" opacity=".75" />
      <g transform="translate(112 25)" stroke="#dff7ee" strokeWidth="2.500" strokeLinecap="round" fill="none">
        <circle r="5" fill="#dff7ee" stroke="none" />
        <path d="M-8 8 8 13M8 8-8 13" />
      </g>

      {/* 前へかざした、呪われたランタン。中で魂が燃えている */}
      <Ink>
        <path d="M47 120a10 10 0 0 1 20 0" fill="none" />
        <path d="M45 126h24v28H45z" fill="#0b2430" />
        <path d="M41 127 57 114l16 13z" fill="url(#nv-gold)" />
        <path d="M41 153h32v8H41z" fill="url(#nv-gold)" />
      </Ink>
      <path d="M57 129c6 7 9 11 8 16-2 7-14 7-16 0-1-5 5-9 8-16z" fill="url(#nv-soul)" className="flame" />
      <path d="M51 128v24M63 128v24" fill="none" stroke="#b98f3c" strokeWidth="2.500" />
      <Limb d="M106 96C88 114 74 118 58 110" w={16} c="#2d5077" hi="#bdf0f4" />
      <Ink>
        <path d="M48 108c2-9 17-9 20 0 1 9-13 13-19 8z" fill="#dfeee4" />
      </Ink>
      {/* ランタンに引き寄せられる鬼火 */}
      <g className="flame">
        <path d="M26 112c4 5 7 8 5 13-2 5-10 4-10-1 0-4 4-6 5-12z" fill="url(#nv-soul)" />
        <path d="M38 80c3 4 5 7 4 11-2 4-8 3-8-1 0-3 3-5 4-10z" fill="#a4ffec" />
      </g>
    </svg>
  )
}
