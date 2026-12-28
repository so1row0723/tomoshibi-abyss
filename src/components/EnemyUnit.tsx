import { type CSSProperties, useRef, useState } from 'react'
import { CARDS } from '../data/cards'
import { ENEMIES } from '../data/enemies'
import { hitAt } from '../fx/impact'
import { GAP_MS } from '../fx/timing'
import { useUnitMotion } from '../fx/unitMotion'
import { nextEnemyMove, upcomingUltimate } from '../game/battle'
import { describeIntent, explainSnare } from '../game/describe'
import { passiveOf, scaleDamage } from '../game/passives'
import type { BattleState, Combatant, EnemyState } from '../game/types'
import { Icon } from './Art'
import { EnemyArt, enemyLook } from './EnemyArt'
import { HitEffects } from './HitEffects'
import { type PassiveView, UnitStatus } from './UnitStatus'

/** 特性の印に添える、今の様子 */
function passiveView(battle: BattleState, enemy: EnemyState): PassiveView | undefined {
  const def = passiveOf(enemy)
  if (!def) return undefined
  if (def.shell) {
    return enemy.shell
      ? { def, badge: '有', now: '今は殻が閉じている。次に当たる1回は1ダメージになる。' }
      : { def, spent: true, badge: '割', now: 'このターンは、もう割れている。攻めどき。' }
  }
  if (def.scales) {
    const cards = battle.hand.length
    const danger = scaleDamage(enemy, cards)
    return { def, badge: `${danger}`, spent: danger === 0, now: `今の手札は${cards}枚。${danger > 0 ? `このまま終えると${danger}ダメージ。` : '今なら受けない。'}` }
  }
  if (def.snare) return { def, now: explainSnare(CARDS[def.snare]) }
  const ultimate = upcomingUltimate(enemy)
  if (ultimate) return { def, badge: `${ultimate.turns}`, now: ultimate.turns === 0 ? `次の行動で「${ultimate.name}」が来る。` : `「${ultimate.name}」まで、あと${ultimate.turns}ターン。` }
  return { def }
}

interface Props {
  battle: BattleState
  index: number
  /** 指しているカードを使ったあとの、この敵の姿 */
  after?: Combatant
  /** 決着後の演出中 */
  finished: boolean
  /** 攻撃カードを構えて、敵を選んでいる間。aimed はこの敵に矢印が向いているか */
  aiming: boolean
  aimed: boolean
  onAim: () => void
  onStrike: () => void
  onTarget: () => void
}

/** 敵1体。頭上に行動予告、足元にHP。クリックで狙いを定める。 */
export function EnemyUnit({ battle, index, after, finished, aiming, aimed, onAim, onStrike, onTarget }: Props) {
  const { popups, player } = battle
  const enemy = battle.enemies[index]
  const { name } = ENEMIES[enemy.enemyId]
  const look = enemyLook(enemy.enemyId)
  const move = nextEnemyMove(enemy)
  const ultimate = upcomingUltimate(enemy)
  const alive = enemy.hp > 0
  const crowded = battle.enemies.length > 1
  const targeted = alive && (aiming ? aimed : crowded && battle.target === index)

  const artRef = useRef<HTMLDivElement>(null)
  useUnitMotion(artRef, popups, index)
  // とどめを刺した攻撃の数字が出てから沈む。次のカードを使っても、沈み始める時刻は変えない
  const [sinkAt, setSinkAt] = useState<{ at: number; ruined: boolean } | null>(null)
  if (alive && sinkAt !== null) setSinkAt(null)
  if (!alive && sinkAt === null) {
    const last = popups.findLastIndex((popup) => popup.unit === index)
    const ruined = popups[last]?.tone === 'reap'
    setSinkAt({ at: hitAt(popups, Math.max(0, last)) + (ruined ? 0 : GAP_MS), ruined })
  }

  const losing = after ? enemy.hp - after.hp : 0
  const guarded = !!after && losing === 0 && after.block < enemy.block

  return (
    <div
      data-enemy={alive ? index : undefined}
      onPointerEnter={(event) => aiming && alive && event.pointerType === 'mouse' && onAim()}
      onClick={() => aiming && alive && onStrike()}

      className="battle-unit"
    >
      <div
        className={`intent-box ${alive && !finished ? '' : 'invisible'} ${move.ultimate ? 'ultimate-warning' : 'crisp'} ${
          crowded ? 'intent-crowded' : ''
        }`}
      >
        <span className={`leading-5 font-bold text-white ${move.ultimate ? '' : 'text-sm'}`}>
          {move.ultimate ? `必殺！ ${move.name}` : move.name}
        </span>
        <span className="mt-1 flex flex-wrap justify-center gap-1.5">
          {/* at は、スタンプを押す場所の目印 */}
          {move.effects.flatMap((effect, at) =>
            describeIntent([effect], { self: enemy, foe: player }).map((intent) => (
              <span key={at} data-intent={intent.icon} data-at={at} className={`intent-chip tabular-nums ${enemy.stamps?.[at] ? 'intent-tampered' : ''}`}>
                <Icon name={intent.icon} />
                {intent.text}
              </span>
            )),
          )}
        </span>
        {ultimate && ultimate.turns > 0 && (
          <span className={`ultimate-count crisp mt-1 text-xs leading-4 font-bold ${ultimate.turns === 1 ? 'text-coral' : 'text-foam'}`}>
            <span className="inline-block">{ultimate.name}まで</span> <span className="inline-block">あと{ultimate.turns}ターン</span>
          </span>
        )}
      </div>

      <button
        disabled={!alive || finished || !(crowded || aiming)}
        onClick={aiming ? undefined : onTarget}
        aria-label={aiming ? `${name}を攻撃する` : `${name}を狙う`}
        aria-pressed={targeted}
        data-unit={index}
        data-size={look?.size}
        data-motion={look?.motion}
        // 並んだ敵の動きがそろわないように、始まりをずらす
        style={{ '--idle': `${index * -1.4}s` } as CSSProperties}
        className={`unit-art enemy-art enabled:cursor-pointer ${crowded ? 'enemy-art-crowded' : ''} ${targeted ? 'enemy-targeted' : ''}`}
      >
        <div ref={artRef} data-pose="idle">
          <div className={alive ? '' : sinkAt?.ruined ? 'animate-reap' : 'animate-sink'} style={{ animationDelay: `${sinkAt?.at ?? 0}ms` }}>
            <EnemyArt id={enemy.enemyId} className={`w-full idle-${look?.motion}`} />
          </div>
        </div>
        <HitEffects popups={popups} unit={index} />
        {(losing > 0 || guarded) && (
          <span className="preview-tag hp-change">
            {guarded ? '防がれる' : `−${losing}`}
            {after!.hp <= 0 && <span className="text-base"> 撃破！</span>}
          </span>
        )}
      </button>
      <div className={`flex w-full justify-center transition-opacity duration-500 ${alive ? '' : 'opacity-30'}`}>
        <UnitStatus name={name} unit={enemy} after={after} passive={passiveView(battle, enemy)} />
      </div>
    </div>
  )
}
