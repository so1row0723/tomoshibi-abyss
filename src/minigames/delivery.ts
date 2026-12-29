/**
 * ミニゲーム「深海の宅配便」の物理。画面には触れず、dive を少しずつ進めるだけ。
 * 長押しで浮き、離すと沈む。急に速さを変えると、吊るした荷物が振り子のように揺れる。
 */

export const VIEW = { width: 400, height: 300 }
/** 画面の中での潜水艇の横の位置 */
export const SUB_X = 90
export const CEILING = 12
export const FLOOR = 284
/** 海底基地までの距離。1分ほどで着く */
export const COURSE = 4700
export const HULL = 3
export const STEP = 1 / 120

export type Cargo = 'bomb' | 'treasure'

/** 積み荷の違い。swing は揺れが安全な角度を超えたとき、hit はぶつかったときに減る、荷物の無事さ */
export const CARGOS: Record<Cargo, { name: string; mark: string; safe: number; swing: number; hit: number; rate: number; note: string }> = {
  bomb: { name: '爆弾', mark: '💣', safe: 0.42, swing: 130, hit: 40, rate: 1.5, note: '揺らしすぎると爆発！ スコア1.5倍' },
  treasure: { name: '宝箱', mark: '💰', safe: 0.7, swing: 40, hit: 22, rate: 1, note: '頑丈で、はじめての人向け' },
}

export type Obstacle =
  | { kind: 'rock'; x: number; half: number; height: number; from: 'floor' | 'ceiling' }
  /** 岩穴から伸び縮みする巨大ウツボ */
  | { kind: 'burrow'; x: number; phase: number }
  /** 向こうから泳いでくる巨大ウツボ */
  | { kind: 'swimmer'; x: number; y: number }

export interface Dive {
  cargo: Cargo
  time: number
  x: number
  y: number
  vx: number
  vy: number
  /** 荷物の傾き（ラジアン）と、その速さ */
  swing: number
  spin: number
  /** 荷物の無事さ。0になると失敗 */
  health: number
  hull: number
  /** この時刻までは、続けてぶつからない */
  safeUntil: number
  obstacles: Obstacle[]
  pearls: { x: number; y: number; taken: boolean }[]
  status: 'diving' | 'delivered' | 'exploded' | 'spilled' | 'sunk'
}

