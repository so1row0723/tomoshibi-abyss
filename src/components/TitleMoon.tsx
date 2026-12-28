import { useRef } from 'react'
import { sfx } from '../fx/sound'
import { reducedMotion } from '../fx/timing'

/** 餅つきをするウサギの影 */
function Rabbit() {
  return (
    <g data-moon="rabbit" fill="#9a7433" stroke="#9a7433" strokeLinecap="round" strokeLinejoin="round" opacity="0.8">
      {/* 杵。振り上げたところ */}
      <path d="M96 122 62 74" fill="none" strokeWidth="5" />
      <path d="M41 74 59 57 72 71 54 88z" strokeWidth="4" />
      {/* 臼 */}
      <path d="M44 128H90L86 140C83 144 79 146 77 152H84V157H50V152H57C55 146 51 144 48 140z" />
      <path d="M50 126C52 114 82 114 84 126z" fill="#fff6d2" stroke="none" />
      {/* 耳・頭・体・しっぽ */}
      <path d="M99 72C90 52 90 30 100 27 111 26 114 48 112 70zM114 70C117 48 128 31 137 35 144 41 135 61 124 75z" />
      <ellipse cx="110" cy="87" rx="24" ry="20" />
      <path d="M108 104C94 114 96 146 104 157H148C160 142 152 110 130 102z" />
      <circle cx="153" cy="143" r="8" />
      <path d="M116 120 88 110M120 130 96 122" fill="none" strokeWidth="10" />
      <ellipse cx="99" cy="85" rx="2.600" ry="3.400" fill="#fff6d2" stroke="none" />
    </g>
  )
}

/** 左上の空いている所に書いた「IT IS COOL...」。色は描いた人（親）の線に合わせる */
function Cool() {
  return (
    <g data-moon="cool" transform="translate(46 51) rotate(-25)">
      <path d="M10-11l0 8M14-11l8-1M18-11l0 8M32-12l0 9" strokeWidth="2.300" />
      <path d="M42-11c-4-3-8 1-4 3 6 2 4 7-3 4" strokeWidth="1.900" />
      <path d="M8 1C3-1-1 2 0 5c1 5 6 4 9 1M25 0c-5 1-4 9 1 8 5-1 4-9-1-8" strokeWidth="2" />
      <path d="M15 1c-5 0-5 8 0 8 5 0 5-8 0-8M33 0l0 8 6-1" strokeWidth="2.400" />
      <path d="M43 7l.1 0M47 6.500l.1 0M51 7l.1 0" strokeWidth="2.600" />
    </g>
  )
}

/** 道化師が、ウサギの鼻先に描きなぐった、ピエロの赤い鼻。塗りは輪からはみ出している */
function Scrawl() {
  return (
    <g data-moon="scrawl" fill="none" stroke="#1c1722" strokeLinecap="round" strokeLinejoin="round">
      <g stroke="#e0241c" transform="translate(16 20) scale(0.8)">
        <path d="M79 87l12-4-15 9 20-6-21 11 21-5-18 10 16-3-9 5" strokeWidth="4.200" />
        <path d="M87 80C74 79 70 94 78 101 88 108 101 100 99 89 97 80 86 77 80 83" strokeWidth="2.400" />
      </g>
      <Cool />
    </g>
  )
}

