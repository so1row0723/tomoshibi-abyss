import { type Dispatch, useState } from 'react'
import { EVENTS } from '../data/events'
import { ROLES } from '../data/roles'
import { blockedReason, describeEventEffect, pickableCards, visibleChoices } from '../game/events'
import { cursesFirst } from '../game/deck'
import type { Action, EventChoice, EventEffect, EventState, RunState } from '../game/types'
import { CardPicker } from './CardPicker'
import { EventArt } from './EventArt'
import { Gains } from './Gains'
import { TopBar } from './TopBar'

interface Props {
  run: RunState
  event: EventState
  dispatch: Dispatch<Action>
}

/** 起きることの一覧。賭けなら、頭に確率が付く */
export function Outcome({ effects, percent }: { effects: EventEffect[]; percent?: number }) {
  const notes = effects.map(describeEventEffect)
  return (
    <span className="flex flex-wrap items-center gap-1.5">
      {percent !== undefined && <b className="w-11 text-foam tabular-nums">{percent}%</b>}
      {notes.length === 0 && <span className="event-note">何も起きない</span>}
      {notes.map(({ text, tone }) => (
        <span key={text} className={`event-note event-${tone}`}>
          {text}
        </span>
      ))}
    </span>
  )
}

function ChoiceButton({ run, choice, onClick }: { run: RunState; choice: EventChoice; onClick: () => void }) {
  const blocked = blockedReason(run, choice)
  const { risk, role } = choice
  return (
    <button disabled={!!blocked} onClick={onClick} className="event-choice">
      <span className="flex flex-wrap items-center gap-x-2 gap-y-1 font-display text-lg leading-7 font-bold">
        {role && (
          <span className="rounded px-1.5 font-sans text-xs leading-5 text-abyss" style={{ background: ROLES[role].color }}>
            {ROLES[role].name}だけの選択
          </span>
        )}
        {choice.label}
        {blocked && <span className="font-sans text-sm text-coral">（{blocked}）</span>}
      </span>
      <Outcome effects={choice.effects} percent={risk && 100 - risk.percent} />
      {risk && <Outcome effects={risk.effects} percent={risk.percent} />}
    </button>
  )
}

/** 未知の遭遇。選択肢を選ぶと、その場で結果に切り替わる */
export function EventScreen({ run, event, dispatch }: Props) {
  const { title, text, choices } = EVENTS[event.eventId]
  /** カードを選んでいる途中の選択肢の番号 */
  const [picking, setPicking] = useState<number | null>(null)
  const { result } = event
  const options = visibleChoices(run, event.eventId)
  const stuck = options.every(({ choice }) => blockedReason(run, choice))
  const picker = picking === null || result ? null : pickableCards(run, choices[picking])

  const leave = (label: string) => (
    <button
      onClick={() => dispatch({ type: 'LEAVE_EVENT' })}
      className="cursor-pointer rounded-md bg-lamp px-8 py-3 font-bold text-abyss transition hover:bg-foam active:scale-95"
    >
      {label}
    </button>
  )

  return (
    <main className="sea flex min-h-dvh flex-col">
      <TopBar run={run} />
      <div className="scene-panel flex flex-1 flex-col items-center justify-center gap-6 px-4 py-8 text-center">
        {picker ? (
          <CardPicker
            title={picker.change === 'upgrade' ? 'どのカードを強化しますか' : 'どのカードを手放しますか'}
            cards={cursesFirst(picker.cards)}
            confirmLabel={picker.change === 'upgrade' ? '強化する' : '手放す'}
            showUpgrade={picker.change === 'upgrade'}
            onConfirm={(uid) => dispatch({ type: 'CHOOSE_EVENT', index: picking!, uid })}
            onCancel={() => setPicking(null)}
          />
        ) : (
          <>
            <EventArt id={event.eventId} />
            <h1 className="font-display text-3xl font-bold sm:text-4xl">{title}</h1>
            <p key={result ? 'result' : 'text'} className="max-w-xl animate-reveal text-base text-balance leading-8 text-foam">
              {result ? result.text : text}
            </p>
            {result ? (
              <>
                <Gains gains={result.gains} />
                {leave('先へ進む')}
              </>
            ) : (
              <>
                <div className="flex w-full max-w-xl flex-col gap-3">
                  {options.map(({ choice, index }) => (
                    <ChoiceButton
                      key={index}
                      run={run}
                      choice={choice}
                      onClick={() => (pickableCards(run, choice) ? setPicking(index) : dispatch({ type: 'CHOOSE_EVENT', index }))}
                    />
                  ))}
                </div>
                {stuck && leave('何もせずに立ち去る')}
              </>
            )}
          </>
        )}
      </div>
    </main>
  )
}
