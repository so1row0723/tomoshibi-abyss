/**
 * 戦闘中のカードの動き。手札から離れるカードは分身を飛ばすだけなので、
 * 手札はすぐに詰まり、演出の途中でも次のカードを使える。
 */

import { type RefObject, useLayoutEffect, useRef } from 'react'
import { cardKind } from '../data/cardKinds'
import { STATUS_LOOKS } from '../data/statusLooks'
import { cardStatuses } from '../game/cardStatus'
import type { BattleState, CardDef } from '../game/types'
import { FLIGHT_MS, flightPath, type Point } from './curve'
import { BURN_MS, CHARGE_MS, dealDelay, DRAW_MS, reducedMotion, SWEEP_MS, sweepDelay, TEAR_MS } from './timing'

type PileName = 'draw' | 'discard' | 'exhaust'


export const centerOf = (element: Element): Point => {
  const { left, top, width, height } = element.getBoundingClientRect()
  return { x: left + width / 2, y: top + height / 2 }
}
const pileCount = (name: PileName) => document.querySelector(`[data-pile="${name}"] .pile-count`)

const pose = (x: number, y: number, turn: number, scale: number) => `translate(${x}px, ${y}px) rotate(${turn}deg) scale(${scale})`

/** 終わったら画面から取り除く */
export function removeAfter(animation: Animation, element: Element) {
  const remove = () => element.remove()
  animation.finished.then(remove, remove)
}

/** 分身と、今の見た目（傾き・浮き上がり）のままの姿勢を作る */
function makeGhost(card: HTMLElement) {
  const box = card.getBoundingClientRect()
  const home = { x: box.left + box.width / 2, y: box.top + box.height / 2 }
  const lift = card.querySelector<HTMLElement>('.card-lift')!
  const { a, b } = new DOMMatrix(getComputedStyle(lift).transform)
  const now = centerOf(lift)

  const ghost = card.cloneNode(true) as HTMLElement
  ghost.setAttribute('aria-hidden', 'true')
  ghost.inert = true
  ghost.classList.add('card-ghost')
  ghost.style.left = `${box.left}px`
  ghost.style.top = `${box.top}px`
  document.body.append(ghost)
  const turn = (Math.atan2(b, a) * 180) / Math.PI
  const scale = Math.hypot(a, b)
  return {
    ghost,
    from: { ...now, turn, scale },
    start: pose(now.x - home.x, now.y - home.y, turn, scale),
    /** 画面上の場所を、分身の動かし方に直す */
    to: (point: Point, turn: number, scale: number) => pose(point.x - home.x, point.y - home.y, turn, scale),
  }
}

/** カードが山に着いた瞬間に、山を弾ませる */
function bumpPile(name: PileName, delay: number) {
  pileCount(name)?.animate([{ scale: 1 }, { scale: 1.28, filter: 'brightness(1.7)' }, { scale: 1 }], { delay, duration: 180, easing: 'ease-out' })
}

/** 昇っていく火の粉。width は広がる幅、rise は昇る高さ */
export function scatter(at: Point, color: string, delay: number, { count, width, rise }: { count: number; width: number; rise: number }) {
  const burst = document.createElement('div')
  burst.className = 'card-burst'
  burst.setAttribute('aria-hidden', 'true')
  burst.style.cssText = `left:${at.x}px;top:${at.y}px;--light:${color}`
  const options: KeyframeAnimationOptions = { duration: 300, easing: 'cubic-bezier(0.1, 0.7, 0.3, 1)', fill: 'both' }
  for (let i = 0; i < count; i++) {
    const spark = document.createElement('i')
    const angle = (i / count) * Math.PI * 2 + Math.random() * 0.5
    const reach = 14 + Math.random() * 20
    const x = (Math.random() - 0.5) * width
    const drift = `translate(${x + Math.cos(angle) * reach}px, ${Math.sin(angle) * reach - rise * (0.4 + Math.random())}px)`
    burst.append(spark)
    spark.animate(
      [
        { transform: `translate(${x}px, 0) scale(0.6)`, opacity: 0 },
        { transform: `translate(${x}px, 0) scale(${1 + Math.random()})`, opacity: 1, offset: 0.05 },
        { transform: `${drift} scale(0)`, opacity: 1 },
      ],
      { ...options, delay: delay + (i / count) * BURN_MS * 0.7 },
    )
  }

  document.body.append(burst)
  // 全部の粒が消えるまで待つための、見た目を変えない動き
  removeAfter(burst.animate([], { duration: delay + 320 + BURN_MS }), burst)
}

