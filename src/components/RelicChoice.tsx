import type { Dispatch } from 'react'
import { RELICS } from '../data/relics'
import type { Action } from '../game/types'
import { RelicArt } from './Art'
import { RelicInfo } from './RelicInfo'

interface Props {
  relics: string[]
  dispatch: Dispatch<Action>
  /** 登場のしかた。番目ごとに delay ミリ秒から160ミリ秒ずつ遅らせる */
  animation?: string
  delay?: number
}

/** レリックを1つ選ぶボタンの列。出航時の宝箱と、危険海域の報酬で共用する。 */
export function RelicChoice({ relics, dispatch, animation = 'animate-reveal', delay = 200 }: Props) {
  return (
    <div className="flex flex-wrap justify-center gap-3 sm:gap-5">
      {relics.map((id, i) => (
        <div key={id} className={animation} style={{ animationDelay: `${delay + i * 160}ms` }}>
          <button
            onClick={() => dispatch({ type: 'PICK_RELIC', relicId: id })}
            className={`${RELICS[id].boss ? 'boss-relic ' : ''}flex h-full w-40 cursor-pointer flex-col items-center gap-2 rounded-lg border-2 border-lamp/50 bg-abyss px-2.5 py-5 transition hover:-translate-y-2 hover:border-lamp hover:shadow-[0_0_22px_#f5b54a99] active:scale-95 sm:w-72 sm:px-5`}
          >
            <RelicArt id={id} className="size-16 text-lamp sm:size-20" />
            <span>
              <RelicInfo id={id} />
            </span>
          </button>
        </div>
      ))}
    </div>
  )
}
