import { CARDS } from '../data/cards'
import { KEYWORD } from '../data/keywords'
import { POWERS } from '../data/powers'
import { STATUSES } from '../data/statuses'
import { stampLabel } from './stampMath'
import { baseBlock, blockGain, effectDamage } from './statuses'
import type { CardDef, Combatant, DamageEffect, Effect, Synergy, TrapState } from './types'

/** 戦闘中なら使用者と相手を渡すと、補正後のダメージで説明文を作る。 */
export interface DescribeContext {
  self: Combatant
  foe: Combatant
  /** このターンに使ったカードの枚数 */
  cardsThisTurn?: number
  /** この戦闘で鍛造した分 */
  forge?: number
  /** 相棒の巨腕の残りHP */
  arm?: number
}

/** このターンに使った枚数で増える分の説明。戦闘中は、今の枚数を書く */
const perCardNote = (plus: number, count?: number) =>
  count === undefined ? `（このターンに使った1枚につき+${plus}）` : `（使った${count}枚の分を含む）`

/** ためているスターで増える分の説明。戦闘中は、今の数を書く */
const perStarNote = (plus: number, count?: number) =>
  count === undefined ? `（スター1につき+${plus}）` : `（スター${count}×${plus}を含む）`

function describeDamage(effect: DamageEffect, ctx?: DescribeContext): string {
  // だれに当たるか決まっていない攻撃には、狙っている敵の弱体などを含めない
  const foe = ctx && (effect.random ? { ...ctx.foe, statuses: {} } : ctx.foe)
  const damage = ctx ? effectDamage(effect, ctx.self, foe!) : effect.amount
  // 沈んだ手札でも数字が見えるよう、1行に収まる短さにする
  const all = effect.all ? '全体に' : effect.random ? 'ランダムな敵に' : ''
  if (effect.per === 'stars') {
    return ctx && effect.count !== undefined
      ? `${all}${damage}ダメージ（スター${effect.count}×${effect.amount}）`
      : `スター1につき${all}${effect.amount}ダメージ`
  }
  if (effect.per === 'devices' || effect.per === 'turrets') {
    const source = effect.per === 'devices' ? '設置' : '砲台'
    return ctx && effect.count !== undefined
      ? `${all}${damage}ダメージ（${source}${effect.count}基×${effect.amount}）`
      : `${source}1基につき${all}${effect.amount}ダメージ`
  }
  if (effect.per === 'relics' || effect.per === 'tricks') {
    const [source, unit] = effect.per === 'relics' ? ['レリック', '個'] : ['仕掛け', '回']
    return ctx && effect.count !== undefined
      ? `${all}${damage}ダメージ（${source}${effect.count}${unit}×${effect.amount}）`
      : `${source}1${unit}につき${all}${effect.amount}ダメージ`
  }
  if (effect.per === 'exhausted') {
    const rule = `使い切り1枚につき${all}${effect.amount}ダメージ`
    return ctx && effect.count !== undefined ? `${rule}\n現在：${effect.count}枚 → 合計${damage}ダメージ` : rule
  }
  if (effect.per) {
    const source = '捨てた札'
    return ctx && effect.count !== undefined
      ? `${all}${damage}ダメージ（${source}${effect.count}枚×${effect.amount}）`
      : `${source}1枚につき${all}${effect.amount}ダメージ`
  }
  if (effect.plusPerDevice) {
    return ctx && effect.count !== undefined
      ? `${all}${damage}ダメージ（設置${effect.count}基の分を含む）`
      : `${all}${effect.amount}ダメージ（設置1基につき+${effect.plusPerDevice}）`
  }
  if (effect.plusPerCard) return `${all}${damage}ダメージ${perCardNote(effect.plusPerCard, ctx && effect.count)}`
  if (effect.plusPerStar) return `${all}${damage}ダメージ${perStarNote(effect.plusPerStar, ctx && effect.count)}`
  if (effect.plusBlock) {
    const source = `ブロックの値${effect.amount > 0 ? `+${effect.amount}` : ''}`
    return ctx ? `${all}${damage}ダメージ（${source}）` : `${all}${source}のダメージ`
  }
  if (effect.perCard) {
    return ctx?.cardsThisTurn === undefined
      ? `${damage}ダメージ×このターンに使った枚数`
      : `${damage}ダメージを${ctx.cardsThisTurn + 1}回（使った枚数）`
  }

  const times = effect.times && effect.times > 1 ? `を${effect.times}回` : ''
  if (effect.arm) return `巨腕が${damage}ダメージ${times}（倒れていればHP${effect.arm}で復活）`

  const bonus = effect.plusFoeStatus ? `（敵の${STATUSES[effect.plusFoeStatus].name}の値を加算）` : ''
  return `${all}${damage}ダメージ${times}${bonus}`
}

