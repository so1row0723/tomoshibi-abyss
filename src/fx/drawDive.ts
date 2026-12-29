/** ミニゲーム「深海の宅配便」の絵。すべて canvas に描く。計算は minigames/delivery.ts */

import { burrowHead, CARGOS, cargoAt, CEILING, COURSE, type Dive, FLOOR, HULL, pearlCount, SUB_X, swimmerBody, VIEW } from '../minigames/delivery'

export interface Spark {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  color: string
}

type Ctx = CanvasRenderingContext2D

const { width: W, height: H } = VIEW

function shape(ctx: Ctx, points: [number, number][], fill: string, stroke?: string, line = 2) {
  ctx.beginPath()
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
  ctx.closePath()
  ctx.fillStyle = fill
  ctx.fill()
  if (!stroke) return
  ctx.strokeStyle = stroke
  ctx.lineWidth = line
  ctx.lineJoin = 'round'
  ctx.stroke()
}

function disc(ctx: Ctx, x: number, y: number, r: number, fill: string, stroke?: string, line = 2) {
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.fillStyle = fill
  ctx.fill()
  if (!stroke) return
  ctx.strokeStyle = stroke
  ctx.lineWidth = line
  ctx.stroke()
}

function drawSea(ctx: Ctx, dive: Dive) {
  const sea = ctx.createLinearGradient(0, 0, 0, H)
  sea.addColorStop(0, '#0f5570')
  sea.addColorStop(1, '#041722')
  ctx.fillStyle = sea
  ctx.fillRect(0, 0, W, H)
  // 遠くの山は、ゆっくり流れる
  ctx.fillStyle = 'rgb(3 24 36 / 0.65)'
  for (let i = -1; i < 5; i++) {
    const x = i * 130 - ((dive.x * 0.25) % 130)
    ctx.beginPath()
    ctx.moveTo(x, FLOOR)
    ctx.quadraticCurveTo(x + 60, 150 + (i & 1) * 30, x + 150, FLOOR)
    ctx.fill()
  }
  ctx.strokeStyle = 'rgb(190 240 250 / 0.35)'
  ctx.lineWidth = 1
  for (let i = 0; i < 14; i++) {
    const x = (((i * 71 - dive.x * 0.55) % (W + 40)) + W + 40) % (W + 40)
    const y = (((i * 97 - dive.time * (14 + (i % 5) * 5)) % H) + H) % H
    ctx.beginPath()
    ctx.arc(x, y, 1.5 + (i % 4), 0, Math.PI * 2)
    ctx.stroke()
  }
  ctx.fillStyle = '#0a2230'
  ctx.fillRect(0, 0, W, CEILING)
  ctx.fillStyle = '#4a3f2c'
  ctx.fillRect(0, FLOOR, W, H - FLOOR)
  ctx.fillStyle = '#6b5b3c'
  ctx.fillRect(0, FLOOR, W, 3)
}

/** 当たり判定の三角形より、少しだけ内側に見えないよう、輪郭をでこぼこにして重ねる */
function drawRock(ctx: Ctx, x: number, half: number, height: number, from: 'floor' | 'ceiling') {
  const base = from === 'floor' ? FLOOR + 6 : CEILING - 6
  const up = from === 'floor' ? -1 : 1
  const at = (dx: number, up1: number): [number, number] => [x + dx * half, base + up * (height + 6) * up1]
  shape(ctx, [at(-1.15, 0), at(-0.82, 0.3), at(-0.62, 0.36), at(-0.4, 0.68), at(-0.2, 0.74), at(0, 1), at(0.16, 0.84), at(0.36, 0.7), at(0.5, 0.48), at(0.8, 0.3), at(1.15, 0)], '#3f4a55', '#12181f', 3)
  shape(ctx, [at(-0.7, 0.1), at(-0.34, 0.6), at(-0.02, 0.88), at(-0.12, 0.5), at(-0.3, 0.12)], '#5d6b78')
}

function drawEelHead(ctx: Ctx, x: number, y: number, facing: 'left' | 'up', time: number) {
  ctx.save()
  ctx.translate(x, y)
  if (facing === 'up') ctx.rotate(Math.PI / 2)
  const bite = 3 + Math.sin(time * 7) * 3
  ctx.beginPath()
  ctx.ellipse(0, 0, 18, 13, 0, 0, Math.PI * 2)
  ctx.fillStyle = '#3f8a5c'
  ctx.fill()
  ctx.strokeStyle = '#0d2a1c'
  ctx.lineWidth = 2
  ctx.stroke()
  shape(ctx, [[-19, -bite], [-3, 2], [-19, bite + 4]], '#5b1020', '#0d2a1c', 1.5)
  ctx.fillStyle = '#fff'
  for (const [tx, ty, s] of [[-15, -bite + 1, 1], [-10, 0, 1], [-15, bite + 2, -1], [-10, 3, -1]]) {
    ctx.beginPath()
    ctx.moveTo(tx - 2, ty)
    ctx.lineTo(tx + 2, ty)
    ctx.lineTo(tx, ty + 5 * s)
    ctx.fill()
  }
  disc(ctx, -2, -7, 4, '#fff4a0', '#0d2a1c', 1.5)
  disc(ctx, -3, -7, 1.6, '#1a0a0a')
  ctx.restore()
}

