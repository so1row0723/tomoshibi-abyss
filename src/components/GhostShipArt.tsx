import { useKnock } from '../fx/knock'

/** 家の窓（300×180）の外に浮かぶ船。動く部分の class は minigames.css にある。 */

/** 平和な白いヨット。続けて5回押すと、幽霊船を呼び寄せる（開発者の動作確認用） */
export function Yacht({ onKnock }: { onKnock?: () => void }) {
  const knock = useKnock(() => onKnock?.())
  return (
    <g className="window-boat" data-boat="yacht" onClick={knock}>
      <path d="M58 56h62v54H58z" fill="transparent" />
      <path d="M88 60v32h-20zM92 66v26h16z" fill="#fff" />
      <path d="M62 95h52l-9 11H71z" fill="#8a4b2b" />
    </g>
  )
}

/** 蒼白い鬼火。中心が (x, y) */
function GhostFire({ x, y, size, lag }: { x: number; y: number; size: number; lag: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <g className="ghost-fire" style={{ animationDelay: `${-lag}s` }}>
        <circle r="10" fill="#7ff3ff" opacity=".28" />
        <path d="M0-12c1 5 7 7 7 13a7 7 0 0 1-14 0c0-4 3-5 3-8 2 1 3 2 3 3 1-2 1-5 1-8z" fill="#8ff6ff" />
        <path d="M0-3c1 3 3 3 3 6a3 3 0 0 1-6 0c0-2 2-3 3-6z" fill="#fff" />
      </g>
    </g>
  )
}

/** フードを被った小さな召喚士。足元が (0, 0) で、高さは24 */
function LittleSummoner() {
  return (
    <g className="ghost-keeper">
      <path d="M-9 0C-9-8-6-13 0-13S9-8 9 0q-3-2-5 0-2-2-4 0-2-2-4 0-2-2-5 0z" fill="#243a5e" stroke="#0a1220" strokeWidth="1.200" />
      <path d="M-8-13C-9-22-3-25 1-25c6 0 8 6 7 12q-8 4-16 0z" fill="#31507d" stroke="#0a1220" strokeWidth="1.200" />
      <path d="M-5-13c-1-6 1-9 5-9s6 3 5 9q-5 3-10 0z" fill="#070c16" />
      <g className="ghost-eyes" fill="#8ff6ff">
        <circle cx="-2" cy="-16" r="1.300" />
        <circle cx="2.500" cy="-16" r="1.300" />
      </g>
      {/* 手に提げた、魂の灯 */}
      <path d="M7-9h5v3" fill="none" stroke="#0a1220" strokeWidth="1.200" />
      <circle cx="12" cy="-3.500" r="3" fill="#8ff6ff" className="ghost-eyes" />
    </g>
  )
}

/** 破れた黒い帆の幽霊船。押すと、遊戯室が開く */
export function GhostShip({ onOpen }: { onOpen?: () => void }) {
  return (
    <g
      role="button"
      tabIndex={0}
      aria-label="👻 幽霊船を覗く（ミニゲーム）"
      data-boat="ghost"
      className="ghost-ship"
      onClick={onOpen}
      onKeyDown={(event) => {
        if (event.key !== 'Enter' && event.key !== ' ') return
        event.preventDefault()
        onOpen?.()
      }}
    >
      <g className="ghost-hull">
        <path d="M28 28h98v112H28z" fill="transparent" />
        <ellipse cx="77" cy="112" rx="56" ry="30" fill="#7ff3ff" opacity=".16" />
        <g stroke="#0a0f16" strokeWidth="3" strokeLinecap="round" fill="none">
          <path d="M60 114V36M96 114V48M44 46h33M42 70h36M83 58h27M82 78h30M112 108l16-9" />
        </g>
        {/* 裂けて穴の開いた帆 */}
        <g fill="#161b26" stroke="#3d4b61" strokeWidth="1">
          <path fillRule="evenodd" d="M45 47h31q3 9 0 19l-5-4-3 7-6-6-5 8-4-9-6 5q-5-10-2-20zM54 52l5 2-2 6-5-2z" />
          <path fillRule="evenodd" d="M43 71h34q4 12 0 27l-5-7-4 9-6-9-5 7-5-9-7 7q-5-12-2-25zM63 77l6-1 1 8-5 1z" />
          <path fillRule="evenodd" d="M84 59h25q3 8 0 16l-5-4-3 6-6-5-4 5-5-4q-4-7-2-14z" />
          <path fillRule="evenodd" d="M83 79h28q4 9 0 20l-5-6-4 8-6-8-4 6-6-6q-5-7-3-14zM98 83l5 1-1 6-5-1z" />
          <path d="M60 36l-16 3 5 3-6 4 17-1z" />
        </g>
        <path d="M34 106l10 7h58l18-11-7 24q-3 9-13 9H54q-9 0-13-10z" fill="#1f2937" stroke="#0a0f16" strokeWidth="2" strokeLinejoin="round" />
        <path d="M41 119h73M45 127h65" stroke="#0a0f16" strokeWidth="1.200" />
        <path d="M52 116l6 1-2 6-5-2zM100 115l5 1-1 5-6-1z" fill="#58e6e0" />
        <g transform="translate(80 113)">
          <LittleSummoner />
        </g>
        <GhostFire x={36} y={94} size={0.75} lag={0} />
        <GhostFire x={120} y={86} size={0.9} lag={1.1} />
        <GhostFire x={78} y={38} size={0.6} lag={1.9} />
      </g>
    </g>
  )
}

/** 幽霊船に触れると出る吹き出し。窓枠より手前に描くので、船とは分けてある */
export function GhostHint() {
  return (
    <g className="ghost-hint" aria-hidden>
      <path d="M26 14h190a5 5 0 0 1 5 5v14a5 5 0 0 1-5 5H92l-8 8-3-8H26a5 5 0 0 1-5-5V19a5 5 0 0 1 5-5z" fill="#101a2c" stroke="#8ff6ff" strokeWidth="1.500" />
      <text x="121" y="30.500" textAnchor="middle" fontSize="12" fontWeight="700" fill="#dffcff">
        👻 幽霊船を覗く（ミニゲーム）
      </text>
    </g>
  )
}
