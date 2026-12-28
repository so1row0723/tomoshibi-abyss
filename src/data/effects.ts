import type { Effect, StatusId, TrapId } from '../game/types'

/** カードと敵のデータを短く書くための部品 */

export const damage = (amount: number, times = 1): Effect => ({ kind: 'damage', amount, times })
/** 生きている敵すべてに当てる */
export const damageAll = (amount: number, times = 1): Effect => ({ kind: 'damage', amount, times, all: true })
/** 自分の今のブロックの値（に amount を足したもの）だけのダメージ */
export const blockDamage = (amount = 0): Effect => ({ kind: 'damage', amount, plusBlock: true })
export const blockDamageAll = (amount = 0): Effect => ({ kind: 'damage', amount, plusBlock: true, all: true })
/** このターンに使ったカードの枚数だけ当てる */
export const damagePerCard = (amount: number): Effect => ({ kind: 'damage', amount, perCard: true })
/** この戦闘の間だけのカードを手札に加える */
export const addCard = (cardId: string, amount: number): Effect => ({ kind: 'addCard', cardId, amount })
/** ランダムな攻撃カードを手札に加える */
export const addAttacks = (amount: number): Effect => ({ kind: 'addAttacks', amount })
/** パワー（data/powers.ts）を得る */
export const power = (id: string, amount: number): Effect => ({ kind: 'power', power: id, amount })
/** この状態異常を持つ敵1体につき、カードを引く */
export const drawPerFoe = (status: StatusId, amount: number): Effect => ({ kind: 'draw', amount, perFoeWith: status })
/** この戦闘で使い切りになったカード1枚につき、amount のダメージ */
export const damagePerExhausted = (amount: number): Effect => ({ kind: 'damage', amount, per: 'exhausted' })
/** 手札をすべて捨て、1枚につき amount のダメージを全体に与える */
export const discardHandDamageAll = (amount: number): Effect[] => [
  { kind: 'discard', amount: 'all' },
  { kind: 'damage', amount, per: 'hand', all: true },
]
/** 相棒の巨腕が殴る。倒れていれば、HP revive で復活させてから */
export const armDamage = (amount: number, revive: number, times = 1): Effect => ({ kind: 'damage', amount, times, arm: revive })
/** 相棒の巨腕を回復する。倒れていれば復活する */
export const summon = (amount: number): Effect => ({ kind: 'summon', amount })
/** 相棒の巨腕の最大HPを増やす */
export const armMaxHp = (amount: number): Effect => ({ kind: 'armMaxHp', amount })
/** 相棒の巨腕の残りHPを、すべてブロックに変える */
export const sacrifice = (extra = 0): Effect => ({ kind: 'sacrifice', amount: extra })
/** 星屑スターを得る */
export const stars = (amount: number): Effect => ({ kind: 'stars', amount })
/** ためている星屑スター1つにつき amount のダメージ。starCost: 'all' と組み合わせる */
export const damagePerStar = (amount: number): Effect => ({ kind: 'damage', amount, per: 'stars' })
/** ためている星屑スター1つにつき perStar を足す。スターは減らない */
export const damagePlusStars = (amount: number, perStar: number): Effect => ({ kind: 'damage', amount, plusPerStar: perStar })
export const blockPlusStars = (amount: number, perStar: number): Effect => ({ kind: 'block', amount, plusPerStar: perStar })
/** 山札の上から見て、捨てた枚数だけスターを得る */
export const scry = (amount: number): Effect => ({ kind: 'scry', amount })
/** 手札を1枚選んで使い切りにし、そのコスト1につき perCost のスターを得る */
export const starAlchemy = (perCost: number): Effect => ({ kind: 'exhaustPick', attack: [], other: [], starsPerCost: perCost })
/** 『潮の聖剣』が手札になければ1枚加え、この戦闘の間ずっと amount 強くする */
export const forgeSword = (amount: number): Effect[] => [
  { kind: 'addCard', cardId: 'holy-sword', amount: 1, unlessHeld: true },
  { kind: 'forge', cardId: 'holy-sword', amount },
]
/** 設置している砲台とドローン1つにつき、全体に amount のダメージを与え、すべて取り外す */
export const releaseDevices = (amount: number): Effect[] => [{ kind: 'damage', amount, per: 'devices', all: true }, { kind: 'scrapDevices' }]
/** 設置している砲台1つにつき、全体に amount のダメージ */
export const damageAllPerTurret = (amount: number): Effect => ({ kind: 'damage', amount, per: 'turrets', all: true })
/** 砲台かドローンを、ランダムに設置する */
export const deployRandom = (amount: number): Effect => ({ kind: 'deployRandom', powers: ['auto-turret', 'defense-drone'], amount })
/** 自分のブロックをすべて失い、per につきエナジーを1得る */
export const purgeBlock = (per: number): Effect => ({ kind: 'purgeBlock', per })
/** 山札からランダムに手札へ加え、0コストの使い切りにする */
export const conjure = (amount: number): Effect => ({ kind: 'conjure', amount })
/** ランダムな敵に当てる。1回ごとに相手を選び直す */
export const damageRandom = (amount: number, times: number): Effect => ({ kind: 'damage', amount, times, random: true })
/** 相手の状態異常の数値を足したダメージ */
export const damagePlusStatus = (amount: number, status: StatusId): Effect => ({ kind: 'damage', amount, plusFoeStatus: status })
/** 手札の cardId をすべて、全体へのダメージとドローに変える */
export const trade = (cardId: string, amount: number): Effect => ({ kind: 'trade', cardId, amount })
/** 手札の cardId をすべて研ぎ、ダメージを amount 増やす */
export const hone = (cardId: string, amount: number): Effect => ({ kind: 'hone', cardId, amount })
/** 手札を1枚選んで使い切りにする。攻撃カードかどうかで、起きることが変わる */
export const exhaustPick = (attack: Effect[], other: Effect[]): Effect => ({ kind: 'exhaustPick', attack, other })
/** 手札の使い切りカードを1枚選び、『つかう』と『切り』に分ける */
export const splitCard: Effect = { kind: 'split', cards: ['tsukau', 'kiri'], fallback: 'tsukau' }
/** splitCard に加えて、画面の数字を1つ半分に切ることもできる */
export const splitOrHalve: Effect = { ...splitCard, halve: true }
/** 手札のほかの1枚を、エナジーが足りなくてもランダムに使う */
export const forceCard: Effect = { kind: 'force' }
/** 敵の足元のアイコンを1つ奪い、カードにする */
export const steal: Effect = { kind: 'steal', cardId: 'stolen-buff' }
/** 敵と自分の足元から、選んだアイコンを1つ奪い、カードにする */
export const stealAny: Effect = { ...steal, any: true }
/** 罠を仕掛ける。次の敵の攻撃の直前に、effects が起きる */
export const trap = (id: TrapId, ...effects: Effect[]): Effect => ({ kind: 'trap', trap: id, effects })
/** 罠を仕掛ける。次の敵の攻撃を避けて、effects が起きる */
export const dodgeTrap = (id: TrapId, ...effects: Effect[]): Effect => ({ kind: 'trap', trap: id, effects, dodge: true })
/** 手札のカードを写す。なければ、引いたカードを書き換える */
export const copyCard = (cardId: string): Effect => ({ kind: 'copyCard', cardId })
/** 画面の数字1つを amount 倍にする。forbidden なら、エナジーとHPも選べる */
export const timesStamp = (amount: number, forbidden = false): Effect => ({ kind: 'stamp', stamp: { op: 'times', amount }, forbidden })
/** 画面の数字1つに amount を足す（負なら引く） */
export const plusStamp = (amount: number, forbidden = false): Effect => ({ kind: 'stamp', stamp: { op: 'plus', amount }, forbidden })
/** 自分と敵のブロックを入れ替える */
export const swapBlock: Effect = { kind: 'swapBlock' }
/** 持っているレリック1個につき amount のダメージ */
export const damagePerRelic = (amount: number): Effect => ({ kind: 'damage', amount, per: 'relics' })
/** この戦闘での仕掛け1回につき、全体に amount のダメージ */
export const damageAllPerTrick = (amount: number): Effect => ({ kind: 'damage', amount, per: 'tricks', all: true })
/** 手札のランダムなカードを、このターンだけ0コストにする */
export const freeRandom = (amount: number): Effect => ({ kind: 'freeRandom', amount })
/** 手札をランダムに捨て札にする */
export const discard = (amount: number): Effect => ({ kind: 'discard', amount })
/** 手札をランダムに使い切りにする */
export const exhaustHand = (amount: number): Effect => ({ kind: 'exhaust', amount, from: 'hand' })
/** 捨て札をランダムに手札へ戻す */
export const recover = (amount: number): Effect => ({ kind: 'recover', amount })
/** 全体へのダメージ。設置している砲台とドローン1つにつき perDevice を足す */
export const damageAllPlusDevices = (amount: number, perDevice: number): Effect => ({ kind: 'damage', amount, plusPerDevice: perDevice, all: true })
/** 手札のパワーを、このターンだけ0コストにする */
export const freePowers: Effect = { kind: 'freePowers' }
/** このターンに、これより前に使ったカード1枚につき perCard を足す */
export const damagePlusCards = (amount: number, perCard: number): Effect => ({ kind: 'damage', amount, plusPerCard: perCard })
export const blockPlusCards = (amount: number, perCard: number): Effect => ({ kind: 'block', amount, plusPerCard: perCard })
/** 引いたカードのうち free 枚を、このターンだけ0コストにする */
export const drawFree = (amount: number, free: number): Effect => ({ kind: 'draw', amount, free })
/** 手札をすべて捨て、同じ枚数と extra 枚を引く */
export const redraw = (extra = 0): Effect => ({ kind: 'redraw', extra })
/** 邪魔カード（data/snares.ts）を、相手の手札に送り込む */
export const snareHand = (cardId: string, amount = 1): Effect => ({ kind: 'snare', cardId, amount, to: 'hand' })
/** 邪魔カードを、相手の山札のどこかに混ぜる */
export const snareDraw = (cardId: string, amount = 1): Effect => ({ kind: 'snare', cardId, amount, to: 'draw' })
/** 次のターンの初めに引く枚数を減らす */
export const drawDebt = (amount: number): Effect => ({ kind: 'drawDebt', amount })
/** 自分のデバフをすべて解く */
export const cleanse: Effect = { kind: 'cleanse' }
/** 「ヒーロー覚醒」になる */
export const awaken: Effect = { kind: 'awaken' }
export const block = (amount: number): Effect => ({ kind: 'block', amount })
export const draw = (amount: number): Effect => ({ kind: 'draw', amount })
export const energy = (amount: number): Effect => ({ kind: 'energy', amount })
/** 相手に状態異常を与える */
export const inflict = (status: StatusId, amount: number): Effect => ({ kind: 'status', target: 'foe', status, amount })
/** 生きている敵すべてに状態異常を与える */
export const inflictAll = (status: StatusId, amount: number): Effect => ({ kind: 'status', target: 'foe', status, amount, all: true })
/** 敵の状態異常の数値を何倍かにする */
export const multiply = (status: StatusId, factor: number): Effect => ({ kind: 'multiply', status, factor })
/** 敵の毒などを、今すぐ効かせる */
export const trigger = (status: StatusId): Effect => ({ kind: 'trigger', status })
/** 自分のHPを払う */
export const loseHp = (amount: number): Effect => ({ kind: 'loseHp', amount })
/** 自分が状態異常を得る */
export const gain = (status: StatusId, amount: number): Effect => ({ kind: 'status', target: 'self', status, amount })
