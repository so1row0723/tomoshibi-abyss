import { type CSSProperties, type MouseEvent, type ReactNode, useEffect, useRef, useState } from 'react'
import { CARDS } from '../data/cards'
import { ORIGINS } from '../data/origins'
import { PERSONALITIES, PERSONALITY_LIST } from '../data/personalities'
import { RELICS } from '../data/relics'
import { ROLE_LIST, ROLES } from '../data/roles'
import { WORLD_LIST, WORLDS } from '../data/worlds'
import { sfx } from '../fx/sound'
import { WARP_MS } from '../fx/timing'
import { summarizeDeck } from '../game/deck'
import { startingKit } from '../game/setup'
import { clearProgress, isLocked, isWorldLocked, openRoles, openWorlds, type Records, secretProgress } from '../game/records'
import type { RoleDef, Setup, WorldDef } from '../game/types'
import { Icon, LineArt, RelicArt } from './Art'
import { Card } from './Card'
import { Crown, isCleared, RoleCrowns } from './Crown'
import { HeroArt } from './HeroArt'
import { Modal } from './Modal'
import { RichText } from './RichText'
import { WORLD_COLOR, WorldEmblem } from './World'

interface Option {
  id: string
  name: string
  style?: string
  maxHp?: number
  color?: string
  className?: string
  art: ReactNode
  /** 制覇の印 */
  crown?: ReactNode
}

interface ChoiceProps {
  title: string
  /** 見出しの右に出す、制覇の進み具合など */
  aside?: ReactNode
  name: keyof Setup
  value: string
  options: Option[]
  /** 1つの枠の最小の幅。並べきれなければ、次の段に送る */
  min: string
  /** 並べ方を変えるときの、枠の列の class */
  row?: string
  onChange: (id: string) => void
  /** 枠の列の終わりに足す、選べない枠 */
  locked?: ReactNode
  /** 選んでいるものの説明 */
  children: ReactNode
}

/** 3つの選択に共通する、横に並んだ枠から1つを選ぶ欄。選択肢が増えても、そのまま並ぶ */
function Choice({ title, aside, name, value, options, min, row = '', onChange, locked, children }: ChoiceProps) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-1.5 flex w-full items-center justify-between gap-2">
        <span className="font-display text-lg font-bold">{title}</span>
        {aside}
      </legend>
      <div className={`choice-row ${row}`} style={{ '--min': min } as CSSProperties}>
        {options.map(({ id, name: label, style, maxHp, color = 'currentColor', className = '', art, crown }) => (
          <label key={id} className={`choice ${className}`} style={{ '--own': color } as CSSProperties}>
            <input
              type="radio"
              name={name}
              value={id}
              checked={id === value}
              onChange={() => {
                sfx.click()
                onChange(id)
              }}
              className="sr-only"
            />
            {art}
            <span className="block max-w-full font-display text-sm leading-5 font-bold [word-break:auto-phrase] sm:text-base">
              {/* 「（超ハードモード）」のような添え書きは、まとめて次の行へ送る */}
              {label.split(/(?=（)/).map((part) => (
                <span key={part} className="inline-block">
                  {part}
                </span>
              ))}
            </span>
            {maxHp ? (
              <span className="flex flex-wrap items-center justify-center gap-x-2 text-xs leading-4 font-bold text-coral tabular-nums">
                <span>
                  HP <span className="text-base leading-5">{maxHp}</span>
                </span>
                {crown}
              </span>
            ) : (
              crown
            )}
            {style && <span className="block text-xs leading-4 text-foam/85">{style}</span>}
          </label>
        ))}
        {locked}
      </div>
      <div aria-live="polite" className="mt-1.5 text-sm leading-5 text-foam/90">
        {children}
      </div>
    </fieldset>
  )
}

/** この回数だけ続けて押すと、条件を満たさなくても解放する（開発者の動作確認用） */
const SECRET_CLICKS = 5
/** 次に押すまでの間がこれ（ミリ秒）より空いたら、数え直す */
const CLICK_GAP = 1500

/** 続けて何度も押されたら、unlock を呼ぶ */
function useKnock(unlock: () => void) {
  const clicks = useRef({ count: 0, at: -Infinity })
  return ({ timeStamp }: MouseEvent) => {
    const { count, at } = clicks.current
    clicks.current = { count: timeStamp - at < CLICK_GAP ? count + 1 : 1, at: timeStamp }
    if (clicks.current.count === SECRET_CLICKS) unlock()
  }
}