/** 使い切りの山で燃え上がる炎 */
function burnAt(goal: Point, delay: number) {
  scatter(goal, '#ff8a2e', delay, { count: 26, width: 54, rise: 120 })
  const blaze = document.createElement('div')
  blaze.className = 'card-blaze'
  blaze.setAttribute('aria-hidden', 'true')
  blaze.style.cssText = `left:${goal.x}px;top:${goal.y}px`
  document.body.append(blaze)
  removeAfter(
    blaze.animate(
      [
        { transform: 'scale(0.3, 0.2)', opacity: 0 },
        { transform: 'scale(1.1, 1)', opacity: 1, offset: 0.2 },
        { transform: 'scale(0.85, 1.2)', opacity: 0.95, offset: 0.5 },
        { transform: 'scale(0.4, 1.35)', opacity: 0 },
      ],
      { delay, duration: BURN_MS + 80, fill: 'both' },
    ),
    blaze,
  )
}

/** 残像の枚数と、1枚ごとの遅れ。掛けた時間の分だけ、尾が長く伸びる */
const TRAIL = 28
const TRAIL_GAP_MS = 6

/** 残像の、頭に近い側と尾の側の色 */
function trailColors(def: CardDef): [string, string] {
  const [status] = cardStatuses(def)
  if (status) return [STATUS_LOOKS[status].bright, STATUS_LOOKS[status].deep]
  const kind = cardKind(def)
  if (kind === 'attack') return ['#ffd04a', '#ff2f1c']
  return kind === 'power' ? ['#fff0a8', '#ff9a1f'] : ['#b8f4ff', '#2380ff']
}

/**
 * 使ったカードを飛ばす。本体は最後まで透けず、同じ形の光が少しずつ遅れて同じ道をたどり、長い尾になる。
 * 斬るのは主人公で、斬撃は敵の側で描く（StrikeFx）。
 * 引っぱって使ったときも、今見えている所から始める
 */
export function playMotion(card: HTMLElement, def: CardDef) {
  if (reducedMotion()) return
  const { ghost, from, to } = makeGhost(card)
  const [head, tail] = trailColors(def)
  const screen = { width: window.innerWidth, height: window.innerHeight }
  const name = def.exhaust ? 'exhaust' : 'discard'
  const pile = pileCount(name)
  const goal = pile ? centerOf(pile) : { x: screen.width * 0.9, y: screen.height * 0.95 }
  const row = document.querySelector('.battle-foes-row')?.getBoundingClientRect()
  const stage = row ?? { left: screen.width * 0.5, top: screen.height * 0.3, width: screen.width * 0.4, height: screen.height * 0.3 }
  const path = flightPath(from, stage, goal, screen)

  for (let i = TRAIL; i > 0; i--) {
    const far = i / TRAIL
    const shade = document.createElement('span')
    shade.className = 'card-trail'
    shade.setAttribute('aria-hidden', 'true')
    shade.style.cssText = `left:${ghost.style.left};top:${ghost.style.top};width:${card.offsetWidth}px;height:${card.offsetHeight}px;--light:color-mix(in srgb, ${tail} ${far * 100}%, ${head})`
    // カードの下に敷く
    ghost.before(shade)
    const strength = 0.14 + 0.56 * (1 - far)
    removeAfter(
      shade.animate(
        path.map(({ x, y, turn, scale, offset }) => ({
          // 尾へいくほど細くする
          transform: `${to({ x, y }, turn, scale)} scaleX(${1 - far * 0.7})`,
          // ためている間は出さず、飛び出してから光る
          opacity: offset * FLIGHT_MS <= CHARGE_MS ? 0 : strength,
          offset,
        })),
        { duration: FLIGHT_MS, delay: i * TRAIL_GAP_MS, fill: 'both' },
      ),
      shade,
    )
  }

  const flash = document.createElement('span')
  flash.className = 'card-flash'
  flash.style.setProperty('--light', head)
  ghost.querySelector('.card-lift')!.append(flash)
  flash.animate([{ opacity: 0 }, { opacity: 1, offset: 0.17 }, { opacity: 1, offset: CHARGE_MS / FLIGHT_MS }, { opacity: 0.6 }], {
    duration: FLIGHT_MS,
    fill: 'forwards',
  })
  removeAfter(
    ghost.animate(
      path.map(({ x, y, turn, scale, offset }) => ({ transform: to({ x, y }, turn, scale), offset })),
      { duration: FLIGHT_MS, fill: 'forwards' },
    ),
    ghost,
  )
  bumpPile(name, FLIGHT_MS - 20)
  // 使い切りは、着いた所で燃え上がる
  if (def.exhaust) burnAt(goal, FLIGHT_MS - 20)
}

