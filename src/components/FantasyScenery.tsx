import type { ReactNode } from 'react'
import type { SkyStage } from '../data/themes'

interface CloudProps {
  x: number
  y: number
  size?: number
  fill?: string
  opacity?: number
}

function Cloud({ x, y, size = 1, fill = '#fff', opacity = 0.95 }: CloudProps) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${size})`}
      d="M-8 48C-40 48-42 14-12 10-8-18 36-24 48 0c16-22 58-14 58 12 34-2 38 36 4 36z"
      fill={fill}
      opacity={opacity}
    />
  )
}

/** 横に連なる雲海。y は雲の上端のおおよその高さ */
function CloudSea({ y, fill, width, step = 130, height = 500 }: { y: number; fill: string; width: number; step?: number; height?: number }) {
  const count = Math.ceil(width / step) + 1
  return (
    <g fill={fill}>
      {Array.from({ length: count }, (_, i) => (
        <circle key={i} cx={i * step} cy={y + step * 0.6 + ((i * 53) % 40)} r={step * 0.62} />
      ))}
      <path d={`M0 ${y + step * 0.6}h${width}v${height}H0z`} />
    </g>
  )
}

function Tree({ x, y, size = 1, dark, light }: { x: number; y: number; size?: number; dark: string; light: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <path d="M-10 0h20l-4-90h-12z" fill="#5a4030" />
      <path d="M0-250l62 96H34l48 74H-82l48-74h-28z" fill={dark} />
      <path d="M0-250l20 32-24 62 10 76h-88l48-74h-28z" fill={light} opacity=".55" />
    </g>
  )
}

const ORBS = Array.from({ length: 16 }, (_, i) => i)

/** 画面の奥に敷く、16:9 の景色。狭い画面では中央だけが見える */
const SCENES: Record<SkyStage, ReactNode> = {
  meadow: (
    <>
      <defs>
        <linearGradient id="meadow-sky" x2="0" y2="1">
          <stop stopColor="#3f9fe8" />
          <stop offset=".55" stopColor="#a8e0fa" />
          <stop offset="1" stopColor="#e4f8ee" />
        </linearGradient>
      </defs>
      <path d="M0 0h1600v900H0z" fill="url(#meadow-sky)" />
      <circle cx="1300" cy="150" r="120" fill="#fff6c4" opacity=".45" />
      <circle cx="1300" cy="150" r="66" fill="#fff3a8" />
      <g className="cloud-drift">
        <Cloud x={180} y={130} size={1.7} />
        <Cloud x={660} y={90} size={1.2} />
        <Cloud x={1080} y={250} size={1.5} />
        <Cloud x={420} y={300} size={0.9} />
      </g>
      <path d="M0 520q260-150 560-40t560-30 480 10v440H0z" fill="#8fd6a0" />
      <path d="M0 610q300-110 660-10t940-50v350H0z" fill="#5fbf63" />
      <path d="M0 720q420-110 860-20t740-20v220H0z" fill="#3f9e4c" />
      <g stroke="#2f8540" strokeWidth="5" strokeLinecap="round">
        <path d="M120 800l-8-26M128 800l4-30M420 830l-8-24M428 830l6-28M900 800l-6-26M908 800l6-26M1340 790l-8-26M1348 790l4-30M1180 860l-6-24M1188 860l6-26" />
      </g>
      <g>
        {[[80, 740], [230, 830], [360, 760], [560, 850], [1040, 850], [1240, 770], [1440, 830], [1530, 740]].map(([x, y], i) => (
          <g key={x} fill={['#fff', '#ffd35c', '#ff9db8'][i % 3]}>
            <circle cx={x - 9} cy={y} r="8" />
            <circle cx={x + 9} cy={y} r="8" />
            <circle cx={x} cy={y - 9} r="8" />
            <circle cx={x} cy={y + 9} r="8" />
            <circle cx={x} cy={y} r="6" fill="#f0a020" />
          </g>
        ))}
      </g>
    </>
  ),
  forest: (
    <>
      <defs>
        <linearGradient id="forest-sky" x2="0" y2="1">
          <stop stopColor="#1f8f86" />
          <stop offset=".5" stopColor="#6fdcb4" />
          <stop offset="1" stopColor="#1d6b57" />
        </linearGradient>
      </defs>
      <path d="M0 0h1600v900H0z" fill="url(#forest-sky)" />
      <g fill="#f4ffd0" className="light-beams">
        <path d="M620-20h110L500 900H240zM860-20h70l60 920H760zM1080-20h110l330 920h-280z" opacity=".22" />
      </g>
      <g opacity=".6">
        {[60, 230, 400, 1190, 1370, 1540].map((x, i) => (
          <Tree key={x} x={x} y={690} size={1.9 + (i % 3) * 0.25} dark="#2f9a7c" light="#6fdcb4" />
        ))}
      </g>
      {[-10, 170, 330, 1270, 1440, 1610].map((x, i) => (
        <Tree key={x} x={x} y={820} size={2.5 + (i % 2) * 0.5} dark="#12594a" light="#2fa07e" />
      ))}
      <g className="cloud-drift">
        <CloudSea y={690} width={1760} fill="#c8f5e4" />
      </g>
      <CloudSea y={790} width={1600} step={170} fill="#ecfff8" />
      {ORBS.map((i) => (
        <circle
          key={i}
          className="spirit-orb"
          style={{ animationDelay: `${-i * 0.7}s` }}
          cx={(i * 397) % 1600}
          cy={120 + ((i * 211) % 560)}
          r={6 + (i % 4) * 3}
          fill={i % 3 === 0 ? '#fff6b0' : '#c8fff0'}
        />
      ))}
    </>
  ),
  cloud: (
    <>
      <defs>
        <linearGradient id="gold-sky" x2="0" y2="1">
          <stop stopColor="#e89a3c" />
          <stop offset=".45" stopColor="#ffd77a" />
          <stop offset="1" stopColor="#fff3cc" />
        </linearGradient>
      </defs>
      <path d="M0 0h1600v900H0z" fill="url(#gold-sky)" />
      <g className="sun-rays" fill="#fffbe0" opacity=".45">
        <circle cx="800" cy="330" r="1000" fill="none" />
        {Array.from({ length: 12 }, (_, i) => (
          <path key={i} transform={`rotate(${i * 30} 800 330)`} d="M800 330 750-670h100z" />
        ))}
      </g>
      <circle cx="800" cy="330" r="130" fill="#fffbe6" />
      <g className="cloud-drift">
        <Cloud x={140} y={210} size={2.2} fill="#fff4d6" />
        <Cloud x={1220} y={150} size={2.4} fill="#fff4d6" />
        <Cloud x={420} y={80} size={1.2} fill="#ffe9b4" />
      </g>
      <CloudSea y={520} width={1600} step={190} fill="#ffd98c" />
      <g className="cloud-drift">
        <CloudSea y={620} width={1760} step={160} fill="#ffecc0" />
      </g>
      <CloudSea y={740} width={1600} step={200} fill="#fffaf0" />
    </>
  ),
  temple: (
    <>
      <defs>
        <linearGradient id="temple-sky" x2="0" y2="1">
          <stop stopColor="#2f7fd8" />
          <stop offset=".6" stopColor="#a4dcff" />
          <stop offset="1" stopColor="#fff6dc" />
        </linearGradient>
        <linearGradient id="marble">
          <stop stopColor="#d3dbe8" />
          <stop offset=".3" stopColor="#ffffff" />
          <stop offset=".7" stopColor="#f3f5fa" />
          <stop offset="1" stopColor="#b9c4d8" />
        </linearGradient>
        <linearGradient id="gold">
          <stop stopColor="#b8862b" />
          <stop offset=".4" stopColor="#ffe48a" />
          <stop offset="1" stopColor="#c8922f" />
        </linearGradient>
      </defs>
      <path d="M0 0h1600v900H0z" fill="url(#temple-sky)" />
      <g className="sun-rays" fill="#fff8d0" opacity=".38">
        <circle cx="800" cy="300" r="1000" fill="none" />
        {Array.from({ length: 16 }, (_, i) => (
          <path key={i} transform={`rotate(${i * 22.5} 800 300)`} d="M800 300 765-700h70z" />
        ))}
      </g>
      <circle cx="800" cy="300" r="190" fill="none" stroke="#ffe48a" strokeWidth="10" />
      <circle cx="800" cy="300" r="212" fill="none" stroke="#ffe48a" strokeWidth="4" strokeDasharray="4 22" strokeLinecap="round" />
      <g className="cloud-drift">
        <Cloud x={330} y={250} size={1.4} />
        <Cloud x={1140} y={190} size={1.6} />
        <CloudSea y={480} width={1760} step={150} fill="#e6f3ff" />
      </g>
      <CloudSea y={560} width={1600} step={180} fill="#ffffff" />
      {/* 奥の門。狭い画面でも見える */}
      <path d="M594 640V262a206 206 0 0 1 412 0v378h-44V262a162 162 0 0 0-324 0v378z" fill="url(#marble)" stroke="#c9a040" strokeWidth="4" />
      <path d="M580 252h72v20h-72zM948 252h72v20h-72z" fill="url(#gold)" />
      <path d="M776 34h48l-8 62h-32z" fill="url(#gold)" />
      {/* 床。大理石に金の目地 */}
      <path d="M0 640h1600v260H0z" fill="#f4f6fb" />
      <path d="M0 640h1600v14H0z" fill="url(#gold)" />
      <g stroke="#d9b45a" strokeWidth="4">
        <path d="M0 704h1600M0 790h1600M800 654v246M620 654 440 900M980 654l180 246M440 654 40 900M1160 654l400 246M260 654-200 900M1340 654l460 246" />
      </g>
      <path d="M690 654h220l110 246H580z" fill="#2f6fc4" opacity=".85" />
      <path d="M702 654 594 900M898 654l108 246" stroke="url(#gold)" strokeWidth="9" />
      {/* 手前の列柱 */}
      {[40, 268, 1222, 1450].map((x) => (
        <g key={x}>
          <path d={`M${x} 96h110v560H${x}z`} fill="url(#marble)" />
          <path d={`M${x + 24} 96v560M${x + 46} 96v560M${x + 68} 96v560M${x + 90} 96v560`} stroke="#c3ccdc" strokeWidth="5" />
          <path d={`M${x - 20} 64h150v34H${x - 20}zM${x - 16} 648h142v32H${x - 16}z`} fill="url(#gold)" />
        </g>
      ))}
      <path d="M0 0h440v66H0zM1160 0h440v66h-440z" fill="url(#marble)" />
      <path d="M0 56h440v10H0zM1160 56h440v10h-440z" fill="url(#gold)" />
    </>
  ),
}

/** ファンタジー世界の画面の背景。登った高さに応じて景色が変わる */
export function SkyBackdrop({ stage }: { stage: SkyStage }) {
  return (
    <div key={stage} aria-hidden className="sky-backdrop">
      <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="size-full">
        {SCENES[stage]}
      </svg>
    </div>
  )
}

/** 幕ごとに見せる高さの範囲。[上端, 高さ] */
const CLIMB_VIEWS = [
  [930, 666],
  [470, 640],
  [0, 700],
]

/** 地図の背景。下の草原から、森と雲を抜けて、上の神殿まで1枚につながっていて、今の幕の高さだけを見せる */
export function ClimbScenery({ act }: { act: number }) {
  const [top, height] = CLIMB_VIEWS[act]
  return (
    <svg viewBox={`0 ${top} 640 ${height}`} preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full rounded-[inherit]" aria-hidden>
      <defs>
        <linearGradient id="climb" x2="0" y2="1">
          <stop stopColor="#ffe08a" />
          <stop offset=".22" stopColor="#fff1c0" />
          <stop offset=".37" stopColor="#d4f6ea" />
          <stop offset=".47" stopColor="#6fdcb8" />
          <stop offset=".64" stopColor="#2fa588" />
          <stop offset=".7" stopColor="#58bfc0" />
          <stop offset=".75" stopColor="#6fc4f4" />
          <stop offset=".9" stopColor="#c8effc" />
          <stop offset="1" stopColor="#dff7ea" />
        </linearGradient>
      </defs>
      <path d="M0 0h640v1596H0z" fill="url(#climb)" />

      {/* 天空の神殿と黄金の雲 */}
      <g fill="#fffbe0" opacity=".55">
        {Array.from({ length: 14 }, (_, i) => (
          <path key={i} transform={`rotate(${i * 25.7} 320 130)`} d="M320 130 304-300h32z" />
        ))}
      </g>
      <g opacity=".85">
        <path d="M180 74 320 14l140 60z" fill="#fff" stroke="#d9a53c" strokeWidth="4" />
        <path d="M190 78h260v14H190z" fill="#f0c65a" />
        <path d="M204 92h22v110h-22zM256 92h22v110h-22zM362 92h22v110h-22zM414 92h22v110h-22z" fill="#fff" stroke="#e4cf9a" strokeWidth="2" />
      </g>
      <Cloud x={80} y={176} size={1.5} fill="#fff6dc" />
      <Cloud x={430} y={186} size={1.6} fill="#fff6dc" />
      <Cloud x={236} y={214} size={1.7} fill="#ffe9ae" />
      <Cloud x={20} y={60} size={0.8} fill="#fff6dc" />
      <g fill="#fff">
        <path d="m70 130 4 10 10 4-10 4-4 10-4-10-10-4 10-4zM570 110l4 10 10 4-10 4-4 10-4-10-10-4 10-4zM520 40l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" />
      </g>

      {/* 黄金の雲上 */}
      <Cloud x={500} y={300} size={1.3} fill="#ffe9ae" opacity={0.9} />
      <Cloud x={60} y={340} size={1.5} fill="#fff6dc" />
      <Cloud x={330} y={410} size={1.2} fill="#fff6dc" opacity={0.85} />
      <Cloud x={10} y={480} size={1.2} fill="#ffe9ae" opacity={0.75} />

      {/* 雲の回廊 */}
      <g transform="translate(0 250)">
        <Cloud x={20} y={310} size={1.6} opacity={0.9} />
        <Cloud x={470} y={330} size={1.5} opacity={0.9} />
        <Cloud x={250} y={390} size={1.1} opacity={0.7} />
        <Cloud x={-30} y={440} size={1.2} opacity={0.55} />
        <Cloud x={540} y={470} size={1.1} opacity={0.55} />
      </g>

      {/* 精霊の森。奥の木立を先に描く */}
      <g opacity=".45">
        <Tree x={70} y={950} size={0.7} dark="#23876e" light="#4fc09c" />
        <Tree x={250} y={930} size={0.55} dark="#23876e" light="#4fc09c" />
        <Tree x={430} y={945} size={0.6} dark="#23876e" light="#4fc09c" />
        <Tree x={590} y={960} size={0.75} dark="#23876e" light="#4fc09c" />
      </g>
      <g transform="translate(0 435)">
      <path d="M210 330 40 720h130zM360 320l-50 400h110zM470 330l60 390h110z" fill="#f4ffd0" opacity=".2" />
      <g opacity=".75">
        <Tree x={120} y={660} size={0.75} dark="#23876e" light="#4fc09c" />
        <Tree x={530} y={650} size={0.8} dark="#23876e" light="#4fc09c" />
        <Tree x={330} y={690} size={0.62} dark="#23876e" light="#4fc09c" />
      </g>
      <Tree x={18} y={706} size={1.15} dark="#125a4a" light="#2f9e7e" />
      <Tree x={622} y={710} size={1.2} dark="#125a4a" light="#2f9e7e" />
      {ORBS.map((i) => (
        <circle
          key={i}
          className="spirit-orb"
          style={{ animationDelay: `${-i * 0.7}s` }}
          cx={30 + ((i * 227) % 580)}
          cy={400 + ((i * 89) % 290)}
          r={3 + (i % 3) * 1.5}
          fill={i % 3 === 0 ? '#fff6b0' : '#e0fff6'}
        />
      ))}
      </g>

      {/* はじまりの草原 */}
      <Cloud x={520} y={1190} size={0.8} />
      <Cloud x={150} y={1200} size={0.7} />
      <g transform="translate(0 520)">
      <Cloud x={70} y={730} size={0.9} />
      <Cloud x={440} y={762} size={1} />
      <Cloud x={260} y={800} size={0.6} />
      <path d="M0 880q150-60 330-16t310-26v238H0z" fill="#a6e0a0" />
      <path d="M0 940q180-50 340-6t300-22v164H0z" fill="#72ca6c" />
      <path d="M0 1010q200-40 380 0t260-10v76H0z" fill="#4cae56" />
      {[[40, 1040], [120, 990], [210, 1052], [420, 1050], [520, 1000], [600, 1046], [310, 1000]].map(([x, y], i) => (
        <g key={x} fill={['#fff', '#ffd35c', '#ff9db8'][i % 3]}>
          <circle cx={x - 5} cy={y} r="4.500" />
          <circle cx={x + 5} cy={y} r="4.500" />
          <circle cx={x} cy={y - 5} r="4.500" />
          <circle cx={x} cy={y + 5} r="4.500" />
          <circle cx={x} cy={y} r="3.500" fill="#f0a020" />
        </g>
      ))}
      </g>
    </svg>
  )
}
