import { Glow, Ink, Limb, Swing, Tone } from './artParts'

/** 投げナイフ1本。(0,0) が握りで、右を向く */
function Knife({ at, turn }: { at: string; turn: number }) {
  return (
    <g transform={`translate(${at}) rotate(${turn})`}>
      <Ink w={2.5}>
        <path d="M6-5h26l14 5-14 5H6z" fill="url(#as-steel)" />
        <path d="M-6-4H6v8H-6z" fill="#e0447c" />
      </Ink>
      <path d="M10-1h26" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity=".9" />
    </g>
  )
}

/** 深海の暗殺者。深い頭巾と長い襟巻きで顔を隠し、短剣を逆手に、投げナイフを扇のように構える */
export function AssassinArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 220" className={className} aria-hidden>
      <Tone id="as-cloak" c={['#3f5078', '#232c4c', '#10142a']} tilt />
      <Tone id="as-suit" c={['#4a4468', '#221d38']} tilt />
      <Tone id="as-scarf" c={['#ff7fb0', '#c42d68', '#6d1440']} tilt />
      <Tone id="as-steel" c={['#ffffff', '#b8c9e4', '#6f7fa8']} />
      <Tone id="as-potion" c={['#ffd0f0', '#ff5cab', '#a31f74']} />
      <Glow id="as-light" color="#ff6fb0" x={196} y={108} r={48} opacity={0.5} />

      {/* 後ろへ長くなびく襟巻き */}
      <g className="art-cloth" style={{ transformOrigin: '100px 84px' }}>
        <Ink>
          <path d="M108 74C84 68 70 84 48 74 34 68 22 72 8 62c2 16 14 26 30 26-8 6-16 6-24 4 12 16 36 16 52 8 16-8 28-4 42-8z" fill="url(#as-scarf)" />
        </Ink>
        <path d="M98 82C78 80 66 92 44 84" fill="none" stroke="#ffc2da" strokeWidth="2.500" strokeLinecap="round" opacity=".7" />
      </g>

      {/* 低く構えた脚 */}
      <Limb d="M102 150C88 164 86 178 72 198" w={17} c="#27213f" hi="#a79fd6" />
      <Limb d="M126 150C146 160 150 174 150 198" w={17} c="#2f2849" hi="#b9b1e6" />
      <Ink>
        <path d="M60 192l20 6 2 14H50c0-8 4-14 10-20z" fill="#151128" />
        <path d="M140 194h20c10 4 16 10 18 18h-38z" fill="#1d1834" />
      </Ink>
      <path d="M78 176l12 6M142 174h15" stroke="#e0447c" strokeWidth="4" strokeLinecap="round" />

      {/* 後ろの手に、逆手で握った短剣 */}
      <Swing at="76px 132px" turn={108} push={26}>
        <Ink>
          <path d="M70 138 46 176c-3 6-1 10 2 13 10-6 20-20 32-45z" fill="url(#as-steel)" />
          <path d="M62 132l24 13-4 7-24-13z" fill="#e0b050" />
          <path d="M76 116l12 6-8 18-12-6z" fill="#1b1530" />
        </Ink>
        <path d="M72 146C64 162 58 172 51 182" fill="none" stroke="#fff" strokeWidth="2.500" strokeLinecap="round" opacity=".85" />
      </Swing>

      {/* 胴と、裂けた短い外套 */}
      <Ink>
        <path d="M102 80c-8 22-10 48-10 76 14 8 30 8 44 0 2-28 2-52-4-76z" fill="url(#as-suit)" />
        <path d="M100 78C82 92 74 120 66 158l14-8 2 16 14-16c0-22 4-44 14-66z" fill="url(#as-cloak)" />
        <path d="M130 78c14 12 18 34 20 56l-10-4-4 12c-2-22-6-42-14-58z" fill="url(#as-cloak)" />
      </Ink>
      <path d="M94 98c-8 14-12 30-16 46" fill="none" stroke="#8fa6dc" strokeWidth="2.500" strokeLinecap="round" opacity=".7" />
      {/* 斜めの帯に差した予備のナイフと、腰の薬瓶 */}
      <path d="M100 92 134 138" stroke="#0a0e16" strokeWidth="13" />
      <path d="M100 92 134 138" stroke="#7a4a2c" strokeWidth="8" />
      <g stroke="#dfe9fa" strokeWidth="4" strokeLinecap="round">
        <path d="M113 98l-8 9M121 109l-8 9M129 120l-8 9" />
      </g>
      <path d="M92 146c14 6 30 6 45 0" fill="none" stroke="#0a0e16" strokeWidth="12" />
      <path d="M92 146c14 6 30 6 45 0" fill="none" stroke="#a7345f" strokeWidth="7" />
      <Ink w={2.5}>
        <path d="M100 152h9v5l4 5v9H96v-9l4-5z" fill="url(#as-potion)" />
        <path d="M119 152h9v5l4 5v9h-17v-9l4-5z" fill="#9be34a" />
      </Ink>

      {/* 後ろの腕 */}
      <Limb d="M102 92C86 100 74 112 76 128" w={15} c="#332c50" hi="#b9b1e6" />
      <Ink>
        <path d="M67 124c5-7 18-5 19 3 0 9-13 12-18 6z" fill="#1b1530" />
      </Ink>

      {/* 頭巾の奥で、目だけが光る */}
      <Ink>
        <path d="M90 78C80 40 98 10 132 8c10 8 26 18 32 36 2 12-2 22-8 32-18 14-48 14-66 2z" fill="url(#as-cloak)" />
        <path d="M112 72c-6-22 4-40 22-44 12 4 20 14 21 26 0 10-3 16-7 20-10 6-26 6-36-2z" fill="#0b0d1c" />
      </Ink>
      <path d="M96 58C94 38 106 22 124 17" fill="none" stroke="#a9bdf0" strokeWidth="3.500" strokeLinecap="round" opacity=".75" />
      <path d="M124 51l11 4M144 55l8-3" stroke="#ff8ec0" strokeWidth="5" strokeLinecap="round" />
      <path d="M126 51l8 3M145 54l6-2" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
      <Ink>
        <path d="M100 66c16 8 38 8 56 0 4 8 3 16-3 22-16 8-38 8-52 0-4-8-4-16-1-22z" fill="url(#as-scarf)" />
      </Ink>
      <path d="M106 76c14 5 30 5 44 0" fill="none" stroke="#ffc2da" strokeWidth="2.500" strokeLinecap="round" opacity=".7" />

      {/* 前の手に、扇のように開いた3本の投げナイフ */}
      <Knife at="192 100" turn={-42} />
      <Knife at="194 106" turn={-8} />
      <Knife at="192 112" turn={26} />
      <Limb d="M132 94C146 112 164 114 184 106" w={15} c="#3b3459" hi="#cdc6f2" />
      <Ink>
        <path d="M178 98c7-6 20-2 20 7 0 9-14 12-20 6z" fill="#1b1530" />
      </Ink>
    </svg>
  )
}
