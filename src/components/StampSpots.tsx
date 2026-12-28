import { useLayoutEffect, useRef } from 'react'
import { STATUSES } from '../data/statuses'
import { spotElement } from '../fx/stampSpot'
import { spotKey, type StampChoice } from '../game/stamps'
import type { LootMark, StampTarget } from '../game/types'

const SPOT_NAMES: Record<StampTarget['kind'], string> = {
  card: 'カード',
  intent: '敵の予告',
  status: '状態異常',
  exhaust: '使い切りの枚数',
  energy: 'エナジー',
  hp: 'HP',
  block: 'ブロック',
  icon: 'アイコン',
}

const markName = (mark: LootMark) => (mark === 'thorns' ? 'トゲ' : mark === 'block' ? 'ブロック' : STATUSES[mark].name)

/** 読み上げの文。同じ種類の場所が並ぶので、だれの何かまで書く */
function spotLabel({ target, from, to }: StampChoice) {
  const owner = 'unit' in target ? (target.unit === 'player' ? '自分の' : '敵の') : ''
  if (target.kind === 'icon') return `${owner}${markName(target.mark)}${from}を奪う`
  return `${owner}${SPOT_NAMES[target.kind]}を${from}から${to}に書き換える`
}

interface Props {
  choices: StampChoice[]
  onPick: (target: StampTarget) => void
  onPoint: (target: StampTarget | null) => void
}

/**
 * スタンプを押せる数字や、奪えるアイコンに重ねる枠。画面のあちこちにあるものを、もとの部品には手を入れずに選べるようにする。
 * 手札はカーソルで動くので、毎フレーム場所を合わせる
 */
export function StampSpots({ choices, onPick, onPoint }: Props) {
  const box = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    let frame = 0
    const place = () => {
      choices.forEach(({ target }, i) => {
        const spot = box.current?.children[i] as HTMLElement | undefined
        const at = spotElement(target)?.getBoundingClientRect()
        if (!spot) return
        spot.style.visibility = at && at.width > 0 ? 'visible' : 'hidden'
        if (!at) return
        spot.style.width = `${at.width}px`
        spot.style.height = `${at.height}px`
        spot.style.transform = `translate(${at.left}px, ${at.top}px)`
      })
      frame = requestAnimationFrame(place)
    }
    place()
    return () => cancelAnimationFrame(frame)
  }, [choices])
  return (
    <div ref={box} role="group" aria-label="選べる数字とアイコン">
      {choices.map((choice) => {
        const { target, from, to } = choice
        return (
          <button
            key={spotKey(target)}
            type="button"
            data-spot={target.kind}
            data-part={target.kind === 'card' ? target.part : target.kind === 'icon' ? target.mark : undefined}
            data-side={'unit' in target && target.unit === 'player' ? 'player' : undefined}
            aria-label={spotLabel(choice)}
            className="stamp-spot"
            onPointerEnter={() => onPoint(target)}
            onPointerLeave={() => onPoint(null)}
            onFocus={() => onPoint(target)}
            onBlur={() => onPoint(null)}
            onClick={() => onPick(target)}
          >
            <span className="stamp-spot-tag crisp">
              {target.kind === 'icon' ? '奪う' : `${from}→${to}`}
            </span>
          </button>
        )
      })}
    </div>
  )
}