/** 手札のカードを、左から順に捨て札か使い切りの山へ吸い込む */
export function sweepCards(cards: HTMLElement[], name: 'discard' | 'exhaust') {
  const pile = pileCount(name)
  if (!pile || cards.length === 0 || reducedMotion()) return
  const goal = centerOf(pile)
  cards.forEach((card, i) => {
    const { ghost, start, to } = makeGhost(card)
    const at = centerOf(card)
    const delay = sweepDelay(cards.length, i)
    removeAfter(
      ghost.animate(
        [
          { transform: start, easing: 'ease-out' },
          { transform: to({ x: at.x + (goal.x - at.x) * 0.12, y: at.y - 34 }, 12, 0.9), offset: 0.35, easing: 'cubic-bezier(0.5, 0, 0.9, 0.6)' },
          { transform: to(goal, 150, 0.12), opacity: 0.7 },
        ],
        { delay, duration: SWEEP_MS, fill: 'both' },
      ),
      ghost,
    )
    bumpPile(name, delay + SWEEP_MS)
    if (name === 'exhaust') burnAt(goal, delay + SWEEP_MS)
  })
}

/** 手札のカードを画面の中央へ引き寄せ、真っ二つに切る */
export function tearCard(card: HTMLElement) {
  if (reducedMotion()) return
  const middle = { x: window.innerWidth / 2, y: window.innerHeight * 0.46 }
  const timing: KeyframeAnimationOptions = { duration: TEAR_MS, fill: 'both' }
  const cut = 0.42
  for (const side of [-1, 1]) {
    const { ghost, start, to } = makeGhost(card)
    // 斜めの切り口で、左右に分ける
    ghost.style.clipPath = side < 0 ? 'polygon(-40% -30%, 66% -30%, 34% 130%, -40% 130%)' : 'polygon(66% -30%, 140% -30%, 140% 130%, 34% 130%)'
    removeAfter(
      ghost.animate(
        [
          { transform: start, opacity: 1, easing: 'cubic-bezier(0.2, 0.9, 0.3, 1)' },
          { transform: to(middle, 0, 1.25), opacity: 1, offset: 0.26 },
          { transform: to(middle, 0, 1.25), opacity: 1, offset: cut, easing: 'cubic-bezier(0.1, 0.8, 0.4, 1)' },
          { transform: to({ x: middle.x + side * 74, y: middle.y - 8 }, side * 13, 1.2), opacity: 1, offset: 0.68, easing: 'ease-in' },
          { transform: to({ x: middle.x + side * 128, y: middle.y + 96 }, side * 38, 0.8), opacity: 0 },
        ],
        timing,
      ),
      ghost,
    )
  }
  const slit = document.createElement('div')
  slit.className = 'card-slit'
  slit.setAttribute('aria-hidden', 'true')
  slit.style.cssText = `left:${middle.x}px;top:${middle.y}px`
  document.body.append(slit)
  const line = (length: number) => `rotate(16deg) scaleY(${length})`
  removeAfter(
    slit.animate(
      [
        { transform: line(0), opacity: 0 },
        { transform: line(0), opacity: 1, offset: cut - 0.09 },
        { transform: line(1), opacity: 1, offset: cut },
        { transform: line(1.15), opacity: 0, offset: 0.62 },
        { transform: line(1.15), opacity: 0 },
      ],
      timing,
    ),
    slit,
  )
  scatter(middle, '#fff2b8', TEAR_MS * cut, { count: 18, width: 40, rise: 60 })
}

