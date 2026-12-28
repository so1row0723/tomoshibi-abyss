import { type CSSProperties, type PointerEvent, useId, useRef, useState } from 'react'
import { CARD_KINDS, cardKind } from '../data/cardKinds'
import { ORIGINS } from '../data/origins'
import { RARITIES } from '../data/rarities'
import { lookVariables } from '../data/statusLooks'
import { cardStatuses, cardTerms, madeCards } from '../game/cardStatus'
import { describeCard, type DescribeContext } from '../game/describe'
import { stampBadge } from '../game/stampMath'
import type { CardDef } from '../game/types'
import { CardArt } from './Art'
import { Floating } from './Floating'
import { RichText } from './RichText'
import { StarCost } from './Stars'
import { TermNotes } from './Terms'

interface Props {
  card: CardDef
  ctx?: DescribeContext
  disabled?: boolean
  /** 戦闘中、残りのエナジーでは足りない */
  short?: boolean
  /** 戦闘中、ためた星屑スターでは足りない */
  starShort?: boolean
  /** 戦闘中、所持金では足りない */
  goldShort?: boolean
  /** このターンだけコストが下がっている */
  discounted?: boolean
  /** この戦闘の間、コストが上がっている */
  raised?: boolean
  /** 今使うと、組み合わせの追加効果が起きる。枠を金色に光らせる */
  synergy?: boolean
  /** 今研がれた。この時間（ミリ秒）だけ待って、金色に閃く */
  whetted?: number
  /** 今だけ増えているダメージ（「+8」「1.5倍」など）や、選ぶと起きること */
  boost?: string
  /** 手札以外の、じっくり読んで選ぶ画面で使う大きさ */
  large?: boolean
  /** 見るだけの一覧では渡さない */
  onClick?: (element: HTMLElement) => void
  /** カーソルが指しているか。手札では並び全体を見て決めるので、カードごとの当たり判定は使わない（fx/handHover.ts） */
  pointed?: boolean
  /** キーボードで選んでいる間（指なら触れている間）だけ true になる。pointed を渡さなければ、カーソルでも */
  onPreview?: (active: boolean) => void
  /** 押した瞬間。引っぱって使えるカードだけに渡す（fx/cardDrag.ts） */
  onGrab?: (event: PointerEvent) => void
}

/** 長い名前は、枠に収まるように字を縮める。英数字は半分の幅と数える */
const nameSize = (name: string) => {
  const width = [...name].reduce((sum, letter) => sum + (letter < '\u0100' ? 0.6 : 1), 0)
  return width > 9 ? `${9 / width}em` : undefined
}
/** とても長い名前は、かぎかっこの前で2行に分ける */
const nameLines = (name: string) => (name.length > 14 && name.includes('「') ? name.split(/(?=「)/) : [name])

/**
 * 外側は動かない当たり判定、内側が浮き上がる見た目。
 * 分けておかないと、カードの下端でホバーが点滅する。
 */