function describeEffect(effect: Effect, ctx?: DescribeContext): string {
  switch (effect.kind) {
    case 'damage':
      return describeDamage(effect, ctx)
    case 'block':
      return `${ctx ? blockGain(baseBlock(effect), ctx.self) : effect.amount}ブロック${effect.plusPerCard ? perCardNote(effect.plusPerCard, ctx && effect.count) : ''}${effect.plusPerStar ? perStarNote(effect.plusPerStar, ctx && effect.count) : ''}`
    case 'status':
      return `${effect.target === 'self' ? '自分' : effect.all ? '全体' : '敵'}に${STATUSES[effect.status].name}${effect.amount}`
    case 'multiply':
      return `敵の${STATUSES[effect.status].name}を${effect.factor}倍にする`
    case 'trigger':
      return `敵の${STATUSES[effect.status].name}がすぐ効く`
    case 'loseHp':
      return `HPを${effect.amount}失う`
    case 'draw':
      return effect.perFoeWith
        ? `${STATUSES[effect.perFoeWith].name}の敵1体につき${effect.amount}枚引く`
        : `${effect.amount}枚引く${effect.free ? `（うち${effect.free}枚はこのターン0コスト）` : ''}`
    case 'redraw':
      return `手札をすべて捨て、${effect.extra > 0 ? `捨てた枚数+${effect.extra}枚引く` : '同じ枚数引く'}`
    case 'freeRandom':
      return `手札のどれか${effect.amount}枚がこのターン0コスト`
    case 'addCard':
      return effect.unlessHeld
        ? `『${CARDS[effect.cardId].name}』がなければ手札に${effect.amount}枚`
        : `手札に『${CARDS[effect.cardId].name}』を${effect.amount}枚`
    case 'addAttacks':
      return `手札にランダムな攻撃カードを${effect.amount}枚`
    case 'power':
      return POWERS[effect.power].describe(effect.amount)
    case 'discard':
      return effect.amount === 'all' ? '手札をすべて捨てる' : `手札をランダムに${effect.amount}枚捨てる`
    case 'exhaust':
      return `${effect.from === 'hand' ? '手札をランダムに' : '山札の上から'}${effect.amount}枚使い切りにする`
    case 'recover':
      return `捨て札からランダムに${effect.amount}枚手札に戻す`
    case 'freePowers':
      return '手札のパワー（能）がこのターン0コスト'
    case 'stars':
      return `スター+${effect.amount}`
    case 'starGrowth':
      return `スター${effect.per}個につきスター+${effect.amount}`
    case 'scry':
      return `山札の上から${effect.amount}枚を見て、好きな枚数を捨てる\n1枚につきスター+1`
    case 'forge': {
      // 戦闘中は、鍛える前とあとのダメージも書く
      const now = ctx?.forge !== undefined && CARDS[effect.cardId].effects.reduce((sum, e) => (e.kind === 'damage' ? sum + e.amount : sum), ctx.forge)
      return `鍛造+${effect.amount}${now ? `（${now}→${now + effect.amount}）` : ''}`
    }
    case 'summon':
      return `巨腕を${effect.amount}回復（倒れていれば復活）`
    case 'armMaxHp':
      return `巨腕の最大HP+${effect.amount}`
    case 'sacrifice':
      return ctx?.arm !== undefined
        ? `${ctx.arm > 0 ? blockGain(ctx.arm + effect.amount, ctx.self) : 0}ブロック（巨腕のHPをすべて使う）`
        : `巨腕のHPをすべて使い、同じ値${effect.amount > 0 ? `+${effect.amount}` : ''}のブロック`
    case 'energy':
      return `エナジー+${effect.amount}`
    case 'heal':
      return `HPを${effect.amount}回復`
    case 'deployRandom':
      return `${effect.powers.map((id) => POWERS[id].name).join('か')}を${effect.amount}基設置（ランダム）`
    case 'scrapDevices':
      return '設置をすべて取り外す'
    case 'purgeBlock': {
      const gained = ctx && `（今は+${Math.floor(ctx.self.block / effect.per)}）`
      return `ブロックをすべて失い、${effect.per}につきエナジー+1${gained ?? ''}`
    }
    case 'conjure':
      return `山札からランダムに${effect.amount}枚手札へ。0コストの使い切りになる`
    case 'trade': {
      const name = `『${CARDS[effect.cardId].name}』`
      if (!ctx || !effect.count) return `手札の${name}をすべて捨てる\n1枚につき全体に${effect.amount}ダメージ、1枚引く`
      const damage = effectDamage({ kind: 'damage', amount: effect.amount * effect.count }, ctx.self, ctx.foe)
      return `${name}${effect.count}枚を捨てる\n全体に${damage}ダメージ\n${effect.count}枚引く`
    }
    case 'hone':
      return `手札の『${CARDS[effect.cardId].name}』をすべて強化\nダメージ+${effect.amount}（上限なし）`
    case 'exhaustPick':
      if (effect.starsPerCost) return `手札1枚を使い切りに\nコスト1につきスター+${effect.starsPerCost}`
      return `手札を1枚選び使い切りに\n攻撃なら${outcome(effect.attack)}\nほかは${outcome(effect.other)}`
    case 'split':
      if (effect.halve) return `使い切り1枚を分解\nまたは画面の数字1つを真っ二つ（÷2）`
      return `手札の使い切り1枚を${effect.cards.map((id) => `『${CARDS[id].name}』`).join('と')}に分解\nなければ『${CARDS[effect.fallback].name}』を1枚加える`
    case 'force':
      return '手札のほかの1枚をランダムに発動\n足りないエナジーは払わなくてよい'
    case 'steal':
      return `${effect.any ? '敵か自分' : '敵'}のアイコンを1つ奪い、0コストのカードにする\nなければ1枚引く`
    case 'trap':
      return `罠を設置\n${describeTrap(effect)}`
    case 'copyCard':
      return `手札の『${CARDS[effect.cardId].name}』を1枚コピー\nなければ1枚引き、それを書き換える`
    case 'stamp':
      return `画面の数字を1つ改ざんして${stampLabel(effect.stamp)}\n${effect.forbidden ? 'マナとHPまで書き換え可能！' : '強化するとマナやHPも書き換え可能になる！'}`
    case 'swapBlock':
      return `自分と敵のブロックを入れ替える${ctx ? `（${ctx.self.block}⇄${ctx.foe.block}）` : ''}`
    case 'energyDebt':
      return `次のターンのエナジー-${effect.amount}`
    case 'drawDebt':
      return `次のターンのドロー-${effect.amount}`
    case 'cleanse':
      return '自分のデバフをすべて解除'
    case 'awaken':
      return '即座にヒーロー覚醒'
    case 'snare':
      return `${effect.to === 'hand' ? '手札' : '山札'}に『${CARDS[effect.cardId].name}』を${effect.amount}枚`
  }
}

