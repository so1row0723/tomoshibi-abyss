import { activeStatuses } from '../game/statuses'
import type { Combatant, PassiveDef, StatusId } from '../game/types'
import { POWERS } from '../data/powers'
import { Icon, LineArt } from './Art'
import { RichText } from './RichText'
import { Tooltip } from './Tooltip'

const STATUS_COLOR: Record<StatusId, string> = {
  strength: 'text-lamp',
  vulnerable: 'text-coral',
  weak: 'text-shield',
  doom: 'text-foam',
  curse: 'text-curse',
  poison: 'text-venom',
  ruin: 'text-[#d98cff]',
}

/** 敵の特性と、今の様子 */
export interface PassiveView {
  def: PassiveDef
  /** 説明に添える、今の様子 */
  now?: string
  /** 印の右下に出す短い文字 */
  badge?: string
  /** このターンはもう働かない */
  spent?: boolean
}

interface Props {
  name: string
  /** 特性（敵だけ） */
  passive?: PassiveView
  unit: Combatant
  /** 指しているカードを使ったあとの姿。予告として重ねて見せる */
  after?: Combatant
  /** 世界のルールで解けない状態異常 */
  lasting?: StatusId
  /** 得ているパワー（プレイヤーだけ） */
  powers?: Record<string, number>
}

/** 足元に出す、名前・盾の付いたHPバー・状態異常。敵とプレイヤーで共用する。 */
export function UnitStatus({ name, unit, after = unit, lasting, powers = {}, passive }: Props) {
  const statuses = activeStatuses(unit)
  const width = `${(unit.hp / unit.maxHp) * 100}%`
  const restWidth = `${(Math.min(unit.hp, after.hp) / unit.maxHp) * 100}%`
  /** たまった破滅が、残りのHPに届いている */
  const ruin = after.statuses.ruin ?? 0
  const ruined = ruin > 0 && after.hp > 0 && ruin >= after.hp
  const blockChange = after.block - unit.block
  return (
    <div className="unit-status">
      <div className={`unit-name crisp ${name.length > 11 ? 'unit-name-long' : ''} ${name.length > 16 ? 'unit-name-wrap' : ''}`}>{name}</div>
      <div className="unit-vitals">
        <div className={`hp-bar ${unit.block > 0 ? 'hp-bar-guarded' : ''}`}>
          {/* 減った分が白く残り、遅れて縮む。予告中は、減る予定の分が点滅する */}
          <div
            className={`absolute inset-y-0 left-0 rounded-full transition-[width] delay-500 duration-500 ${after.hp < unit.hp ? 'hp-losing' : 'bg-foam'}`}
            style={{ width }}
          />
          <div
            className={`absolute inset-y-0 left-0 rounded-full bg-[#d8412f] transition-[width] duration-100 ${after.hp === unit.hp ? 'delay-150' : ''}`}
            style={{ width: restWidth }}
          />
          {ruin > 0 && after.hp > 0 && (
            <div className={`ruin-mark ${ruined ? 'ruin-ready' : ''}`} style={{ width: `${Math.min(ruined ? after.hp : ruin, unit.maxHp) / unit.maxHp * 100}%` }} />
          )}
          <div className="hp-value crisp">
            {after.hp === unit.hp ? (
              <>
                {unit.hp} / {unit.maxHp}
              </>
            ) : (
              <>
                {unit.hp} → <span className="text-[#ffe27a]">{after.hp}</span>
              </>
            )}
          </div>
        </div>
        {ruined && (
          <span role="img" aria-label="破滅が残りHPに届いた。ターンの終わりに即死する" className="ruin-skull">
            <Icon name="ruin" className="size-5" />
          </span>
        )}
        <span role="img" aria-label={`ブロック ${unit.block}`} data-mark="block" className={`block-badge ${unit.block > 0 ? 'block-badge-on' : ''}`}>
          <svg viewBox="0 0 48 52" className="absolute inset-0 size-full" aria-hidden>
            <path d="M24 3 5 10v17c0 11 8 18 19 22 11-4 19-11 19-22V10z" strokeWidth="3" strokeLinejoin="round" />
          </svg>
          <span className={`crisp relative ${unit.block > 99 ? 'text-[0.72em]' : ''}`}>{unit.block}</span>
          {blockChange !== 0 && (
            <span className={`preview-tag block-change ${blockChange > 0 ? 'preview-gain' : ''}`}>
              {blockChange > 0 ? '+' : '−'}
              {Math.abs(blockChange)}
            </span>
          )}
        </span>
      </div>
      <div className="unit-statuses">
        {passive && (
          <Tooltip
            title={passive.def.name}
            note={<span className="passive-note">敵の特性</span>}
            text={
              <>
                <RichText text={passive.def.description} />
                {passive.now && (
                  <span className="passive-now">
                    <RichText text={passive.now} />
                  </span>
                )}
              </>
            }
            className="relative block"
          >
            <span data-passive={passive.def.id} data-mark={passive.def.thorns ? 'thorns' : undefined} className={`passive-mark ${passive.spent ? 'passive-spent' : ''}`}>
              <LineArt path={passive.def.icon} className="size-6" />
            </span>
            {passive.badge && (
              <span key={passive.badge} className="passive-badge">
                {passive.badge}
              </span>
            )}
          </Tooltip>
        )}
        {Object.entries(powers).map(([id, amount]) => (
          <Tooltip key={id} title={POWERS[id].name} text={<RichText text={`${POWERS[id].describe(amount)}。`} />} className="relative block">
            <span className="grid size-8 place-items-center rounded-lg border-2 border-current bg-black/70" style={{ color: POWERS[id].color }}>
              <LineArt path={POWERS[id].icon} className="size-5" />
            </span>
            {!POWERS[id].single && (
              <span
                key={amount}
                className="absolute -right-1.5 -bottom-1 min-w-4 animate-bump rounded-full bg-abyss px-1 text-center text-xs leading-4 font-bold tabular-nums"
              >
                {amount}
              </span>
            )}
          </Tooltip>
        ))}
        {statuses.map(({ def, stacks }) => (
          <Tooltip
            key={def.id}
            title={`${def.name} ${stacks}`}
            text={def.describe(stacks) + (def.id === lasting ? '（この世界では、1より減らない）' : '')}
            className={`relative block ${STATUS_COLOR[def.id]}`}
          >
            <span data-mark={def.id} className="grid size-8 place-items-center rounded-full bg-black/70">
              <Icon name={def.id} className="size-5" />
            </span>
            {/* 数値が変わるたびに弾む */}
            <span
              key={stacks}
              className="absolute -right-1.5 -bottom-1 min-w-4 animate-bump rounded-full bg-abyss px-1 text-center text-xs leading-4 font-bold tabular-nums"
            >
              {stacks}
            </span>
          </Tooltip>
        ))}
      </div>
    </div>
  )
}