/** 種から決まる乱数。同じ種なら、同じコースになる */
function random(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** 泳いでくるウツボに気づく距離と、潜水艇が1進む間に近づいてくる長さ */
const NOTICE = 420
const RUSH = 0.6

function layCourse(seed: number): Pick<Dive, 'obstacles' | 'pearls'> {
  const next = random(seed)
  const obstacles: Obstacle[] = []
  const pearls: Dive['pearls'] = []
  let from: 'floor' | 'ceiling' = 'floor'
  for (let x = 430, i = 0; x < COURSE - 330; x += 205 + next() * 45, i++) {
    const roll = next()
    // はじめの3つは岩だけにして、操作に慣れてもらう
    if (i > 2 && roll < 0.25) {
      obstacles.push({ kind: 'burrow', x, phase: next() * 6 })
      pearls.push({ x, y: 60, taken: false })
    } else if (i > 2 && roll < 0.45) {
      // すれ違うのは、置いた場所より手前になる
      const high = next() < 0.5
      obstacles.push({ kind: 'swimmer', x: x + (NOTICE * RUSH) / (1 + RUSH), y: high ? 80 : 215 })
      pearls.push({ x, y: high ? 205 : 70, taken: false })
    } else {
      if (next() < 0.8) from = from === 'floor' ? 'ceiling' : 'floor'
      const height = 100 + next() * 40
      obstacles.push({ kind: 'rock', x, half: 28 + next() * 14, height, from })
      pearls.push({ x, y: from === 'floor' ? CEILING + 55 : FLOOR - 80, taken: false })
    }
  }
  return { obstacles, pearls }
}

export const startDive = (cargo: Cargo, seed: number): Dive => ({
  cargo,
  time: 0,
  x: 0,
  y: 130,
  vx: 80,
  vy: 0,
  swing: 0,
  spin: 0,
  health: 100,
  hull: HULL,
  safeUntil: 0,
  ...layCourse(seed),
  status: 'diving',
})

/** 荷物の中心 */
export const cargoAt = ({ x, y, swing }: Dive) => ({ x: x + Math.sin(swing) * 24, y: y + 10 + Math.cos(swing) * 20 })

/** 岩穴のウツボの、頭の高さ */
export const burrowHead = (phase: number, time: number) => FLOOR - 95 - Math.sin(time * 1.9 + phase) * 42

/** 泳ぐウツボの、頭から尾までの点 */
export const swimmerBody = ({ x, y }: { x: number; y: number }, dive: Pick<Dive, 'x'>) => {
  const head = x - RUSH * Math.max(0, dive.x - (x - NOTICE))
  return Array.from({ length: 7 }, (_, i) => ({ x: head + i * 17, y: y + Math.sin(dive.x / 45 + i * 0.75) * 15 }))
}

const near = (a: { x: number; y: number }, b: { x: number; y: number }, reach: number) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2 < reach * reach

function touches(dive: Dive, obstacle: Obstacle): boolean {
  if (Math.abs(obstacle.x - dive.x) > NOTICE) return false
  const parts = [{ x: dive.x - 9, y: dive.y, r: 9 }, { x: dive.x + 9, y: dive.y, r: 9 }, { ...cargoAt(dive), r: 6 }]
  return parts.some((part) => {
    if (obstacle.kind === 'rock') {
      const depth = obstacle.from === 'floor' ? FLOOR - part.y : part.y - CEILING
      if (depth > obstacle.height + part.r * 0.6) return false
      return Math.abs(part.x - obstacle.x) < obstacle.half * (1 - Math.max(0, depth) / obstacle.height) + part.r * 0.7
    }
    if (obstacle.kind === 'burrow') {
      const top = burrowHead(obstacle.phase, dive.time)
      return near(part, { x: obstacle.x, y: Math.max(top, part.y) }, part.r + 12)
    }
    return swimmerBody(obstacle, dive).some((point) => near(part, point, part.r + 11))
  })
}

/** この1歩で起きたこと。音と演出に使う */
export type DiveEvent = 'hit' | 'pearl' | 'delivered' | 'exploded' | 'spilled' | 'sunk'

/** dt 秒だけ進める。dive を書き換え、起きたことを返す */
export function advance(dive: Dive, rising: boolean, dt = STEP): DiveEvent[] {
  if (dive.status !== 'diving') return []
  const events: DiveEvent[] = []
  const { safe, swing, hit } = CARGOS[dive.cargo]
  dive.time += dt
  dive.vy = Math.max(-120, Math.min(120, (dive.vy + (rising ? -235 : 195) * dt) * Math.exp(-1.2 * dt)))
  const push = ((rising ? 104 : 76) - dive.vx) * 3.5
  dive.vx += push * dt
  dive.x += dive.vx * dt
  dive.y += dive.vy * dt
  // 天井と海底では、そっと止まる
  const top = CEILING + 14
  const bottom = FLOOR - 40
  if (dive.y < top || dive.y > bottom) {
    dive.y = Math.max(top, Math.min(bottom, dive.y))
    dive.vy = 0
  }
  dive.spin += (-7.5 * Math.sin(dive.swing) - (push / 12) * Math.cos(dive.swing) - 1.6 * dive.spin) * dt
  dive.swing += dive.spin * dt
  dive.health -= Math.max(0, Math.abs(dive.swing) - safe) * swing * dt

  if (dive.time >= dive.safeUntil && dive.obstacles.some((obstacle) => touches(dive, obstacle))) {
    dive.hull--
    dive.health -= hit
    dive.safeUntil = dive.time + 1.4
    dive.vy = dive.y > (CEILING + FLOOR) / 2 ? -70 : 70
    dive.spin += dive.spin < 0 ? -1.8 : 1.8
    events.push('hit')
  }
  for (const pearl of dive.pearls) {
    if (!pearl.taken && near(dive, pearl, 24)) {
      pearl.taken = true
      events.push('pearl')
    }
  }
  dive.health = Math.max(0, dive.health)
  if (dive.health === 0) dive.status = dive.cargo === 'bomb' ? 'exploded' : 'spilled'
  else if (dive.hull <= 0) dive.status = 'sunk'
  else if (dive.x >= COURSE) dive.status = 'delivered'
  if (dive.status !== 'diving') events.push(dive.status)
  return events
}

export const pearlCount = ({ pearls }: Dive) => pearls.filter(({ taken }) => taken).length

/** 届けたときの点数。届けられなければ0 */
export const deliveryScore = (dive: Dive) =>
  dive.status === 'delivered' ? Math.round((Math.ceil(dive.health) * 5 + dive.hull * 100 + pearlCount(dive) * 20) * CARGOS[dive.cargo].rate) : 0
