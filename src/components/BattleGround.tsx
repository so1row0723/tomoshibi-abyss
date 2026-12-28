import type { ReactNode } from 'react'
import type { SkyStage } from '../data/themes'
import { currentNode, realmHere, themeHere } from '../game/map'
import type { RunState } from '../game/types'
import { Tone } from './artParts'

type Ground = 'ocean' | 'dungeon' | 'wasteland' | SkyStage

/** 奥から手前へ並ぶ目地の高さ。手前ほど間が広い */
const ROWS = [0, 20, 46, 80, 124, 182, 258, 358, 490, 664, 900]
/** 奥の1点へ集まるように、横の位置を決める */
const across = (u: number, y: number) => 800 + u * (1 + y / 170)
/** 並びが機械的に見えないよう、場所ごとに決まったばらつきを作る */
const jitter = (a: number, b: number) => ((a * 73 + b * 151 + a * b * 37) % 100) / 100

/** 遠近のついた石の床。brick なら段ごとに半分ずらす */
function Tiles({ width, fills, line, brick = false }: { width: number; fills: string[]; line: string; brick?: boolean }) {
  return (
    <g stroke={line} strokeLinejoin="round">
      {ROWS.slice(0, -1).flatMap((top, row) => {
        const bottom = ROWS[row + 1]
        return Array.from({ length: 24 }, (_, i) => i - 12).flatMap((k) => {
          const left = (k + (brick && row % 2 ? 0.5 : 0)) * width
          const right = left + width
          if (across(right, top) < -40 || across(left, top) > 1640) return []
          const fill = brick ? fills[Math.floor(jitter(row + 3, k + 20) * fills.length)] : fills[Math.abs(k + row) % fills.length]
          return (
            <path
              key={`${row}:${k}`}
              d={`M${across(left, top)} ${top}L${across(right, top)} ${top} ${across(right, bottom)} ${bottom} ${across(left, bottom)} ${bottom}z`}
              fill={fill}
              strokeWidth={1.5 + row * 0.5}
            />
          )
        })
      })}
    </g>
  )
}

/** 地面のうねり。手前ほど太く、間が広い */
function Ripples({ color, opacity }: { color: string; opacity: number }) {
  return (
    <g fill="none" stroke={color} strokeLinecap="round" opacity={opacity}>
      {ROWS.slice(1, -1).flatMap((y, row) =>
        Array.from({ length: 9 }, (_, i) => {
          const x = i * 200 - 60 + jitter(row, i) * 150
          const long = 50 + row * 14 + jitter(i, row) * 60
          const rise = 3 + row * 1.4
          return <path key={`${row}:${i}`} d={`M${x} ${y + 14}q${long / 4} ${-rise * 2} ${long / 2} ${-rise}t${long / 2} ${-rise * 0.4}`} strokeWidth={1.5 + row * 0.7} />
        }),
      )}
    </g>
  )
}

/** 草むらや海藻の1株 */
function Tuft({ x, y, size = 1, color }: { x: number; y: number; size?: number; color: string }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${size})`}
      d="M-14 0C-16-12-24-20-32-24-18-24-10-18-6-8-6-22-8-32-2-44 4-30 4-20 4-8 10-20 18-28 30-30 20-20 16-10 14 0z"
      fill={color}
    />
  )
}

function Seaweed({ x, y, size, color }: { x: number; y: number; size: number; color: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <g className="art-cloth" style={{ transformOrigin: '0px 0px' }} fill="none" stroke={color} strokeLinecap="round">
        <path d="M-14 0c-14-34 12-50-2-84" strokeWidth="10" />
        <path d="M2 0c16-44-14-70 4-122" strokeWidth="12" />
        <path d="M18 0c12-28-4-44 10-70" strokeWidth="9" />
      </g>
    </g>
  )
}

function Rock({ x, y, size, fill, light }: { x: number; y: number; size: number; fill: string; light: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <ellipse cx="4" cy="2" rx="74" ry="12" opacity=".35" />
      <path d="M-62 0C-66-30-40-54-14-50 4-66 44-56 52-32 66-28 70-10 64 0z" fill={fill} />
      <path d="M-50-14C-46-32-32-42-14-42M2-48c14-6 28-2 36 10" fill="none" stroke={light} strokeWidth="5" strokeLinecap="round" />
    </g>
  )
}

function Flower({ x, y, size, color }: { x: number; y: number; size: number; color: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`} fill={color}>
      <ellipse cx="-8" rx="7" ry="5" />
      <ellipse cx="8" rx="7" ry="5" />
      <ellipse cy="-6" rx="6" ry="5" />
      <ellipse cy="6" rx="6" ry="5" />
      <ellipse rx="5" ry="4" fill="#f0a020" />
    </g>
  )
}