/** 効果を短く並べた文。かっこの補足は省く */
const outcome = (effects: Effect[], ctx?: DescribeContext) =>
  effects.map((effect) => describeEffect(effect, ctx).replace(/（.*?）/g, '')).join('、')

/** 罠が働いたときに起きること */
export const describeTrap = ({ effects, dodge }: Pick<TrapState, 'effects' | 'dodge'>) =>
  `次に敵が攻撃してきたら${dodge ? '100%回避し' : '先に'}${outcome(effects)}`

/** card のために手札の chosen を選ぶと起きること */
export const pickOutcome = (card: CardDef, chosen: CardDef) =>
  card.effects
    .flatMap((e) => {
      if (e.kind === 'split') return ['分解する']
      if (e.kind === 'exhaustPick' && e.starsPerCost) return [`スター+${chosen.cost * e.starsPerCost}`]
      return e.kind === 'exhaustPick' ? [outcome(chosen.type === 'attack' ? e.attack : e.other)] : []
    })
    .join('、')

function describeSynergy({ when, effects, cost }: Synergy, cardId: string, ctx?: DescribeContext): string[] {
  if (!effects && cost === undefined) return []
  const condition = {
    hurt: () => 'HPを失ったターンは',
    block: () => `ブロック${'atLeast' in when ? when.atLeast : ''}以上なら`,
    foeHas: () => `敵が${'status' in when ? STATUSES[when.status].name : ''}なら`,
    devices: () => `設置${'atLeast' in when ? when.atLeast : ''}基以上なら`,
    holding: () => ('cardId' in when && when.cardId === cardId ? '手札に2枚以上なら' : `手札に${'cardId' in when ? `『${CARDS[when.cardId].name}』` : ''}があれば`),
    holdingAttack: () => '手札に攻撃カードがあれば',
    forged: () => '鍛造していれば',
    awakened: () => 'ヒーロー覚醒中なら',
    loneAttack: () => '手札に他の攻撃カードがなければ',
  }[when.kind]()
  if (!effects) return [`${condition}${cost}コスト`]
  return [`${condition}${cost === undefined ? '' : `${cost}コストで`}${outcome(effects, ctx)}`]
}