/** 引いたカードを山札から1枚ずつ滑り込ませ、残っていたカードは新しい位置へ滑らせる */
export function useHandMotion(ref: RefObject<HTMLElement | null>, { hand, drawPile, discardPile, exhaustPile }: BattleState, beats: number) {
  const known = useRef({ width: 0, places: new Map<string, number>(), draws: 0, discards: new Set<string>(), exhausts: new Set<string>() })
  useLayoutEffect(() => {
    const cards = [...ref.current!.querySelectorAll<HTMLElement>('.hand-card')]
    const before = known.current
    const places = new Map(cards.map((card) => [card.dataset.uid!, card.offsetLeft]))
    known.current = {
      width: window.innerWidth,
      places,
      draws: drawPile.length,
      discards: new Set(discardPile.map(({ uid }) => `${uid}`)),
      exhausts: new Set(exhaustPile.map(({ uid }) => `${uid}`)),
    }
    if (reducedMotion()) return

    const pile = pileCount('draw')
    // スマホの手札は横に送れる枠なので、枠の外を飛ぶ間は分身に任せる
    const clipped = getComputedStyle(ref.current!.parentElement!).overflowX !== 'visible'
    let drawn = 0
    for (const card of cards) {
      const uid = card.dataset.uid!
      const was = before.places.get(uid)
      if (was === undefined) {
        if (!pile) continue
        // 効果で作られたカードは、山札ではなく自分の手元から出てくる
        // 山札が減っていなければ、捨て札から戻ってきたカード
        const back = before.draws === drawPile.length && before.discards.has(uid)
        const from = centerOf((before.exhausts.has(uid) && pileCount('exhaust')) || (card.dataset.made && document.querySelector('[data-unit="player"]')) || (back && pileCount('discard')) || pile)
        const timing: KeyframeAnimationOptions = {
          delay: dealDelay(beats, drawn++),
          duration: DRAW_MS,
          easing: 'cubic-bezier(0.25, 0.8, 0.35, 1)',
          fill: 'backwards',
        }
        if (clipped) {
          const { ghost, start, to } = makeGhost(card.querySelector<HTMLElement>('.card')!)
          card.animate([{ opacity: 0 }, { opacity: 0 }], timing)
          removeAfter(
            ghost.animate(
              [
                { transform: to(from, -40, 0.15), opacity: 0 },
                { opacity: 1, offset: 0.22 },
                { transform: start, opacity: 1 },
              ],
              { ...timing, fill: 'both' },
            ),
            ghost,
          )
          continue
        }
        const goal = centerOf(card)
        const x = from.x - goal.x
        const y = from.y - goal.y
        card.animate(
          [
            { transform: pose(x, y, -40, 0.15), opacity: 0 },
            { transform: pose(x * 0.72, y * 0.72 - 30, -28, 0.45), opacity: 1, offset: 0.22 },
            { transform: 'none', opacity: 1 },
          ],
          timing,
        )
      } else if (before.width === window.innerWidth && Math.abs(was - places.get(uid)!) > 1) {
        // 動いている途中でも重ねて足せるので、続けて使っても飛び跳ねない
        card.animate([{ transform: `translateX(${was - places.get(uid)!}px)` }, { transform: 'translateX(0)' }], {
          duration: DRAW_MS,
          easing: 'cubic-bezier(0.2, 0.9, 0.3, 1)',
          composite: 'add',
        })
      }
    }
    // beats は手札と同じ1手で決まる
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref, hand])
}
