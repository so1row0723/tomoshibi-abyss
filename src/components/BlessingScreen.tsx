import { type Dispatch, useState } from 'react'
import { BLESSINGS } from '../data/blessings'
import { blessingPicks } from '../game/blessings'
import { cardOf, cursesFirst, removable } from '../game/deck'
import type { Action, BlessingState, CardInstance, RunState } from '../game/types'
import { LineArt } from './Art'
import { Card } from './Card'
import { Outcome } from './EventScreen'
import { Gains } from './Gains'
import { GuardianArt } from './GuardianArt'
import { TopBar } from './TopBar'

interface PickerProps {
  cards: CardInstance[]
  /** 選べる枚数の上限 */
  limit: number
  onConfirm: (uids: number[]) => void
  onCancel: () => void
}

/** デッキから何枚かを選んで手放す。もう一度押すと選ぶのをやめる */
function CleansePicker({ cards, limit, onConfirm, onCancel }: PickerProps) {
  const [uids, setUids] = useState<number[]>([])
  const toggle = (uid: number) =>
    setUids((now) => (now.includes(uid) ? now.filter((other) => other !== uid) : now.length < limit ? [...now, uid] : now))
  return (
    <div className="flex flex-col items-center gap-6">
      <h1 className="font-display text-2xl font-bold">手放すカードを{limit}枚まで選ぶ</h1>
      <div className="flex flex-wrap justify-center gap-x-3 gap-y-5 pb-20 sm:gap-5">
        {cards.map((card) => (
          <div key={card.uid} className={uids.includes(card.uid) ? 'cleanse-picked' : ''}>
            <Card large card={cardOf(card)} onClick={() => toggle(card.uid)} />
          </div>
        ))}
      </div>
      {/* カードが多くても、決めるボタンはいつも見える所に置く */}
      <div className="cleanse-foot">
        <button
          onClick={onCancel}
          className="cursor-pointer rounded-md border border-mist/50 px-5 py-2 text-mist transition-colors hover:border-foam hover:text-foam"
        >
          祝福を選び直す
        </button>
        <button
          disabled={uids.length === 0}
          onClick={() => onConfirm(uids)}
          className="cursor-pointer rounded-md bg-lamp px-6 py-2 font-bold text-abyss transition hover:bg-foam active:scale-95 disabled:pointer-events-none disabled:opacity-40"
        >
          {uids.length > 0 ? `${uids.length}枚を手放す` : 'カードを選んでください'}
        </button>
      </div>
    </div>
  )
}

interface Props {
  run: RunState
  blessing: BlessingState
  dispatch: Dispatch<Action>
}

/** 出航した直後。海の守護神が示す4つの祝福から、1つを選ぶ */
export function BlessingScreen({ run, blessing, dispatch }: Props) {
  const [picking, setPicking] = useState<string | null>(null)
  const { options, chosen, gains } = blessing

  return (
    <main className="sea flex min-h-dvh flex-col">
      <TopBar run={run} />
      <div className="scene-panel flex flex-1 flex-col items-center justify-center gap-5 px-4 py-6 text-center">
        {picking && !chosen ? (
          <CleansePicker
            cards={cursesFirst(removable(run.deck))}
            limit={blessingPicks(picking)}
            onConfirm={(uids) => dispatch({ type: 'CHOOSE_BLESSING', id: picking, uids })}
            onCancel={() => setPicking(null)}
          />
        ) : (
          <>
            <GuardianArt className={`guardian ${chosen ? 'guardian-small' : ''}`} />
            <div>
              <h1 className="font-display text-3xl font-bold sm:text-4xl">{chosen ? BLESSINGS[chosen].name : '海の守護神の祝福'}</h1>
              <p key={chosen} className="mt-2 max-w-xl animate-reveal text-base leading-7 text-balance text-foam">
                {chosen ? BLESSINGS[chosen].text : '「旅立つ者よ、ひとつだけ力を貸そう」。大いなる影が、4つの光を差し出した。'}
              </p>
            </div>
            {chosen ? (
              <>
                <div className="flex flex-wrap items-center justify-center gap-5">
                  <Gains gains={gains} />
                </div>
                <button
                  onClick={() => dispatch({ type: 'LEAVE_BLESSING' })}
                  className="cursor-pointer rounded-md bg-lamp px-8 py-3 font-bold text-abyss transition hover:bg-foam active:scale-95"
                >
                  先へ進む
                </button>
              </>
            ) : (
              <div className="grid w-full max-w-3xl gap-3 sm:grid-cols-2">
                {options.map((id, i) => {
                  const { name, icon, effects, risky } = BLESSINGS[id]
                  return (
                    <div key={id} className="animate-reveal" style={{ animationDelay: `${150 + i * 110}ms` }}>
                      <button
                        onClick={() => (blessingPicks(id) > 0 ? setPicking(id) : dispatch({ type: 'CHOOSE_BLESSING', id }))}
                        className={`event-choice blessing h-full w-full ${risky ? 'blessing-risky' : ''}`}
                      >
                        <LineArt path={icon} className="blessing-icon" />
                        <span className="min-w-0">
                          <span className="mb-1.5 flex flex-wrap items-center gap-x-2 font-display text-lg leading-7 font-bold">
                            {name}
                            {risky && <span className="blessing-tag">ハイリスク</span>}
                          </span>
                          <Outcome effects={effects} />
                        </span>
                      </button>
                    </div>
                  )
                })}
              </div>
            )}
          </>
        )}
      </div>
    </main>
  )
}
