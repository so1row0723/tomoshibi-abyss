import type { ReactNode } from 'react'

/** 主人公と敵の絵で共用する部品。敵はすべて左（主人公の方）を向く */
export interface EnemyLook {
  art: ReactNode
  /** 待機中の動き。swim は水に漂う、float は宙に浮く、breathe は地面に立って息をする */
  motion: 'swim' | 'float' | 'breathe'
  /** 通常より大きく描く敵。boss は横長の広い画面（320×250）に描く */
  size?: 'elite' | 'boss'
}

/** 輪郭線の色 */
export const LINE = '#0a0e16'

/** 上から下（tilt を付けると左上から右下）への色の移り変わり。fill="url(#id)" で使う */
export function Tone({ id, c, tilt = false }: { id: string; c: string[]; tilt?: boolean }) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2={tilt ? 1 : 0} y2="1">
      {c.map((color, i) => (
        <stop key={i} offset={i / (c.length - 1)} stopColor={color} />
      ))}
    </linearGradient>
  )
}

/** 中心から外へ消えていく光 */
export function Glow({ id, color, x, y, r, opacity = 0.75 }: { id: string; color: string; x: number; y: number; r: number; opacity?: number }) {
  return (
    <>
      <radialGradient id={id}>
        <stop stopColor={color} stopOpacity={opacity} />
        <stop offset="1" stopColor={color} stopOpacity="0" />
      </radialGradient>
      <circle className="art-glow" cx={x} cy={y} r={r} fill={`url(#${id})`} />
    </>
  )
}

/** 輪郭線の付いた形のまとまり */
export function Ink({ children, w = 3 }: { children: ReactNode; w?: number }) {
  return (
    <g stroke={LINE} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round">
      {children}
    </g>
  )
}

/**
 * 攻撃のときに振り抜く、武器や腕。at は握りや肩の位置、turn は振る角度（時計回りが正）、push は突き出す距離。
 * 動かすのは fx/unitMotion.ts
 */
export function Swing({ at, turn = 0, push = 0, children }: { at: string; turn?: number; push?: number; children: ReactNode }) {
  return (
    <g className="art-weapon" data-turn={turn} data-push={push} style={{ transformOrigin: at }}>
      {children}
    </g>
  )
}

/** 腕・脚・触手など、太さのそろった部分。左上に光が当たる */
export function Limb({ d, w, c, hi = '#fff', className }: { d: string; w: number; c: string; hi?: string; className?: string }) {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d={d} stroke={LINE} strokeWidth={w + 6} />
      <path d={d} stroke={c} strokeWidth={w} />
      <path d={d} stroke={hi} strokeWidth={w * 0.22} opacity=".45" transform={`translate(${-w * 0.22} ${-w * 0.2})`} />
    </g>
  )
}

/** 左を向いた頭蓋骨。(0,0) が目のあたり */
export function Skull({ x, y, size = 1, bone, shade, eye }: { x: number; y: number; size?: number; bone: string; shade: string; eye: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <Ink>
        <path d="M-20 22-22 40-8 46 14 40 20 20z" fill={shade} />
        <path d="M-30 2C-32-26-8-40 12-35 34-30 41-8 32 10 27 19 20 20 16 25L12 31-22 31-25 24-31 21-27 13-34 9z" fill={bone} />
      </Ink>
      <path d="M12-33C32-28 39-8 31 9 26 18 20 19 16 24L6 26C22 10 26-14 12-33z" fill={shade} opacity=".7" />
      <path d="M-5 8q10 6 18 0M2-28l5 9-5 6" fill="none" stroke={shade} strokeWidth="2.500" strokeLinecap="round" />
      <ellipse cx="-10" cy="0" rx="9" ry="9.500" fill="#120c12" />
      <ellipse cx="-27" cy="1" rx="4" ry="8" fill="#120c12" />
      <circle cx="-13" cy="1" r="4" fill={eye} />
      <circle cx="-28" cy="2" r="2.400" fill={eye} />
      <path d="M-25 11l-3 8 7-1z" fill="#120c12" />
      <path d="M-20 26v9M-13 27v10M-5 27v10M3 27v8M-23 31h30" stroke="#2a2024" strokeWidth="2" />
    </g>
  )
}