export function describeCard(card: CardDef, ctx?: DescribeContext): string[] {
  let now = ctx
  // 2種類を一度に置くカードは、何を置くかだけを短く書く。働きは横の補足に出る
  const kit = card.effects.filter((e) => e.kind === 'power' && POWERS[e.power].device)
  const lines = card.effects.flatMap((effect) => {
    if (kit.length > 1 && effect.kind === 'power' && kit.includes(effect)) {
      const { name, device } = POWERS[effect.power]
      return [`${name}${effect.amount}${device}${effect === kit.at(-1) ? 'を設置' : 'と'}`]
    }
    // 長い効果は、改行で何行かに分けてある
    const line = describeEffect(effect, now).split('\n')
    // 先に得るブロックを、続く「ブロックの値のダメージ」に含める
    if (now && effect.kind === 'block') {
      now = { ...now, self: { ...now.self, block: now.self.block + blockGain(baseBlock(effect), now.self) } }
    }
    return line
  })
  // 条件を満たしたら、加わった効果のほうをそのまま書く
  if (card.synergy && !card.lit) lines.push(...describeSynergy(card.synergy, card.id, now))
  if (card.goldCost) lines.unshift(`${card.goldCost}Gを払う`)
  if (card.unplayable) lines.push('使用不可')
  // くわしい決まりは、カードの横の補足（data/keywords.ts）に出す
  if (card.compels) lines.unshift('強制')
  if (card.blocksDraw) lines.push('ドロー無効')
  if (card.held && !card.compels) lines.push(`手札に残ると、ターン終了時に${card.held.map((effect) => describeEffect(effect)).join('、')}`)
  if (card.note) lines.push(card.note)
  if (card.starCost === 'all') lines.push('スターをすべて使う')
  if (card.forged) lines.push('鍛造で強くなる')
  if (card.freeAfter) lines.push(`このターン${card.freeAfter}枚以上使うと0コスト`)
  if (card.refundsStars) lines.push(`倒すとスター${card.starCost}が戻る`)
  if (card.goldOnKill) lines.push(`倒すと${card.goldOnKill}G`)
  if (card.growOnKill) lines.push(`倒すと永続+${card.growOnKill}`)
  return card.exhaust ? [...lines, '使い切り'] : lines
}

/** 邪魔カードの名前と効果を、補足まで含めた文にする */
export function explainSnare(card: CardDef): string {
  const helps = [card.compels && KEYWORD.compel.help, card.blocksDraw && KEYWORD.noDraw.help].filter(Boolean)
  return `『${card.name}』（${card.cost}コスト）：${describeCard(card).join('。')}。${helps.join('')}`
}

export interface IntentPart {
  icon: 'attack' | 'block' | 'buff' | 'debuff'
  text: string
}

export function describeIntent(effects: Effect[], ctx: DescribeContext): IntentPart[] {
  return effects.flatMap((effect): IntentPart[] => {
    switch (effect.kind) {
      case 'damage': {
        const times = effect.times && effect.times > 1 ? `×${effect.times}` : ''
        return [{ icon: 'attack', text: `${effect.all ? '全体' : ''}${effectDamage(effect, ctx.self, ctx.foe)}${times}` }]
      }
      case 'block':
        return [{ icon: 'block', text: `${blockGain(effect.amount, ctx.self)}` }]
      case 'status': {
        const def = STATUSES[effect.status]
        // 自分にかける悪い効果は、こちらが受けるものと取り違えないように書き分ける
        const own = effect.target === 'self' && def.kind === 'debuff' ? '自身に' : ''
        return [{ icon: def.kind, text: `${own}${def.name}${effect.amount}` }]
      }
      case 'heal':
        return [{ icon: 'buff', text: `HP${effect.amount}回復` }]
      case 'snare':
        return [{ icon: 'debuff', text: `${effect.to === 'hand' ? '手札' : '山札'}に${CARDS[effect.cardId].name}${effect.amount > 1 ? `×${effect.amount}` : ''}` }]
      default:
        return []
    }
  })
}