/** まだゲートの開いていない世界の枠 */
function LockedWorld({ world, onUnlock }: { world: WorldDef; onUnlock: (id: string) => void }) {
  return (
    <button type="button" onClick={useKnock(() => onUnlock(world.id))} className="choice choice-locked gate-sealed">
      <svg viewBox="0 0 48 48" className="gate-lock" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M8 44V22C8 11 15 4 24 4s16 7 16 18v22M4 44h40M10 16l28 22M38 16 10 38" />
      </svg>
      <span className="block font-display text-sm leading-5 font-bold sm:text-base">🔒 ？？？</span>
      <span className="block text-xs leading-4 [word-break:auto-phrase]">（{world.secret!.lock}）</span>
    </button>
  )
}

/** まだ解放していない隠し役職の、黒塗りの枠 */
function LockedRole({ role, records, onUnlock }: { role: RoleDef; records: Records; onUnlock: (id: string) => void }) {
  const { done, total } = secretProgress(records, role.id)
  return (
    <button type="button" onClick={useKnock(() => onUnlock(role.id))} className="choice choice-locked">
      <HeroArt role={role.id} className="choice-portrait" />
      <span className="block font-display text-sm leading-5 font-bold sm:text-base">🔒 ？？？</span>
      <span className="block text-xs leading-4 [word-break:auto-phrase]">（{role.secret!.lock}）</span>
      <span className="block text-xs leading-4 font-bold tabular-nums">
        {done} / {total}人
      </span>
    </button>
  )
}

/** 初期デッキのうち、役職と性格の専用カード */
const introCards = (cards: string[]) => cards.filter((id) => CARDS[id].owner !== 'common' && CARDS[id].type !== 'curse')

/** 選んだ組み合わせで、最初に手に入るもの */
function KitPreview({ setup }: { setup: Setup }) {
  const role = ROLES[setup.role]
  const personality = PERSONALITIES[setup.personality]
  const { relics, cards, maxHp } = startingKit(setup)
  const cursed = cards.filter((id) => CARDS[id].type === 'curse')
  return (
    <section aria-label="最初に手に入るもの" aria-live="polite" className="kit">
      <div className="flex items-center gap-3">
        <HeroArt role={role.id} className="w-20 shrink-0 overflow-visible" />
        <div className="min-w-0">
          <h3 className="font-display text-xl leading-7 font-bold text-balance">
            {personality.name} × {role.name}
          </h3>
          <span className="font-bold">
            最大HP <b className="text-2xl text-coral tabular-nums">{maxHp}</b>
          </span>
        </div>
      </div>
      <h4 className="kit-title">初期レリック</h4>
      <ul className="space-y-2">
        {relics.map((id) => {
          const owner = ORIGINS[RELICS[id].starterOf!]
          return (
            <li key={id} className="kit-relic" style={{ '--own': owner.color } as CSSProperties}>
              <RelicArt id={id} className="size-10 shrink-0 text-lamp" />
              <span>
                <b className="text-lamp">{RELICS[id].name}</b>
                <span className="kit-owner">{owner.name}</span>
                <span className="block">
                  <RichText text={RELICS[id].description} />
                </span>
              </span>
            </li>
          )
        })}
      </ul>
      {cursed.length > 0 && (
        <>
          <h4 className="kit-title text-coral">はじめから混ざっている呪い</h4>
          <div className="kit-many">
            <div className="kit-cards">
              {cursed.map((id) => (
                <Card key={id} card={CARDS[id]} />
              ))}
            </div>
          </div>
        </>
      )}
      <h4 className="kit-title">
        最初の専用カード<span className="ml-2 text-xs font-normal text-foam/85">強いカードは、報酬・宝箱・闇市で集めます</span>
      </h4>
      <div className="kit-many">
        <div className="kit-cards">
          {introCards(cards).map((id) => (
            <Card key={id} card={CARDS[id]} />
          ))}
        </div>
        <p className="kit-note min-w-0 text-xs leading-5 text-foam/85">
          <b className="text-foam">初期デッキ {cards.length}枚</b>：
          {summarizeDeck(cards.map((cardId, uid) => ({ uid, cardId })))}
        </p>
      </div>
    </section>
  )
}

interface Props {
  records: Records
  setup: Setup
  onChange: (setup: Setup) => void
  onUnlock: (id: string) => void
  onDepart: () => void
  onClose: () => void
}