/** 道化師が、ウサギの顔の上からクレヨンで描いた、ゆるいピエロ。線はわざと閉じず、太さもそろえない */
function Doodle() {
  return (
    <g data-moon="doodle" fill="none" stroke="#51465c" strokeLinecap="round" strokeLinejoin="round">
      {/* 線とずれた、色のかたまり */}
      <g stroke="none">
        <path d="M84 70c14-13 54-12 62 9 8 24-10 38-38 38-30 1-40-24-24-47z" fill="rgb(255 251 238 / 0.85)" />
        <path d="M103 60c1-13 7-25 16-29 8-3 15 2 17 9-5 3-5 11-4 20-10 4-20 4-29 0z" fill="rgb(255 212 92 / 0.8)" />
      </g>
      {/* くるくる巻いた髪 */}
      <path d="M82 73c-9-10-23-3-19 7 4 9 17 4 13-4-5-8-23 2-20 14 3 11 18 8 16-1-2-8-16-3-13 8 2 8 12 9 18 4" stroke="#6aa9dc" strokeWidth="3.600" />
      <path d="M139 70c6-12 22-10 21 1-1 10-15 8-13 0 3-9 21-3 21 9 0 11-14 12-15 3 0-8 14-8 14 3 0 9-10 13-18 9" stroke="#f08fae" strokeWidth="3" />
      {/* つぶれた大福のような、いびつな顔の輪 */}
      <path d="M92 61C72 66 65 92 75 106c9 13 30 12 46 10 20-2 33-11 29-28C146 71 130 58 108 60 95 60 85 66 79 75" strokeWidth="3" />
      {/* 先がへたって、玉が垂れた帽子 */}
      <path d="M97 58C100 44 107 33 117 30c8-2 15 2 18 9M134 41c-6 4-7 10-5 17" stroke="#e8a326" strokeWidth="3.400" />
      <path d="M137 40c-6 2-4 11 3 10 7-2 5-12-3-10" stroke="#f08fae" strokeWidth="2.800" />
      {/* 離れすぎた点の目と、困った眉 */}
      <path d="M88 87l0 1" strokeWidth="5.500" />
      <path d="M134 84l0 .5" strokeWidth="4" />
      <path d="M79 80c5-1 8-3 10-7M129 71c2 4 6 6 12 6" strokeWidth="2.400" />
      {/* 中心のずれた、ぐるぐるの赤い鼻と、鼻水 */}
      <path d="M113 100c2 3 0 6 2 8 2 2 5 0 3-3" stroke="#7cc3e6" strokeWidth="2.400" />
      <path d="M108 90c-6-1-7 7-1 8 9 1 10-11 0-13-13-1-15 17-1 18 10 0 15-9 11-17" stroke="#ee5b50" strokeWidth="3" />
      {/* へにゃへにゃの口から出た舌と、ほっぺ */}
      <path d="M95 109c1 7 9 6 8-1" fill="#f9b4ba" stroke="#ec7f8b" strokeWidth="2" />
      <path d="M86 107c3-4 6 3 10 1 4-3 6 2 10 1 4-3 7 3 11 1 4-3 7 1 10-3" strokeWidth="2.800" />
      <path d="M78 96l2 4M83 95l1 4M134 94l2 4M139 92l2 4" stroke="#f7a3a8" strokeWidth="2.600" />
      {/* 一筆書きの蝶ネクタイ */}
      <path d="M112 131c-10-11-24-8-22 2 3 9 19 0 24-3 9-7 20-6 19 2-2 9-15 5-23-3" stroke="#4f9f78" strokeWidth="3.200" />
      {/* 手書きの「ハハハ」。右へ行くほど小さい */}
      <path d="M76 164c0 5-2 8-6 11M84 163c1 5 3 8 7 10" strokeWidth="3" />
      <path d="M101 166c0 4-2 7-5 9M108 165c1 4 3 6 6 8" strokeWidth="2.500" />
      <path d="M123 164c0 3-1 5-4 7M128 163c1 3 3 5 5 6" strokeWidth="2.200" />
      <Cool />
    </g>
  )
}

/**
 * タイトルの月。道化師での制覇が0回なら満月、1回でウサギが現れ、2回でその鼻に赤丸が落書きされ、3回以上でゆるいピエロの落書きになる。
 * 落書きされた月だけは押せて、情けないラッパが鳴る
 */
export function TitleMoon({ clears }: { clears: number }) {
  const ref = useRef<HTMLButtonElement>(null)
  const art = (
    <svg viewBox="0 0 200 200" aria-hidden className="block w-full overflow-visible">
      <defs>
        <radialGradient id="moon-face" cx="0.38" cy="0.32" r="0.75">
          <stop offset="0" stopColor="#fffdf0" />
          <stop offset="0.6" stopColor="#ffefb8" />
          <stop offset="1" stopColor="#e9c779" />
        </radialGradient>
      </defs>
      <circle cx="100" cy="100" r="86" fill="url(#moon-face)" />
      <g fill="#d9b765" opacity="0.32">
        <ellipse cx="60" cy="52" rx="17" ry="13" />
        <ellipse cx="143" cy="66" rx="12" ry="10" />
        <ellipse cx="128" cy="140" rx="22" ry="16" />
        <ellipse cx="54" cy="118" rx="13" ry="15" />
        <circle cx="96" cy="88" r="8" />
        <circle cx="92" cy="160" r="6" />
        <circle cx="106" cy="32" r="5" />
      </g>
      {clears >= 1 && <Rabbit />}
      {clears === 2 && <Scrawl />}
      {clears >= 3 && <Doodle />}
    </svg>
  )
  if (clears < 2) return <div className="title-moon">{art}</div>
  const honk = () => {
    sfx.honk()
    if (reducedMotion()) return
    // 鼻を押されたように、2度つぶれる
    ref.current!.animate(
      [
        { scale: '1' },
        { scale: '1.1 0.86', offset: 0.12 },
        { scale: '1', offset: 0.3 },
        { scale: '1.16 0.78', offset: 0.45 },
        { scale: '0.96 1.05', offset: 0.85 },
        { scale: '1' },
      ],
      { duration: 850, easing: 'ease-out' },
    )
  }
  return (
    <button ref={ref} type="button" aria-label="落書きされた月" onClick={honk} className="title-moon title-moon-doodled">
      {art}
    </button>
  )
}
