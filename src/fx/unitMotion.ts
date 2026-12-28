/**
 * 主人公と敵の体の動き。1手で起きたこと(popups)から、誰がいつどう動くかを決める。
 * 次の手が来ても予定は消さず、新しい動きが始まる瞬間に前の動きを打ち切るので、続けて使っても途切れない。
 */

import { type RefObject, useEffect, useRef } from 'react'
import type { Popup, UnitRef } from '../game/types'
import { hitAt } from './impact'
import { ATTACK_MS, CHARGE_MS, DEFEND_MS, RATTLE_MS, reducedMotion, STAGGER_MS, THRUST_MS, WINDUP_MS } from './timing'

export type UnitPose = 'idle' | 'attacking' | 'defending' | 'hit'

export interface UnitAct {
  pose: Exclude<UnitPose, 'idle'>
  /** 動き始める時刻（1手の始まりから） */
  at: number
  /** 受けたものの種類と大きさ（hit のとき） */
  tone?: Popup['tone']
  amount?: number
}

/** 1手の中での、この1人の動き。skilled は、数字の出ないカード（ドローなど）を使ったとき */
export function unitActs(popups: Popup[], unit: UnitRef, skilled = false): UnitAct[] {
  const acts = popups.flatMap((popup, i): UnitAct[] => {
    const { tone, amount } = popup
    const at = hitAt(popups, i)
    if (popup.unit !== unit) {
      // 防がれた分と通った分で1発。振るのは1回だけ
      if (popup.by !== unit || popup.joined) return []
      return tone === 'debuff'
        ? [{ pose: 'defending', at: at - WINDUP_MS }]
        : [{ pose: 'attacking', at: at - WINDUP_MS }]
    }
    if (tone === 'guard' && popups[i + 1]?.joined && popups[i + 1].unit === unit) return []
    if (tone === 'damage' || tone === 'guard' || tone === 'poison' || tone === 'reap') return [{ pose: 'hit', at, tone, amount }]
    if (tone === 'debuff' && popup.by !== unit) return [{ pose: 'hit', at, tone, amount }]
    // 斬りながら得たスターでは、振っている途中の動きを止めない
    if (tone === 'star' && popups.some((other) => other.by === unit && other.unit !== unit)) return []
    return popup.by === unit ? [{ pose: 'defending', at: at - WINDUP_MS }] : []
  })
  const moved = popups.some(({ by }) => by === unit)
  return skilled && !moved ? [{ pose: 'defending', at: CHARGE_MS }, ...acts] : acts
}

const FLASH: Partial<Record<Popup['tone'], string>> = {
  damage: 'brightness(0) invert(1)',
  guard: 'brightness(1.7) drop-shadow(0 0 10px #7cc4e8)',
  poison: 'sepia(1) saturate(6) hue-rotate(35deg) brightness(1.3)',
  reap: 'sepia(1) saturate(9) hue-rotate(225deg) brightness(1.6)',
  debuff: 'sepia(1) saturate(5) hue-rotate(220deg) brightness(1.2)',
}

/** 敵が打たれたときの揺れ。[時刻, 後ろへ, 上へ, 傾き]。後ろへ弾かれた所を中心に、左右へ細かく往復する */
const RATTLE = [
  [0, 0.6, 0.25, 0.5],
  [0.12, 1.4, 0.45, 1],
  [0.27, -0.45, -0.2, -0.5],
  [0.42, 1.1, 0.3, 0.7],
  [0.57, -0.25, -0.12, -0.3],
  [0.73, 0.55, 0.12, 0.3],
  [1, 0, 0, 0],
]

/** 相棒の巨腕の攻撃。引いて力をため、敵へ向かって大きく突き出す */
const thrust = (element: HTMLElement) => {
  const strike = WINDUP_MS / THRUST_MS
  // 狭い画面で敵が並ぶと、巨腕は敵の右下に立つので、左上へ突き出す
  const below = element.getBoundingClientRect().left > window.innerWidth * 0.6
  const reach = (rate: number) => (below ? `translate(${-45 * rate}%, ${-110 * rate}%)` : `translate(${105 * rate}%, ${-6 * rate}%)`)
  return element.animate(
    [
      { transform: 'none', easing: 'ease-out' },
      { transform: `${reach(-0.19)} rotate(-9deg) scale(0.9)`, offset: strike * 0.45, easing: 'cubic-bezier(0.7, 0, 0.3, 1)' },
      { transform: `${reach(1)} rotate(7deg) scale(1.5, 1.38)`, offset: strike },
      { transform: `${reach(0.88)} rotate(5deg) scale(1.42)`, offset: 0.5, easing: 'ease-in-out' },
      { transform: 'none' },
    ],
    { duration: THRUST_MS },
  )
}

