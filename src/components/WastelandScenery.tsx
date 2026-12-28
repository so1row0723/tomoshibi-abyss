import type { CSSProperties } from 'react'

/** 崩れたビル。窓は抜け落ち、上の端は折れている */
function Ruin({ x, y, w, h, fill, hole }: { x: number; y: number; w: number; h: number; fill: string; hole: string }) {
  const top = y - h
  const columns = Math.floor(w / 34)
  const rows = Math.floor((h - 60) / 46)
  return (
    <g>
      <path d={`M${x} ${y}V${top + 30}l${w * 0.18}-22 ${w * 0.14} 34 ${w * 0.2}-50 ${w * 0.16} 40 ${w * 0.14}-18 ${w * 0.18} 46V${y}z`} fill={fill} />
      <g fill={hole}>
        {Array.from({ length: columns * rows }, (_, i) => {
          const column = i % columns
          const row = Math.floor(i / columns)
          // ところどころ、窓が壁ごと抜けている
          const broken = (i * 7 + x) % 5 === 0
          return <path key={i} d={`M${x + 12 + column * 34} ${top + 66 + row * 46}h${broken ? 26 : 16}v${broken ? 34 : 24}h${broken ? -22 : -16}z`} />
        })}
      </g>
    </g>
  )
}

/** 折れた鉄骨。(x, y) が根元 */
function Girder({ x, y, size = 1, turn = 0, color }: { x: number; y: number; size?: number; turn?: number; color: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`} fill="none" stroke={color} strokeWidth="12" strokeLinecap="square">
      <path d="M-26 0V-330M26 0V-300" />
      <path d="M-26-20 26-80-26-140 26-200-26-260 26-300M-26-80h52M-26-200h52" strokeWidth="7" />
      <path d="M-26-330l-22-26M26-300l30-14" strokeWidth="8" />
    </g>
  )
}

const DUST = Array.from({ length: 22 }, (_, i) => i)
const GUSTS = [0, 1, 2, 3]

/** 世紀末の空と廃墟。その手前を、砂埃が右から左へ流れていく。幕ごとの色は wasteland.css で変える */
export function WastelandBackdrop() {
  return (
    <div aria-hidden className="waste-backdrop">
      <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="size-full">
        <defs>
          <linearGradient id="waste-sky" x2="0" y2="1">
            <stop stopColor="#3c140c" />
            <stop offset=".3" stopColor="#87331a" />
            <stop offset=".58" stopColor="#c9672c" />
            <stop offset=".78" stopColor="#e0a058" />
            <stop offset="1" stopColor="#7a4426" />
          </linearGradient>
          <radialGradient id="waste-sun">
            <stop stopColor="#fff0c0" />
            <stop offset=".3" stopColor="#ffc070" stopOpacity=".85" />
            <stop offset="1" stopColor="#ff8a3a" stopOpacity="0" />
          </radialGradient>
        </defs>
        <path d="M0 0h1600v900H0z" fill="url(#waste-sky)" />
        <circle cx="1120" cy="330" r="260" fill="url(#waste-sun)" opacity=".75" />
        <circle cx="1120" cy="330" r="62" fill="#ffe6b0" />
        {/* 垂れこめた煙の雲 */}
        <g fill="#2a0d08" opacity=".5">
          <path d="M-40 60c160-50 320 10 470-20s300-40 420 0 240 20 380-10 260 0 420 20v-90H-40z" />
          <path d="M120 150c120-34 210 6 330-12s170 8 250 24c-130 30-420 30-580-12zM960 120c140-30 240 10 360-8s200 0 300 20c-160 36-500 34-660-12z" opacity=".75" />
        </g>
        {/* 遠くの街 */}
        <g opacity=".55">
          <Ruin x={60} y={640} w={130} h={260} fill="#8a4426" hole="#c97a40" />
          <Ruin x={230} y={640} w={100} h={180} fill="#8a4426" hole="#c97a40" />
          <Ruin x={560} y={640} w={150} h={310} fill="#8a4426" hole="#c97a40" />
          <Ruin x={760} y={640} w={110} h={210} fill="#8a4426" hole="#c97a40" />
          <Ruin x={1290} y={640} w={140} h={280} fill="#8a4426" hole="#c97a40" />
        </g>
        {/* 冷却塔から昇る煙 */}
        <g transform="translate(-56 -120)">
          <path d="M906 800c42-110 52-240 38-350h110c-14 110-4 240 38 350z" fill="#6a3220" />
          <path d="M944 450h110l-4 14H948z" fill="#8f4a2c" />
          <path className="waste-smoke" d="M956 446c-40-40 10-70-14-110-20-36 30-66 60-50 44-24 90 10 70 46 34 30-10 60-10 114z" fill="#3a1710" opacity=".55" />
        </g>
        {/* 近くの廃ビルと鉄骨 */}
        <Ruin x={-30} y={760} w={230} h={470} fill="#3f1b12" hole="#8f4422" />
        <Ruin x={1400} y={760} w={240} h={520} fill="#3f1b12" hole="#8f4422" />
        <Girder x={300} y={720} size={0.95} turn={9} color="#5a2616" />
        <Girder x={1270} y={730} size={1.05} turn={-12} color="#5a2616" />
        <Girder x={420} y={760} size={0.6} turn={62} color="#6e3018" />
        {/* 傾いた送電塔 */}
        <g transform="rotate(-7 700 640)" fill="none" stroke="#4a2014" strokeWidth="6" strokeLinejoin="round">
          <path d="M660 660 694 380h14l34 280M672 570h58M680 500h42M660 660l70-90-50-70 34-60M742 660l-70-90 50-70-34-60M640 430h124M652 400h100" />
        </g>
        <path d="M646 424C520 470 420 470 320 430M770 416c140 60 330 60 480 0" fill="none" stroke="#3a160e" strokeWidth="3" />
        {/* 瓦礫の丘 */}
        <path d="M0 700l90-34 70 22 80-46 90 40 110-20 60 34 130-28 120 30 110-24 130 26 100-34 120 30 90-46 110 40 90-26 100 40v202H0z" fill="#4e2415" />
        <path d="M0 780l120-30 140 26 160-34 180 30 200-22 190 28 180-34 170 28 260-20v148H0z" fill="#37170d" />
      </svg>
      {GUSTS.map((i) => (
        <span key={i} className="waste-gust" style={{ top: `${16 + i * 21}%`, '--time': `${13 + i * 4}s`, '--after': `${-i * 5}s` } as CSSProperties} />
      ))}
      {DUST.map((i) => (
        <i
          key={i}
          className="waste-dust"
          style={
            {
              top: `${(i * 37) % 96}%`,
              '--size': `${3 + ((i * 7) % 5) * 2}px`,
              '--time': `${5 + ((i * 5) % 7)}s`,
              '--after': `${-((i * 13) % 11)}s`,
              '--drop': `${((i * 11) % 13) - 4}vh`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  )
}