export function Card({ card, ctx, disabled = false, short = false, starShort = false, goldShort = false, discounted = false, raised = false, synergy = false, whetted, boost, large = false, pointed, onClick, onPreview, onGrab }: Props) {
  const kind = CARD_KINDS[cardKind(card)]
  const statuses = cardStatuses(card)
  const themed = statuses.length > 0
  const terms = cardTerms(card)
  const made = madeCards(card)
  const hasHelp = terms.length + made.length > 0 || (!!card.flavor && !large)
  const lines = describeCard(card, ctx)
  // 行が少ないカードは場所が余るので、数値をさらに大きくする
  const roomy = lines.length <= 2 && lines.every((line) => line.length <= 10)
  // 条件つきの効果などで文が長いカードは、数値を控えめにして枠に収める
  const wordy = ((card.synergy || card.starCost || card.goldCost) && lines.join('').length > 20) || lines.join('').length > 23

  const box = useRef<HTMLDivElement>(null)
  const helpId = useId()
  const [asked, setHelp] = useState(false)
  const help = asked || !!pointed
  const byMouse = pointed === undefined
  const point = (active: boolean) => {
    setHelp(active)
    onPreview?.(active)
  }

  return (
    <div
      ref={box}
      role={onClick ? 'button' : 'group'}
      aria-label={onClick ? undefined : card.name}
      tabIndex={0}
      aria-disabled={onClick && disabled}
      aria-describedby={help && hasHelp ? helpId : undefined}
      data-card={card.id}
      data-click-sound={onGrab || !onClick ? undefined : true}
      onPointerEnter={(event) => event.pointerType === 'mouse' && byMouse && point(true)}
      onPointerLeave={(event) => (event.pointerType !== 'mouse' ? onPreview?.(false) : byMouse && point(false))}
      // 指では、触れている間に結果の予告を、離したら用語の説明を出し、ほかの場所に触れたら消す
      onPointerDown={(event) => {
        if (event.pointerType !== 'mouse') onPreview?.(true)
        if (!disabled) onGrab?.(event)
      }}
      onPointerUp={(event) => event.pointerType !== 'mouse' && setHelp(true)}
      onFocus={(event) => event.currentTarget.matches(':focus-visible') && point(true)}
      onBlur={() => point(false)}
      onClick={(event) => !disabled && onClick?.(event.currentTarget)}
      onKeyDown={(event) => {
        if (!onClick || disabled || event.repeat || (event.key !== 'Enter' && event.key !== ' ')) return
        event.preventDefault()
        onClick(event.currentTarget)
      }}
      style={themed ? (lookVariables(statuses) as CSSProperties) : undefined}
      className={`card ${large ? 'card-large' : ''} rarity-${card.rarity} ${card.type === 'curse' ? 'card-curse' : card.type === 'snare' ? 'card-snare' : ''} ${card.compels ? 'card-compels' : ''} ${themed ? `card-status card-status-${statuses[0]}` : ''} ${card.forged ? 'card-forged' : ''} ${synergy ? 'card-synergy' : ''} ${card.honed ? 'card-honed' : ''} shrink-0 rounded-lg text-center select-none ${
        disabled ? 'cursor-not-allowed' : `card-ready ${onClick ? 'cursor-pointer' : ''}`
      }`}
    >
      <div className="card-lift">
        {/* 使えないカードの暗さに巻き込まれないよう、カードの面の外に置く */}
        <span
          role="img"
          aria-label={card.unplayable ? '使用不可' : `必要エナジー ${card.cost}${short ? '（足りない）' : discounted ? '（下がっている）' : raised ? '（上がっている）' : ''}`}
          className={`card-cost crisp tabular-nums ${card.starCost ? 'card-cost-paired' : card.goldCost ? 'card-cost-gilded' : ''} ${card.unplayable ? 'card-cost-none' : short ? 'card-cost-short' : discounted ? 'card-cost-free' : raised ? 'card-cost-raised' : ''}`}
        >
          {card.unplayable ? '✕' : card.cost}
        </span>
        {card.starCost && <StarCost cost={card.starCost} short={starShort} />}
        {card.goldCost && (
          <span
            role="img"
            aria-label={`必要な金貨 ${card.goldCost}${goldShort ? '（足りない）' : ''}`}
            className={`card-gold tabular-nums ${goldShort ? 'card-gold-short' : ''}`}
          >
            {card.goldCost}
            <small>G</small>
          </span>
        )}
        {(short || starShort || goldShort) && (
          <span aria-hidden className="card-short-note">
            {short ? 'エナジー不足' : starShort ? 'スター不足' : '金貨不足'}
          </span>
        )}
        {synergy && (
          <>
            <span aria-hidden className="card-synergy-aura" />
            <span role="img" aria-label="追加効果が発動します" className="card-synergy-mark">
              <svg viewBox="0 0 24 24" aria-hidden>
                <path d="M12 1l2.800 8.200L23 12l-8.200 2.800L12 23l-2.800-8.200L1 12l8.200-2.800z" />
              </svg>
            </span>
          </>
        )}
        {whetted !== undefined && <span key={card.honed} aria-hidden className="card-whet" style={{ '--delay': `${whetted}ms` } as CSSProperties} />}
        {card.stamps && (
          <span key={card.stamps.length} role="img" aria-label={`スタンプ ${stampBadge(card.stamps)}`} className="card-stamp">
            {stampBadge(card.stamps)}
          </span>
        )}
        {boost && (
          <span role="img" aria-label={boost} className="card-boost">
            {boost}
          </span>
        )}
        <div className="card-face flex h-full flex-col overflow-hidden rounded-lg bg-trench">
          <div className={`card-art relative shrink-0 ${kind.art}`}>
            <CardArt type={card.type} className="card-art-back" />
            <span role="img" aria-label={card.type === 'curse' || card.type === 'snare' ? kind.name : `${kind.name}・${RARITIES[card.rarity].name}`} className="card-mark">
              {kind.mark}
            </span>
            {/* 専用カードの印。下の線の色が役職や性格を表す */}
            {ORIGINS[card.owner] && (
              <span
                role="img"
                aria-label={`${ORIGINS[card.owner].label}のカード`}
                className="card-role"
                style={{ '--role': ORIGINS[card.owner].color } as CSSProperties}
              />
            )}
          </div>
          {/* 絵の上、文字の板の下に重ねる模様 */}
          {statuses.map((id, i) => (
            <span
              key={id}
              aria-hidden
              className={`card-fx card-fx-${id} ${statuses.length < 2 ? '' : i === 0 ? 'card-fx-first' : 'card-fx-last'}`}
            />
          ))}
          <div className="card-text flex flex-1 flex-col">
            <div className="card-name font-display font-bold">
              {nameLines(card.name).map((part, _, parts) => (
                <span key={part} className={parts.length > 1 ? 'card-name-part' : undefined} style={{ fontSize: nameSize(part) }}>
                  {part}
                </span>
              ))}
            </div>

            <div className={`card-effect flex flex-1 flex-col justify-center text-white ${roomy ? 'card-effect-roomy' : wordy ? 'card-effect-wordy' : ''}`}>
              {lines.map((line) => (
                <div key={line}>
                  <RichText text={line} />
                </div>
              ))}
            </div>
            {/* 手札では場所が足りないので、横の補足に出す */}
            {large && card.flavor && <div className="card-flavor">{card.flavor}</div>}
          </div>
        </div>
      </div>
      {help && hasHelp && (
        <Floating id={helpId} anchor={box} side="beside">
          <TermNotes terms={terms} made={made} flavor={large ? undefined : card.flavor} />
        </Floating>
      )}
    </div>
  )
}