/** 動きの割り振り。facing は向いている方向（右が1） */
function animatePose(element: HTMLElement, { pose, tone = 'damage', amount = 0 }: UnitAct, facing: number): Animation[] {
  const weapons = [...element.querySelectorAll<SVGGElement>('.art-weapon')]
  const lean = (x: number, turn: number, scale = '1') =>
    `translateX(${x * facing}%) rotate(${turn * facing}deg) scale(${scale})`

  if (pose === 'attacking') {
    // 武器のない敵は、そのぶん体ごと大きく突っ込む
    const k = weapons.length > 0 ? 1 : 1.6
    const options = { duration: ATTACK_MS }
    const strike = WINDUP_MS / ATTACK_MS
    const swing = 'cubic-bezier(0.6, 0, 0.3, 1)'
    return [
      element.animate(
        [
          { transform: 'none', easing: 'ease-out' },
          { transform: lean(-3 * k, -4 * k, '0.98, 1.02'), offset: 0.18, easing: swing },
          { transform: lean(8 * k, 8 * k, '1.05, 0.97'), offset: strike },
          { transform: lean(6 * k, 6 * k), offset: 0.64, easing: 'ease-in-out' },
          { transform: 'none' },
        ],
        options,
      ),
      ...weapons.map((weapon) => {
        const turn = Number(weapon.dataset.turn)
        const push = Number(weapon.dataset.push)
        const to = (rate: number) => `translateX(${push * rate}px) rotate(${turn * rate}deg)`
        return weapon.animate(
          [
            { transform: to(0), easing: 'ease-out' },
            { transform: to(-0.4), offset: 0.18, easing: swing },
            { transform: to(1), offset: strike },
            { transform: to(0.85), offset: 0.64, easing: 'ease-in-out' },
            { transform: to(0) },
          ],
          options,
        )
      }),
    ]
  }

  if (pose === 'defending') {
    const low = 'translateY(2%) scale(1.08, 0.85)'
    return [
      element.animate(
        [
          { transform: 'none', easing: 'cubic-bezier(0.2, 0.9, 0.3, 1)' },
          { transform: low, offset: 0.28 },
          { transform: low, offset: 0.6, easing: 'cubic-bezier(0.3, 0, 0.3, 1.4)' },
          { transform: 'none' },
        ],
        { duration: DEFEND_MS },
      ),
    ]
  }

  const hurt = tone === 'damage' && amount > 0
  const k = hurt ? Math.min(14, 6 + amount * 0.4) : 3
  const flash = FLASH[tone]!
  if (hurt && facing < 0) {
    const power = Math.min(20, 9 + amount * 0.6)
    return [
      element.animate(
        RATTLE.map(([offset, back, up, turn]) => ({
          offset,
          transform: `translate(${back * power}%, ${-up * power}%) rotate(${turn * power * 0.7}deg)`,
        })),
        { duration: RATTLE_MS },
      ),
      // 真っ白になり、まぶしさを残して戻る
      element.animate(
        [
          { filter: flash, easing: 'step-end' },
          { filter: 'brightness(2.5)', offset: 0.55 },
          { filter: 'brightness(1)' },
        ],
        { duration: 130 },
      ),
    ]
  }
  return [
    element.animate(
      [
        { transform: lean(-k * 0.5, -k * 0.4), easing: 'ease-out' },
        { transform: lean(-k, -k, '0.97, 1.02'), offset: 0.22, easing: 'ease-in-out' },
        { transform: lean(k * 0.15, k * 0.2), offset: 0.75 },
        { transform: 'none' },
      ],
      { duration: STAGGER_MS },
    ),
    element.animate([{ filter: flash }, { filter: flash }], { duration: hurt ? 70 : 110 }),
  ]
}

const running = new WeakMap<HTMLElement, Animation[]>()

/** 前の動きを即座に打ち切って、新しい動きを始める。今の状態は data-pose で分かる */
function strikePose(element: HTMLElement, act: UnitAct, unit: UnitRef) {
  running.get(element)?.forEach((animation) => animation.cancel())
  const animations = act.pose === 'attacking' && unit === 'arm' ? [thrust(element)] : animatePose(element, act, unit === 'player' || unit === 'arm' ? 1 : -1)
  running.set(element, animations)
  element.dataset.pose = act.pose
  animations[0].finished.then(
    () => {
      if (running.get(element) === animations) element.dataset.pose = 'idle'
    },
    () => {}, // 次の動きに打ち切られた
  )
}

/** cardsPlayed は、このターンに使ったカードの枚数（主人公だけ） */
export function useUnitMotion(ref: RefObject<HTMLElement | null>, popups: Popup[], unit: UnitRef, cardsPlayed = 0) {
  const timers = useRef(new Set<number>())
  const played = useRef(cardsPlayed)
  useEffect(() => {
    const skilled = cardsPlayed > played.current
    played.current = cardsPlayed
    if (reducedMotion()) return
    for (const act of unitActs(popups, unit, skilled)) {
      const timer = window.setTimeout(() => {
        timers.current.delete(timer)
        if (ref.current) strikePose(ref.current, act, unit)
      }, act.at)
      timers.current.add(timer)
    }
    // cardsPlayed は popups と同じ1手で決まる
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref, popups, unit])

  useEffect(() => {
    const pending = timers.current
    return () => {
      pending.forEach((timer) => clearTimeout(timer))
      pending.clear()
    }
  }, [])
}