/** 役職・性格・行き先を組み合わせて出航する画面。航海図の机と異世界ゲートの両方から開く */
export function SetupModal({ records, setup, onChange, onUnlock, onDepart, onClose }: Props) {
  const { worldType, role, personality } = setup
  const [leaving, setLeaving] = useState(false)
  const world = WORLDS[worldType]
  const { done, total } = clearProgress(records)

  // 別の世界へは、渦に吸い込まれてから旅立つ
  useEffect(() => {
    if (!leaving) return
    const timer = setTimeout(onDepart, WARP_MS)
    return () => clearTimeout(timer)
    // onDepart は描画のたびに変わるが、数え直さない
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [leaving])

  const depart = () => {
    if (worldType === 'ocean') return onDepart()
    setLeaving(true)
    sfx.warp()
  }

  return (
    <Modal title="出航の支度" className="modal-setup w-[min(74rem,94vw)]" onClose={onClose}>
      <div className="setup-body">
        <div className="space-y-3">
          <Choice
            title="① 役職を選ぶ"
            aside={
              <span className="flex items-center gap-1.5 text-sm font-bold text-[#ffd34d]">
                <Crown lit={done > 0} className="shrink-0" />
                {done === total ? '全制覇！' : `制覇 ${done} / ${total}`}
              </span>
            }
            name="role"
            value={role}
            min="4rem"
            row="role-row"
            onChange={(id) => onChange({ ...setup, role: id })}
            locked={ROLE_LIST.filter(({ id }) => isLocked(records, id)).map((option) => (
              <LockedRole key={option.id} role={option} records={records} onUnlock={onUnlock} />
            ))}
            options={openRoles(records).map((option) => ({ ...option, art: <HeroArt role={option.id} className="choice-portrait" />, crown: <RoleCrowns records={records} role={option.id} /> }))}
          >
            {ROLES[role].description}
          </Choice>
          <Choice
            title="② 性格を選ぶ"
            name="personality"
            value={personality}
            min="5rem"
            onChange={(id) => onChange({ ...setup, personality: id })}
            options={PERSONALITY_LIST.map((option) => ({ ...option, art: <LineArt path={option.icon} className="choice-icon" /> }))}
          >
            {PERSONALITIES[personality].description}
          </Choice>
          <Choice
            title="③ 行く世界を選ぶ"
            name="worldType"
            value={worldType}
            min="7rem"
            row="world-row"
            onChange={(id) => onChange({ ...setup, worldType: id as Setup['worldType'] })}
            locked={WORLD_LIST.filter(({ id }) => isWorldLocked(records, id)).map((option) => (
              <LockedWorld key={option.id} world={option} onUnlock={onUnlock} />
            ))}
            options={openWorlds(records).map(({ id, name, badge, secret }) => ({
              id,
              name: secret && badge ? `${badge.mark} ${name}` : name,
              className: `${WORLD_COLOR[id]} choice-${id}`,
              art: <WorldEmblem id={id} className="size-8" />,
              crown: isCleared(records, role, id) && (
                <span role="img" aria-label="この役職で制覇済み">
                  <Crown className="world-crown" />
                </span>
              ),
            }))}
          >
            {world.description}
            {world.merit && (
              <span className="block">
                <b className="text-kelp">メリット</b> {world.merit}
              </span>
            )}
            {world.demerit && (
              <span className="block">
                <b className="text-coral">デメリット</b> {world.demerit}
              </span>
            )}
          </Choice>
        </div>
        <KitPreview setup={setup} />
      </div>
      <div className="setup-foot">
        {/* 狭い画面では中身の一覧が下に隠れるので、手に入るものの名前だけを常に見せる */}
        <button
          onClick={() => document.querySelector('.kit')!.scrollIntoView({ behavior: 'smooth' })}
          aria-label="最初に手に入るものを見る"
          className="setup-gist"
        >
          {startingKit(setup).relics.map((id) => (
            <span key={id}>
              <RelicArt id={id} className="size-5 shrink-0 text-lamp" />
              {RELICS[id].name}
            </span>
          ))}
          <span>
            <Icon name="deck" className="size-5 shrink-0 text-shield" />
            {introCards(startingKit(setup).cards).map((id) => CARDS[id].name).join('・')}
          </span>
        </button>
        <button
          autoFocus
          disabled={leaving}
          onClick={depart}
          className="w-full cursor-pointer rounded-md bg-lamp px-3 py-3 font-bold text-balance text-abyss transition hover:bg-foam active:scale-[0.98] disabled:opacity-60 sm:text-lg"
        >
          {ROLES[role].name}（{PERSONALITIES[personality].name}）で、{world.name}へ出航する
        </button>
      </div>
      {leaving && (
        <div aria-hidden className={`warp ${WORLD_COLOR[worldType]}`} style={{ '--warp': `${WARP_MS}ms` } as CSSProperties}>
          <span />
        </div>
      )}
    </Modal>
  )
}
