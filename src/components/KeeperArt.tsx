import { Glow, Ink, Limb, Swing, Tone } from './artParts'

/** 主人公の灯台守。右（敵の方）を向き、ランタンを突き出して銛を構える */
export function KeeperArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 220" className={className} aria-hidden>
      <Tone id="kp-coat" c={['#47708c', '#24465f', '#122a3d']} tilt />
      <Tone id="kp-in" c={['#16293a', '#0b1722']} />
      <Tone id="kp-hat" c={['#f7c65a', '#c67f1f', '#7f4a10']} tilt />
      <Tone id="kp-skin" c={['#f6cfa4', '#c98e62']} />
      <Tone id="kp-steel" c={['#f2f7fa', '#8fa5b3']} tilt />
      <Tone id="kp-scarf" c={['#e2574a', '#98262a']} />
      <Glow id="kp-light" color="#ffc65a" x={196} y={134} r={62} opacity={0.8} />

      {/* 背中側の手に持った銛 */}
      <Swing at="90px 128px" turn={52} push={18}>
        <Limb d="M34 190 164 34" w={6} c="#8a5a30" />
        <Ink>
          <path d="M156 34 186 6l-9 40-8-6-9 10-2-8z" fill="url(#kp-steel)" />
        </Ink>
        <path d="m161 38 20-24" stroke="#fff" strokeWidth="2" />
      </Swing>

      {/* 風になびく襟巻き */}
      <g className="art-cloth" style={{ transformOrigin: '106px 84px' }}>
        <Ink>
          <path d="M108 76C82 70 66 88 42 78 34 76 24 80 16 88c16-2 22 6 36 8 22 4 38-4 58-2z" fill="url(#kp-scarf)" />
        </Ink>
        <path d="M94 82q-24 4-46 2" fill="none" stroke="#ff9a86" strokeWidth="2.500" strokeLinecap="round" />
      </g>

      {/* 脚と長靴 */}
      <Limb d="M92 164 82 200" w={17} c="#2b3b49" />
      <Limb d="M124 164 138 198" w={17} c="#354858" />
      <Ink>
        <path d="M70 188h24l4 14c6 2 8 6 8 10H68z" fill="#4c3524" />
        <path d="M126 186h25l3 14c10 1 16 6 17 12h-46z" fill="#644630" />
      </Ink>
      <path d="M72 194h20M129 192h20" stroke="#b88a4e" strokeWidth="4" />

      {/* 外套 */}
      <Ink>
        <path d="M100 78C74 98 66 138 40 184l22 4 8 12 20-14 18 16 16-16 28 10C150 156 150 108 138 80z" fill="url(#kp-coat)" />
        <path d="M118 88c-4 34-2 66-8 100l14-4 20 8c-2-38 0-70-8-104z" fill="url(#kp-in)" />
      </Ink>
      <path d="M94 94C78 118 72 148 54 180M100 104c-10 28-8 52-20 78" fill="none" stroke="#7fb0cc" strokeWidth="2.500" strokeLinecap="round" opacity=".6" />
      <path d="M134 92c4 30 4 62 12 96" fill="none" stroke="#ffcf7a" strokeWidth="3.500" strokeLinecap="round" />
      <path d="M84 142c20 8 40 8 62 2" fill="none" stroke={'#0a0e16'} strokeWidth="13" />
      <path d="M84 142c20 8 40 8 62 2" fill="none" stroke="#7a4b28" strokeWidth="8" />
      <path d="M121 140h13v12h-13z" fill="none" stroke="#ffd98a" strokeWidth="3.500" />
      <g fill="#ffd98a">
        <circle cx="113" cy="108" r="3" />
        <circle cx="112" cy="124" r="3" />
      </g>

      {/* 銛を握る腕 */}
      <Limb d="M102 96C84 108 80 122 90 130" w={18} c="#2f566f" hi="#a5d2ea" />
      <Ink>
        <path d="M82 124c6-6 18-4 19 4 0 9-12 12-18 6z" fill="#d79e70" />
      </Ink>

      {/* 頭。横顔が灯りに照らされる */}
      <Ink>
        <path d="M108 46h34l2 11 8 9-8 3v8c-4 9-22 11-32 4z" fill="url(#kp-skin)" />
        <path d="M106 54c0 18 2 30 14 36 12 2 22-2 25-13-8 1-14-1-17-7-6-3-9-9-9-18z" fill="#6d4a35" />
      </Ink>
      <path d="M132 59h7" stroke="#1a1012" strokeWidth="4" strokeLinecap="round" />
      <path d="M128 53l13 1" stroke="#4c3022" strokeWidth="4" strokeLinecap="round" />
      <path d="M143 58l7 8-6 2" fill="none" stroke="#ffe9c0" strokeWidth="2" strokeLinecap="round" />
      <Ink>
        <path d="M98 74c18 10 38 12 50 4l-2 14c-14 8-36 6-52-4z" fill="url(#kp-scarf)" />
        <path d="M100 44c-2-26 12-34 26-33 14 1 20 12 20 29z" fill="url(#kp-hat)" />
        <path d="M80 70c6-20 18-30 38-32 20-1 38 2 52 12-14 5-32 1-48 3-16 1-28 9-42 17z" fill="url(#kp-hat)" />
      </Ink>
      <path d="M108 32c2-9 7-13 14-14M96 54c12-10 28-11 44-10" fill="none" stroke="#fff0b8" strokeWidth="3" strokeLinecap="round" />

      {/* 前へ突き出したランタン */}
      <Limb d="M130 98C148 116 166 110 188 92" w={18} c="#3a6782" hi="#c6e8f8" />
      <g className="art-swing" style={{ transformOrigin: '194px 96px' }}>
        <Ink>
          <path d="M180 116c0-24 32-24 32 0" fill="none" stroke="#c9d6dc" strokeWidth="4" />
          <path d="M176 122 186 110h20l10 12z" fill="#6c7f8b" />
          <path d="M178 122h36v38h-36z" fill="#ffe08a" />
          <path d="M173 160h46v9h-46z" fill="#6c7f8b" />
        </Ink>
        <path className="flame" d="M196 126c8 9 11 15 11 21a11 11 0 0 1-22 0c0-7 6-12 11-21z" fill="#ff9d2e" />
        <path d="M196 138c4 5 5 7 5 10a5 5 0 0 1-10 0c0-3 2-6 5-10z" fill="#fff8d8" />
        <path d="M187 122v38M205 122v38" stroke="#4a5b66" strokeWidth="2.500" />
      </g>
      <Ink>
        <path d="M182 84c8-6 20-2 20 6 0 9-12 13-20 8z" fill="#f0c090" />
      </Ink>
    </svg>
  )
}