function drawTube(ctx: Ctx, points: { x: number; y: number }[], width: number) {
  for (const [color, line] of [['#0d2a1c', width + 4], ['#3f8a5c', width], ['#7cc28a', width * 0.3]] as const) {
    ctx.beginPath()
    points.forEach(({ x, y }, i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
    ctx.strokeStyle = color
    ctx.lineWidth = line
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.stroke()
  }
}

function drawBase(ctx: Ctx, x: number, time: number) {
  if (x > W + 140) return
  ctx.fillStyle = '#8fa8b5'
  ctx.strokeStyle = '#14222b'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.arc(x + 85, FLOOR, 78, Math.PI, 0)
  ctx.fill()
  ctx.stroke()
  for (const dx of [45, 85, 125]) disc(ctx, x + dx, FLOOR - 34, 9, '#ffe27a', '#14222b', 3)
  shape(ctx, [[x - 8, FLOOR], [x - 8, FLOOR - 160], [x + 2, FLOOR - 160], [x + 2, FLOOR]], '#c9d6dc', '#14222b')
  shape(ctx, [[x + 2, FLOOR - 160], [x + 58, FLOOR - 146 + Math.sin(time * 4) * 3], [x + 2, FLOOR - 128]], '#e0483c', '#14222b')
  ctx.fillStyle = '#fff'
  ctx.font = 'bold 13px sans-serif'
  ctx.fillText('ゴール', x + 6, FLOOR - 140)
}

function drawSub(ctx: Ctx, dive: Dive, rising: boolean) {
  const cargo = cargoAt(dive)
  const { time, vy, health } = dive
  const cx = SUB_X + cargo.x - dive.x
  // ぶつかった直後は点滅する
  if (time < dive.safeUntil && Math.floor(time * 14) % 2) ctx.globalAlpha = 0.45
  ctx.strokeStyle = '#d8dde0'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(SUB_X, dive.y + 9)
  ctx.lineTo(cx, cargo.y - 5)
  ctx.stroke()
  ctx.save()
  ctx.translate(cx, cargo.y)
  ctx.rotate(-dive.swing)
  if (dive.status === 'exploded') disc(ctx, 0, 0, 24, '#ffb03a')
  else if (dive.cargo === 'bomb') {
    const danger = health < 45 && Math.floor(time * 8) % 2
    disc(ctx, 0, 1, 9, danger ? '#e23b2e' : '#262b33', '#05070a')
    disc(ctx, -3, -2, 2.4, '#8b95a3')
    disc(ctx, 3 + Math.sin(time * 30), -10, 2.6, '#ffb03a')
  } else {
    shape(ctx, [[-11, -4], [-9, -9], [9, -9], [11, -4], [11, 8], [-11, 8]], '#a5672f', '#2a1608')
    shape(ctx, [[-11, -3], [11, -3], [11, 0], [-11, 0]], '#ffd34d')
    disc(ctx, 0, 0, 2.6, '#fff3b0', '#2a1608', 1)
  }
  ctx.restore()

  ctx.save()
  ctx.translate(SUB_X, dive.y)
  ctx.rotate(vy * 0.0022)
  const spin = Math.sin(time * 40) * 7
  ctx.strokeStyle = '#d8dde0'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(-23, -spin)
  ctx.lineTo(-23, spin)
  ctx.stroke()
  shape(ctx, [[-6, -9], [-4, -17], [7, -17], [9, -9]], '#e0a92c', '#3a2608')
  ctx.beginPath()
  ctx.ellipse(0, 0, 21, 11, 0, 0, Math.PI * 2)
  ctx.fillStyle = '#ffce4a'
  ctx.fill()
  ctx.strokeStyle = '#3a2608'
  ctx.lineWidth = 2
  ctx.stroke()
  disc(ctx, 9, -1, 5, '#bff2ff', '#3a2608')
  disc(ctx, -5, -1, 3.4, '#bff2ff', '#3a2608', 1.5)
  if (rising) {
    ctx.strokeStyle = 'rgb(225 250 255 / 0.85)'
    ctx.lineWidth = 1.5
    for (const [dx, lag] of [[-10, 0], [-2, 0.3], [6, 0.6]]) {
      const fall = (time * 2.2 + lag) % 1
      ctx.globalAlpha = 1 - fall
      ctx.beginPath()
      ctx.arc(dx, 13 + fall * 16, 2 + fall * 2, 0, Math.PI * 2)
      ctx.stroke()
    }
  }
  ctx.restore()
  ctx.globalAlpha = 1
}

function drawHud(ctx: Ctx, dive: Dive) {
  ctx.fillStyle = 'rgb(3 14 22 / 0.72)'
  ctx.fillRect(0, 0, W, 25)
  ctx.font = 'bold 11px sans-serif'
  ctx.fillStyle = '#fff'
  ctx.textBaseline = 'middle'
  const { name } = CARGOS[dive.cargo]
  ctx.fillText(`${name}の無事`, 7, 13)
  const bar = (x: number, width: number, part: number, color: string) => {
    ctx.fillStyle = '#27414e'
    ctx.fillRect(x, 8, width, 10)
    ctx.fillStyle = color
    ctx.fillRect(x, 8, width * Math.max(0, Math.min(1, part)), 10)
  }
  bar(75, 72, dive.health / 100, dive.health > 60 ? '#7fe89a' : dive.health > 30 ? '#ffce4a' : '#ff5d4a')
  ctx.fillStyle = '#ff8d7a'
  ctx.fillText('♥'.repeat(Math.max(0, dive.hull)), 156, 13)
  ctx.fillStyle = '#5b6a72'
  ctx.fillText('♥'.repeat(HULL - Math.max(0, dive.hull)), 156 + ctx.measureText('♥').width * Math.max(0, dive.hull), 13)
  ctx.fillStyle = '#fff'
  ctx.fillText(`真珠${pearlCount(dive)}`, 200, 13)
  ctx.fillText('基地', 246, 13)
  bar(273, 118, dive.x / COURSE, '#7fd8ff')
  ctx.textBaseline = 'alphabetic'
  // 揺れが危ないときは、荷物のそばで知らせる
  if (dive.status === 'diving' && Math.abs(dive.swing) > CARGOS[dive.cargo].safe) {
    ctx.fillStyle = '#ff8d7a'
    ctx.font = 'bold 13px sans-serif'
    ctx.fillText('揺れすぎ！', SUB_X + 28, dive.y + 34)
  }
}

export function drawDive(ctx: Ctx, dive: Dive, { rising, shake, sparks }: { rising: boolean; shake: number; sparks: Spark[] }) {
  ctx.save()
  if (shake > 0) ctx.translate(Math.sin(shake * 90) * shake * 12, Math.cos(shake * 70) * shake * 12)
  drawSea(ctx, dive)
  const onScreen = (x: number) => x - dive.x + SUB_X
  for (const pearl of dive.pearls) {
    const x = onScreen(pearl.x)
    if (pearl.taken || x < -20 || x > W + 20) continue
    disc(ctx, x, pearl.y, 6, '#fdf6ff', '#a98bd0', 1.5)
    disc(ctx, x - 2, pearl.y - 2, 1.6, '#fff')
  }
  for (const obstacle of dive.obstacles) {
    const x = onScreen(obstacle.x)
    if (obstacle.kind === 'swimmer') {
      const body = swimmerBody(obstacle, dive).map((point) => ({ x: onScreen(point.x), y: point.y }))
      if (body[0].x > W + 30 || body[6].x < -30) continue
      drawTube(ctx, body, 19)
      drawEelHead(ctx, body[0].x, body[0].y, 'left', dive.time)
      continue
    }
    if (x < -70 || x > W + 70) continue
    if (obstacle.kind === 'rock') drawRock(ctx, x, obstacle.half, obstacle.height, obstacle.from)
    else {
      const top = burrowHead(obstacle.phase, dive.time)
      drawTube(ctx, [{ x, y: FLOOR + 10 }, { x: x + Math.sin(dive.time * 3) * 3, y: (top + FLOOR) / 2 }, { x, y: top + 4 }], 20)
      drawEelHead(ctx, x, top, 'up', dive.time)
      shape(ctx, [[x - 32, FLOOR + 6], [x - 22, FLOOR - 12], [x - 10, FLOOR - 4], [x + 8, FLOOR - 9], [x + 22, FLOOR - 13], [x + 32, FLOOR + 6]], '#3f4a55', '#12181f')
    }
  }
  drawBase(ctx, onScreen(COURSE), dive.time)
  drawSub(ctx, dive, rising)
  for (const { x, y, life, color } of sparks) {
    ctx.globalAlpha = Math.min(1, life * 2)
    disc(ctx, onScreen(x), y, 2.6, color)
  }
  ctx.globalAlpha = 1
  ctx.restore()
  drawHud(ctx, dive)
}
