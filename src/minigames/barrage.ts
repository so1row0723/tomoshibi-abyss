/** 「絶対押すなボタン」の弾幕ステージの動き。長さは画面のピクセル、時間は秒 */

export interface Point {
  x: number
  y: number
}
export interface Shot extends Point {
  vx: number
  vy: number
  /** 追いかけてくる弾の、残りの寿命。まっすぐ飛ぶ弾は null */
  chase: number | null
}
export type Killer = 'core' | 'laser' | 'ring' | 'hunter'
export interface Barrage {
  width: number
  height: number
  /** 始まりの警告の間はマイナス。SURVIVE まで耐えれば勝ち */
  time: number
  /** 回転レーザーの向き。中央を通る1本の線で、両側に伸びる */
  angle: number
  spin: 1 | -1
  shots: Shot[]
  nextRing: number
  nextHunter: number
  you: Point
  /** 何に当たったか */
  killer: Killer | null
  random: () => number
}

/** 耐える時間と、撃ち始めるまでの警告 */
export const SURVIVE = 8
export const WARNING = 1.5
/** 中央のバリア・弾・自分・レーザーの半径 */
export const CORE = 62
export const SHOT = 6
export const YOU = 3
export const BEAM = 4

const SPIN_SPEED = 0.55
/** この時刻に、レーザーの回る向きがひっくり返る */
const REVERSE_AT = 4.5
const RING = { every: 1.15, shots: 14, speed: 92 }
/** near から far までの距離から撃つ。寿命は far まで届く長さにする。届かないと、隅でじっとしていれば耐えられてしまう */
const HUNTER = { every: 1.5, speed: 105, turn: 1.4, life: 5, near: 130, far: 420 }

export function startBarrage(width: number, height: number, you: Point, random: () => number): Barrage {
  return { width, height, time: -WARNING, angle: random() * Math.PI, spin: random() < 0.5 ? 1 : -1, shots: [], nextRing: 0, nextHunter: 0.6, you, killer: null, random }
}

/** 点 p から、線分 a-b までの距離。すばやく動かして弾をすり抜けるのを防ぐ */
function distance(p: Point, a: Point, b: Point) {
  const [dx, dy] = [b.x - a.x, b.y - a.y]
  const length = dx * dx + dy * dy
  const t = length ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / length)) : 0
  return Math.hypot(a.x + dx * t - p.x, a.y + dy * t - p.y)
}

function shootRing(state: Barrage) {
  const offset = state.random() * Math.PI * 2
  for (let i = 0; i < RING.shots; i++) {
    const angle = offset + (i / RING.shots) * Math.PI * 2
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)]
    state.shots.push({ x: state.width / 2 + cos * CORE, y: state.height / 2 + sin * CORE, vx: cos * RING.speed, vy: sin * RING.speed, chase: null })
  }
}

/** 壁から、追いかけてくる弾を撃つ。近すぎてよけられない所や、遠すぎて届かない所からは出さない */
function shootHunter(state: Barrage) {
  const { width, height, you, random } = state
  let from: Point = { x: you.x < width / 2 ? Math.min(width, you.x + HUNTER.far) : Math.max(0, you.x - HUNTER.far), y: you.y < height / 2 ? height : 0 }
  for (let i = 0; i < 8; i++) {
    const along = random()
    const wall = [
      { x: along * width, y: 0 },
      { x: along * width, y: height },
      { x: 0, y: along * height },
      { x: width, y: along * height },
    ][Math.floor(random() * 4)]
    const gap = Math.hypot(wall.x - you.x, wall.y - you.y)
    if (gap > HUNTER.near && gap < HUNTER.far) {
      from = wall
      break
    }
  }
  const angle = Math.atan2(you.y - from.y, you.x - from.x)
  state.shots.push({ ...from, vx: Math.cos(angle) * HUNTER.speed, vy: Math.sin(angle) * HUNTER.speed, chase: HUNTER.life })
}
function chase(shot: Shot, you: Point, dt: number) {
  const now = Math.atan2(shot.vy, shot.vx)
  const gap = Math.atan2(you.y - shot.y, you.x - shot.x) - now
  const turn = Math.atan2(Math.sin(gap), Math.cos(gap))
  const angle = now + Math.max(-HUNTER.turn * dt, Math.min(HUNTER.turn * dt, turn))
  shot.vx = Math.cos(angle) * HUNTER.speed
  shot.vy = Math.sin(angle) * HUNTER.speed
}

/** dt 秒進めて、自分を to へ動かす。枠の外へは逃げられない */
export function advanceBarrage(state: Barrage, to: Point, dt: number): 'on' | 'hit' | 'clear' {
  const from = state.you
  const you = { x: Math.max(0, Math.min(state.width, to.x)), y: Math.max(0, Math.min(state.height, to.y)) }
  state.you = you
  state.time += dt
  if (state.time < 0) return 'on'
  if (state.time >= SURVIVE) return 'clear'

  const center = { x: state.width / 2, y: state.height / 2 }
  // レーザーの線から見て、どちら側にどれだけ離れているか
  const side = (p: Point) => (p.x - center.x) * Math.sin(state.angle) - (p.y - center.y) * Math.cos(state.angle)
  const before = side(from)
  state.angle += SPIN_SPEED * state.spin * Math.max(-1, Math.min(1, (REVERSE_AT - state.time) * 2)) * dt
  const after = side(you)

  if (state.time >= state.nextRing) {
    shootRing(state)
    state.nextRing += RING.every
  }
  if (state.time >= state.nextHunter) {
    shootHunter(state)
    state.nextHunter += HUNTER.every
  }
  for (const shot of state.shots) {
    if (shot.chase !== null) {
      chase(shot, you, dt)
      shot.chase -= dt
    }
    shot.x += shot.vx * dt
    shot.y += shot.vy * dt
  }
  state.shots = state.shots.filter(({ x, y, chase }) => (chase === null || chase > 0) && x > -20 && y > -20 && x < state.width + 20 && y < state.height + 20)

  const touched = state.shots.find((shot) => distance(shot, from, you) < SHOT + YOU)
  if (distance(center, from, you) < CORE) state.killer = 'core'
  else if (Math.abs(after) < BEAM + YOU || before * after < 0) state.killer = 'laser'
  else if (touched) state.killer = touched.chase === null ? 'ring' : 'hunter'
  return state.killer ? 'hit' : 'on'
}
