import { useEffect, useRef, useState } from 'react'
import { sfx } from '../fx/sound'
import { advanceBarrage, type Barrage as State, BEAM, CORE, type Killer, type Point, SHOT, startBarrage, SURVIVE, YOU } from '../minigames/barrage'
import { RedButton, type StageProps } from './ForbiddenParts'

const DEATHS: Record<Killer, string> = {
  core: 'バリアにビリビリッ！ 近づきすぎです！',
  laser: '回転レーザーで、まっぷたつ！',
  ring: '全方位弾に、自分から当たりに行きましたね！',
  hunter: '追尾弾からは、逃げきれませんでしたね！',
}

function draw(canvas: HTMLCanvasElement, { width, height, time, angle, shots, you }: State) {
  const ratio = Math.min(2, window.devicePixelRatio || 1)
  const [w, h] = [Math.round(width * ratio), Math.round(height * ratio)]
  if (canvas.width !== w || canvas.height !== h) Object.assign(canvas, { width: w, height: h })
  const g = canvas.getContext('2d')!
  g.setTransform(ratio, 0, 0, ratio, 0, 0)
  g.clearRect(0, 0, width, height)
  const [cx, cy] = [width / 2, height / 2]
  const disc = (x: number, y: number, r: number, color: string) => {
    g.fillStyle = color
    g.beginPath()
    g.arc(x, y, r, 0, Math.PI * 2)
    g.fill()
  }

  const [dx, dy] = [Math.cos(angle) * (width + height), Math.sin(angle) * (width + height)]
  const beam = (color: string, thick: number, dash: number[] = []) => {
    g.strokeStyle = color
    g.lineWidth = thick
    g.setLineDash(dash)
    g.beginPath()
    g.moveTo(cx - dx, cy - dy)
    g.lineTo(cx + dx, cy + dy)
    g.stroke()
    g.setLineDash([])
  }
  // 撃つ前は、レーザーの通り道を細い線で知らせる
  if (time < 0) beam('rgb(255 90 80 / 0.7)', 1.5, [8, 8])
  else {
    beam('rgb(255 50 40 / 0.35)', BEAM * 4)
    beam('#ff4a3a', BEAM * 2)
    beam('#fff', 2)
  }

  disc(cx, cy, CORE, 'rgb(255 60 50 / 0.18)')
  g.strokeStyle = `rgb(255 150 130 / ${0.75 + 0.25 * Math.sin(time * 14)})`
  g.lineWidth = 3
  g.beginPath()
  g.arc(cx, cy, CORE - 1.5, 0, Math.PI * 2)
  g.stroke()

  for (const { x, y, chase } of shots) {
    g.globalAlpha = chase === null ? 1 : Math.min(1, chase * 2)
    disc(x, y, SHOT, chase === null ? '#ff3b30' : '#ff9a1f')
    disc(x, y, SHOT * 0.45, '#fff')
  }
  g.globalAlpha = 1

  // 当たるのは、中心の小さな点だけ
  g.strokeStyle = '#8ff6ff'
  g.lineWidth = 2
  g.beginPath()
  g.arc(you.x, you.y, 11, 0, Math.PI * 2)
  g.stroke()
  disc(you.x, you.y, YOU + 0.5, '#fff')
}

/** 中央のボタンが撃つ弾幕を、カーソルでよけきる。指なら、どこをなぞっても動かせる */
export function Barrage({ onPass, onFail }: StageProps) {
  const [phase, setPhase] = useState<'wait' | 'run' | 'clear'>('wait')
  const [left, setLeft] = useState(SURVIVE)
  const area = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const target = useRef<Point | null>(null)

  // 枠の外に出ても追いかけられるよう、画面全体でカーソルを見る
  useEffect(() => {
    let finger: Point | null = null
    const move = (event: PointerEvent) => {
      const box = area.current!.getBoundingClientRect()
      const { width, height } = box
      const at = { x: event.clientX - box.left, y: event.clientY - box.top }
      const inside = at.x >= 0 && at.y >= 0 && at.x <= width && at.y <= height
      if (!target.current && !inside) return
      if (event.pointerType === 'mouse') target.current = at
      else {
        // 指で隠れないよう、指の動いた分だけ動かす
        target.current ??= { x: width / 2, y: height - 24 }
        if (event.type === 'pointermove' && finger)
          target.current = {
            x: Math.max(0, Math.min(width, target.current.x + (at.x - finger.x) * 1.2)),
            y: Math.max(0, Math.min(height, target.current.y + (at.y - finger.y) * 1.2)),
          }
        finger = at
      }
      setPhase((now) => (now === 'wait' ? 'run' : now))
    }
    addEventListener('pointermove', move)
    addEventListener('pointerdown', move)
    return () => {
      removeEventListener('pointermove', move)
      removeEventListener('pointerdown', move)
    }
  }, [])

  useEffect(() => {
    if (phase !== 'run') return
    const { clientWidth, clientHeight } = area.current!
    const state = startBarrage(clientWidth, clientHeight, target.current!, Math.random)
    let last: number | null = null
    let shots = 0
    let frame = requestAnimationFrame(function tick(now) {
      const dt = Math.min(0.05, (now - (last ?? now)) / 1000)
      last = now
      const result = advanceBarrage(state, target.current!, dt)
      if (state.shots.length > shots) sfx.miss(0)
      shots = state.shots.length
      draw(canvas.current!, state)
      setLeft(Math.ceil(Math.min(SURVIVE, SURVIVE - state.time)))
      if (result === 'hit') return onFail(DEATHS[state.killer!])
      if (result === 'clear') {
        sfx.guard(0)
        return setPhase('clear')
      }
      frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
  }, [phase])

  return (
    <div ref={area} className="nope-dark">
      <RedButton size={6.5} disabled={phase !== 'clear'} onClick={onPass}>
        {phase === 'clear' ? '押すな…' : '🛡️'}
      </RedButton>
      {phase !== 'clear' && <canvas ref={canvas} aria-hidden className="nope-barrage" />}
      <p className="nope-sign">{phase === 'clear' ? 'バリアが消えた！' : phase === 'wait' ? 'カーソルを動かすと始まる。真ん中から離れろ！' : `よけろ！ あと${left}秒`}</p>
      {phase === 'wait' && <p className="nope-foot">スマホは、好きな所をなぞって動かす</p>}
    </div>
  )
}
