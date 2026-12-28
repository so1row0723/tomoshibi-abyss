import { Glow, Ink, Limb, Tone } from './artParts'

/**
 * 本気を出したグリーン。上着を脱ぎ捨て、光り輝くスーツとヘルメットで胸を張る。
 * RangerArt と同じく左を向き、前の拳を突き出し、後ろの拳を高く掲げる
 */
export function TrueGreenArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 250" className={className} aria-hidden>
      <Tone id="tg-suit" c={['#b6ffb0', '#26d366', '#067a3a']} tilt />
      <Tone id="tg-dark" c={['#19a552', '#045127']} tilt />
      <Tone id="tg-white" c={['#ffffff', '#e4f3e4', '#9dbfa6']} tilt />
      <Tone id="tg-gold" c={['#fff6b8', '#ffc93a', '#c97a10']} tilt />
      <Tone id="tg-visor" c={['#3c6b5c', '#07221a', '#020b08']} tilt />
      <Tone id="tg-scarf" c={['#fff0a0', '#f3b22a', '#b9690c']} />
      <Glow id="tg-aura" color="#63ff94" x={120} y={118} r={118} opacity={0.6} />

      {/* 風にひるがえる金色のマフラー */}
      <g className="art-cloth" style={{ transformOrigin: '138px 80px' }}>
        <Ink>
          <path d="M134 72c26 0 40-18 62-14 14 2 24-4 38-12-4 18-12 24-20 28 8 2 14 0 22-2-12 18-30 24-48 20-22-4-36 6-54 0z" fill="url(#tg-scarf)" />
        </Ink>
        <path d="M150 78c20-2 34-14 54-10M160 86c16-2 26 2 42 0" fill="none" stroke="#fffbd8" strokeWidth="2.500" strokeLinecap="round" opacity=".8" />
      </g>

      {/* 高く掲げた後ろの腕 */}
      <Limb d="M154 94C172 92 186 82 189 58" w={21} c="#14a04d" hi="#c9ffd0" />
      <Ink>
        <path d="M177 58l24 3 3-17-25-5z" fill="url(#tg-gold)" />
        <path d="M177 40c-4-14 2-26 14-27 12 0 19 9 17 21-1 7-5 11-9 12z" fill="url(#tg-white)" />
      </Ink>
      <path d="M187 15l-1 13M196 15l0 13M204 20l-2 10" stroke="#5f8a6c" strokeWidth="2.500" strokeLinecap="round" />

      {/* 大きく開いて踏みしめる脚 */}
      <Limb d="M106 160C96 176 88 190 80 212" w={25} c="#1fbd5b" hi="#d5ffd8" />
      <Limb d="M136 160C150 176 160 190 166 212" w={25} c="#17a950" hi="#c2ffc9" />
      <Ink>
        <path d="M66 192l29 10-7 40H42c0-12 8-18 20-20z" fill="url(#tg-white)" />
        <path d="M150 202l28-10 8 28c12 2 20 10 20 22h-46z" fill="url(#tg-white)" />
        <path d="M65 188l33 12-4 11-32-12zM148 200l31-12 4 11-32 12z" fill="url(#tg-gold)" />
      </Ink>
      <path d="M48 234h40M160 234h40" stroke="#5f8a6c" strokeWidth="3" strokeLinecap="round" />

      {/* 胸を張った、逆三角形の胴 */}
      <Ink>
        <path d="M76 86C94 74 146 74 164 86 168 112 154 134 150 166H92C88 134 72 112 76 86z" fill="url(#tg-suit)" />
        <path d="M82 88l38 46 38-46-12-6-26 30-26-30z" fill="url(#tg-white)" />
        <path d="M90 154h62l2 15H88z" fill="url(#tg-gold)" />
        <circle cx="120" cy="161" r="12" fill="url(#tg-dark)" />
      </Ink>
      <path d="M120 152l2.700 5.900 6.300.8-4.600 4.400 1.200 6.300-5.600-3.100-5.600 3.100 1.200-6.300-4.600-4.400 6.300-.8z" fill="#fff6b8" />
      <path d="M86 104c0 14 8 28 11 44M106 142l-2 8M134 142l2 8" fill="none" stroke="#eaffea" strokeWidth="3" strokeLinecap="round" opacity=".75" />

      {/* 首に巻いたマフラー */}
      <Ink>
        <path d="M92 74c16 10 42 10 58 0l5 13c-20 13-48 13-68 0z" fill="url(#tg-scarf)" />
      </Ink>

      {/* 輝くヘルメット。額に金の角飾り */}
      <Ink>
        <path d="M86 46C84 20 100 6 121 6c23 0 36 16 34 41-1 20-13 32-34 32-21 0-33-12-35-33z" fill="url(#tg-suit)" />
        <path d="M89 58c10 6 34 7 48 1l-4 14c-7 6-28 7-38 1-3-4-5-9-6-16z" fill="url(#tg-white)" />
        <path d="M81 37c16-9 42-9 58 0l-6 20c-15 6-34 6-47 0z" fill="url(#tg-visor)" />
        <path d="M108 30 104 8l-14-14 22 6 8 9 12-13 4 4-10 15-4 17z" fill="url(#tg-gold)" />
        <circle cx="146" cy="48" r="8" fill="url(#tg-gold)" />
      </Ink>
      {/* バイザーの奥で光る目 */}
      <path className="art-glow" d="M88 44l16 4-1 5-12-1zM132 43l-17 5 1 5 13-2z" fill="#d8ff9a" />
      <path d="M92 38c10-4 20-5 30-4" fill="none" stroke="#e8fff4" strokeWidth="2.500" strokeLinecap="round" opacity=".8" />

      {/* 突き出した前の拳。手首で変身ブレスが光る */}
      <Limb d="M86 96C70 110 58 116 40 112" w={23} c="#2bd76c" hi="#e2ffe2" />
      <Ink>
        <path d="M38 98l17 0 1 29-18-1z" fill="url(#tg-gold)" />
        <path d="M39 97c-14-6-29 0-31 13-2 14 11 23 30 17z" fill="url(#tg-white)" />
      </Ink>
      <path d="M10 106l13 1M9 114l14 0M13 121l11-1" stroke="#5f8a6c" strokeWidth="2.500" strokeLinecap="round" />
      <circle className="art-glow" cx="47" cy="112" r="5" fill="#8dffb0" stroke="#04391b" strokeWidth="2" />
    </svg>
  )
}

/** 脱ぎ捨てられて飛んでいく、よれよれの上着 */
export function ShedCoat({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 140" className={className} aria-hidden>
      <Tone id="tg-coat" c={['#9a8a6c', '#685a45', '#382f27']} tilt />
      <Ink>
        <path d="M58 20 28 34 4 84l20 12 18-26-4 58 22-8 18 10 20-12 24 8-8-62 24 20 18-16-32-42-30-12-18 12z" fill="url(#tg-coat)" />
        <path d="M58 20c6 14 28 14 38-2L78 62z" fill="#2a221d" />
        <path d="M100 88l18 2-2 16-16-2z" fill="#8f7550" />
      </Ink>
      <path d="M50 46c-4 22-2 44-4 64M108 40c6 12 4 26 4 40M78 62l-2 56" fill="none" stroke="#c9b993" strokeWidth="2.500" strokeLinecap="round" opacity=".6" />
    </svg>
  )
}