/** 幅1600の地面。y=0 が奥の端で、下へいくほど手前 */
const GROUNDS: Record<Ground, ReactNode> = {
  // 光のゆらめく海の砂底
  ocean: (
    <>
      <Tone id="gr-sand" c={['#5f8f94', '#b9a878', '#8a7a58', '#2c3a48', '#101c2c']} />
      <path d="M-60 26C160-14 330 20 560 6S980 22 1180 4s300 14 480-4v900H-60z" fill="url(#gr-sand)" />
      <path d="M-60 26C160-14 330 20 560 6S980 22 1180 4s300 14 480-4" fill="none" stroke="#c4e8dc" strokeWidth="3" opacity=".5" />
      <Ripples color="#5d5238" opacity={0.5} />
      <g transform="translate(6 5)">
        <Ripples color="#fff0c0" opacity={0.3} />
      </g>
      <g className="ground-light" fill="#d8fff4">
        <ellipse cx="480" cy="120" rx="190" ry="26" opacity=".16" />
        <ellipse cx="1120" cy="150" rx="230" ry="32" opacity=".16" />
        <ellipse cx="800" cy="70" rx="150" ry="16" opacity=".14" />
      </g>
      <Rock x={250} y={70} size={0.8} fill="#38505c" light="#7fa4ac" />
      <Rock x={1390} y={64} size={1} fill="#334a58" light="#7fa4ac" />
      <Seaweed x={186} y={76} size={0.9} color="#2f7a60" />
      <Seaweed x={1470} y={74} size={1.1} color="#2a6e5c" />
      <Seaweed x={770} y={24} size={0.4} color="#33806a" />
      <g fill="#f08a6a" stroke="#7a3a30" strokeWidth="3" strokeLinejoin="round">
        <path d="m690 210 8 12 16 0-10 10 6 12-18-5-16 8 3-13-14-9 17-2z" />
      </g>
      <g fill="#f6e4d0" stroke="#8a6a58" strokeWidth="2.500">
        <path d="M930 116c4-14 28-14 32 0l-16 10zM330 182c5-16 32-16 36 0l-18 12z" />
        <path d="M938 113l8 11M954 113l-8 11M340 178l8 14M356 178l-8 14" />
      </g>
    </>
  ),
  // 松明に照らされた石畳
  dungeon: (
    <>
      <radialGradient id="gr-torch">
        <stop stopColor="#ff9a40" stopOpacity=".5" />
        <stop offset="1" stopColor="#ff9a40" stopOpacity="0" />
      </radialGradient>
      <Tone id="gr-wall" c={['#000000c0', '#00000000']} />
      <path d="M-60 0h1720v900H-60z" fill="#3a332e" />
      <Tiles brick width={74} fills={['#5a514a', '#524942', '#61574e', '#4a423c', '#584c42']} line="#241e1a" />
      <g fill="none" stroke="#221c18" strokeWidth="4" strokeLinecap="round">
        <path d="m520 96 24 14-6 16 22 16M1010 200l-30 16 10 20-24 18M760 290l28 10 4 22 26 12M300 130l22 8 2 14" />
      </g>
      <g fill="#6f7d4a" opacity=".55">
        <ellipse cx="400" cy="84" rx="46" ry="6" />
        <ellipse cx="1180" cy="128" rx="60" ry="8" />
        <ellipse cx="880" cy="48" rx="40" ry="4" />
      </g>
      <path d="M-60 0h1720v46H-60z" fill="url(#gr-wall)" />
      <path d="M-60-6h1720V6H-60z" fill="#1a1512" />
      <ellipse cx="260" cy="110" rx="430" ry="150" fill="url(#gr-torch)" />
      <ellipse cx="1340" cy="110" rx="430" ry="150" fill="url(#gr-torch)" />
      <g stroke="#cfc4a6" strokeWidth="7" strokeLinecap="round" opacity=".75">
        <path d="m1240 84 34 10M1246 98l24-16M196 92l30-8" />
      </g>
    </>
  ),
  // ひび割れた赤土と、散らばる瓦礫
  wasteland: (
    <>
      <Tone id="gr-waste" c={['#c07a44', '#8f4e2a', '#5c2e1a', '#32170e', '#1c0c08']} />
      <path d="M-60 22 90 8l120 12L360-2l170 18 150-14 160 16 170-20 150 18 160-10 140 14 210-12v900H-60z" fill="url(#gr-waste)" />
      <path d="M-60 22 90 8l120 12L360-2l170 18 150-14 160 16 170-20 150 18 160-10 140 14 210-12" fill="none" stroke="#f0b070" strokeWidth="4" opacity=".6" />
      <g fill="none" stroke="#43200f" strokeLinejoin="round" strokeLinecap="round">
        <path d="M120 40l60 26-20 34 90 30M180 66l70-14 40 20M560 30l-30 34 70 30-24 44M600 94l100-10 60 28M940 26l40 36-50 30 40 44M980 62l90-6 50 26M1300 34l-40 34 60 26-10 40M1320 94l90 4" strokeWidth="4" />
        <path d="M300 130l-60 50 100 40M340 220l130-20 80 40M700 112l-20 70 120 40M800 222l140-30M1120 82l-20 80 130 50M1230 212l150-30M1310 134l110 40" strokeWidth="6" />
      </g>
      <Ripples color="#e0a060" opacity={0.18} />
      <Rock x={220} y={64} size={0.8} fill="#6a4030" light="#c08a64" />
      <Rock x={1420} y={70} size={1} fill="#5c382a" light="#c08a64" />
      {/* 折れた鉄骨 */}
      <g fill="none" strokeLinecap="square">
        <path d="M1240 74l170-46M1256 92l170-46M1262 70l22 14M1310 58l22 14M1358 44l22 14" stroke="#241009" strokeWidth="13" />
        <path d="M1240 72l170-46M1256 90l170-46M1262 68l22 14M1310 56l22 14M1358 42l22 14" stroke="#a04e26" strokeWidth="7" />
        <path d="M70 92l110-50 14 26" stroke="#241009" strokeWidth="16" />
        <path d="M70 90l110-50 14 26" stroke="#8a4424" strokeWidth="9" />
      </g>
      {/* 半分埋もれたタイヤと、コンクリートの欠片 */}
      <path d="M560 60a40 34 0 0 1 80 0z" fill="#2a201e" stroke="#160c0a" strokeWidth="4" />
      <path d="M582 60a18 15 0 0 1 36 0z" fill="#8f4e2a" />
      <g fill="#94806e" stroke="#3c2418" strokeWidth="3" strokeLinejoin="round">
        <path d="M930 66l18-16 26 6 6 14-20 8zM980 76l14-8 14 8-8 8zM420 108l24-12 18 12-10 12zM1100 180l34-16 24 16-14 18zM250 190l28-12 16 14-14 14z" />
      </g>
    </>
  ),
  // 風のそよぐ草原の丘
  meadow: (
    <>
      <Tone id="gr-grass" c={['#a4e070', '#5cb452', '#2f8042', '#17502f', '#0f3524']} />
      <Tone id="gr-path" c={['#e8d49a', '#b8945a', '#6a5434']} />
      <path d="M-60 40Q380-34 800 4t860 14v900H-60z" fill="url(#gr-grass)" />
      <path d="M-60 40Q380-34 800 4t860 14" fill="none" stroke="#dcff9c" strokeWidth="5" opacity=".7" />
      <path d="M-60 150C240 84 520 96 800 92s560-6 860 40v70c-300-50-560-40-860-30S240 170-60 240z" fill="url(#gr-path)" opacity=".5" />
      <Ripples color="#1f6a38" opacity={0.35} />
      {[[140, 60], [330, 40], [560, 34], [1040, 40], [1290, 50], [1480, 66]].map(([x, y]) => (
        <Tuft key={x} x={x} y={y} size={0.7} color="#3c9048" />
      ))}
      {[[90, 250], [420, 280], [720, 250], [990, 290], [1260, 262], [1530, 240]].map(([x, y]) => (
        <Tuft key={x} x={x} y={y} size={1.2} color="#2a7440" />
      ))}
      {[[250, 74], [460, 62], [700, 226], [930, 60], [1120, 236], [1380, 84], [560, 262], [1440, 230]].map(([x, y], i) => (
        <Flower key={x} x={x} y={y} size={0.7 + y / 300} color={['#fff', '#ffd35c', '#ff9db8'][i % 3]} />
      ))}
    </>
  ),
  // 苔むした精霊の森
  forest: (
    <>
      <Tone id="gr-moss" c={['#6fd49a', '#2f8a68', '#1a5a4a', '#0e3430', '#0a2424']} />
      <path d="M-60 30Q240-20 620 12t620-12 420 24v900H-60z" fill="url(#gr-moss)" />
      <path d="M-60 30Q240-20 620 12t620-12 420 24" fill="none" stroke="#c8ffd8" strokeWidth="4" opacity=".6" />
      <Ripples color="#0f4a3c" opacity={0.45} />
      <g fill="none" stroke="#4a3626" strokeLinecap="round">
        <path d="M-40 96C100 60 160 116 300 84M1640 100c-140-34-200 22-350-12" strokeWidth="24" />
        <path d="M-40 90C100 54 160 108 290 80M1640 94c-140-34-200 20-340-10" stroke="#7a5c3c" strokeWidth="8" />
      </g>
      {[[210, 60], [480, 46], [1100, 44], [1360, 64], [660, 262], [980, 280]].map(([x, y]) => (
        <Tuft key={x} x={x} y={y} size={0.6 + y / 300} color="#23745a" />
      ))}
      {[[380, 74, 0.8], [416, 82, 0.5], [1210, 76, 0.9], [1250, 84, 0.6], [770, 250, 1]].map(([x, y, size]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${size})`}>
          <ellipse className="ground-light" cy="-14" rx="44" ry="30" fill="#a8ffe0" opacity=".3" />
          <path d="M-6 0c2-10 2-18 0-26H6c-2 8-2 16 0 26z" fill="#eafff4" />
          <path d="M-26-22C-22-48 22-48 26-22c-14 6-38 6-52 0z" fill="#58d8c0" />
          <path d="M-12-32h.01M4-36h.01M14-28h.01" stroke="#eafff4" strokeWidth="6" strokeLinecap="round" />
        </g>
      ))}
    </>
  ),
  // 踏みしめられる黄金の雲
  cloud: (
    <>
      <Tone id="gr-cloud" c={['#fffdf2', '#ffe9b4', '#e0ac64', '#84583a', '#4a3030']} />
      <path
        d="M-60 34c20-34 90-40 120-12 30-36 110-36 140-4 40-32 120-28 144 2 36-34 120-34 150-2 40-30 120-30 150 0 36-34 126-32 152 0 40-32 120-30 150 0 40-34 126-30 150 2 36-32 120-34 150-2 36-30 120-28 146 4 36-30 110-24 130 8 40-24 90-20 98 4l80 870H-60z"
        fill="url(#gr-cloud)"
      />
      <g fill="none" stroke="#fffdf4" strokeWidth="9" strokeLinecap="round" opacity=".8">
        <path d="M120 96c30-26 90-22 104 6M420 78c26-20 78-18 92 4M1010 84c28-22 84-20 98 4M1340 100c30-26 92-22 106 6M660 170c40-30 120-26 138 8M960 210c44-32 130-28 150 8M300 200c40-30 116-26 134 8" />
      </g>
      <g fill="none" stroke="#c88a48" strokeWidth="6" strokeLinecap="round" opacity=".4">
        <path d="M150 128c40 14 90 10 120-8M700 116c36 10 80 8 108-6M1180 140c44 14 96 10 126-8M500 250c54 18 124 12 160-10M1100 276c54 16 120 12 158-12" />
      </g>
    </>
  ),
  // 天空神殿の大理石の床
  temple: (
    <>
      <Tone id="gr-gloss" c={['#ffffffd0', '#ffffff00']} />
      <Tone id="gr-rim" c={['#fff2b0', '#d8a23c', '#8a5c18']} />
      <path d="M-60 0h1720v900H-60z" fill="#dfe5f0" />
      <Tiles width={92} fills={['#f8fafe', '#c6d2e6']} line="#cda24a" />
      <g fill="none" stroke="#9fb0cc" strokeWidth="3" strokeLinecap="round" opacity=".6">
        <path d="M350 110q40 14 70 6t60 16M1050 60q36 8 60 2t50 12M720 230q50 20 90 6t80 24M1190 210q40 18 80 6M560 60q30 8 60 2" />
      </g>
      <path d="M-60 0h1720v90H-60z" fill="url(#gr-gloss)" />
      <path d="M-60-8h1720V8H-60z" fill="url(#gr-rim)" />
      <g className="ground-light" fill="#fff6c8">
        <ellipse cx="800" cy="130" rx="420" ry="46" opacity=".35" />
      </g>
    </>
  ),
}

/** 戦いの場の地面。奥の端を戦いの場の中ほどに置き、画面の下まで続ける */
export function BattleGround({ run }: { run: RunState }) {
  const stage = themeHere(run).climb?.stage(currentNode(run)?.layer ?? 0)
  const { world } = realmHere(run)
  const ground: Ground = stage ?? (world === 'fantasy' ? 'meadow' : world)
  return (
    <svg aria-hidden className="battle-ground" data-ground={ground} viewBox="0 0 1600 900" preserveAspectRatio="xMidYMin slice">
      {GROUNDS[ground]}
      {/* 手札のまわりは暗くして、文字を読みやすくする */}
      <Tone id="gr-shade" c={['#05081000', '#050810b0', '#050810e0']} />
      <path d="M-60 200h1720v700H-60z" fill="url(#gr-shade)" />
    </svg>
  )
}
