/** ゲーム全体で使う型。データ(data/)とロジック(game/)の両方がここに依存する。 */

/** 戦闘に参加している者。敵は battle.enemies の番号で、arm は相棒「亡霊の巨腕」（battle.arm） */
export type UnitRef = 'player' | 'arm' | number
export type StatusId = 'strength' | 'vulnerable' | 'weak' | 'doom' | 'curse' | 'poison' | 'ruin'

// ---------------------------------------------------------------- 効果とカード

export interface DamageEffect {
  kind: 'damage'
  amount: number
  times?: number
  /** 生きている敵すべてに当てる（プレイヤー用） */
  all?: boolean
  /** 相手が持つこの状態異常の数値を amount に足す */
  plusFoeStatus?: StatusId
  /** 自分の今のブロックの値を amount に足す */
  plusBlock?: boolean
  /** 当てる回数が、このターンに使ったカードの枚数（このカードを含む）になる */
  perCard?: boolean
  /** この枚数に amount を掛ける。exhausted はこの戦闘で使い切りになった枚数、hand は残りの手札の枚数、stars はためた星屑スター、devices は設置の数、turrets はそのうち砲台の数、relics は持っているレリックの数、tricks は仕掛けの回数（battle.tricks） */
  per?: 'exhausted' | 'hand' | 'stars' | 'devices' | 'turrets' | 'relics' | 'tricks'
  /** 設置している砲台とドローン1つにつき、amount に足す */
  plusPerDevice?: number
  /** このターンに、これより前に使ったカード1枚につき、amount に足す */
  plusPerCard?: number
  /** ためている星屑スター1つにつき、amount に足す。スターは減らない */
  plusPerStar?: number
  /** per の今の枚数や、設置とスターの数。戦闘中に付く（game/relicRules.ts） */
  count?: number
  /** 相棒の巨腕が殴る。巨腕が倒れていれば、このHPで復活させてから */
  arm?: number
  /** 生きている敵からランダムに選んで当てる（プレイヤー用） */
  random?: boolean
  /** 筋力・弱体・脱力の影響を受けない（レリック用） */
  fixed?: boolean
  /** すべての補正のあとに掛ける倍率。戦闘中に付く（game/relicRules.ts） */
  rate?: number
  /** 行動予告の数字に押されたスタンプ。すべての補正のあとの、見えている数字を書き換える（game/moves.ts） */
  stamps?: Stamp[]
}

/** 画面の数字の書き換え方。times は掛け、plus は足す（引くときは負の数）。divide は割って、端数を切り捨てる */
export interface Stamp {
  op: 'times' | 'plus' | 'divide'
  amount: number
}

/** 奪えるもの。画面では、同じ印（data-mark）の付いたアイコンが飛ぶ */
export type LootMark = StatusId | 'thorns' | 'block'

/** スタンプやハサミ、マジックハンドの相手にする、画面の数字かアイコン */
export type StampTarget =
  /** 手札のカードの、ダメージとブロックの数字か、コスト */
  | { kind: 'card'; uid: number; part: 'number' | 'cost' }
  /** 敵の次の行動の、at 番目の効果 */
  | { kind: 'intent'; enemy: number; at: number }
  | { kind: 'status'; unit: 'player' | number; status: StatusId }
  /** 使い切りの枚数 */
  | { kind: 'exhaust' }
  /** 残りのエナジーとHPは、強化したスタンプとハサミだけ */
  | { kind: 'energy' }
  | { kind: 'hp'; unit: 'player' | number }
  /** ブロックの数字。ハサミだけ */
  | { kind: 'block'; unit: 'player' | number }
  /** 足元のアイコンそのもの。強化したマジックハンドだけ */
  | { kind: 'icon'; unit: 'player' | number; mark: LootMark }

/**
 * カード・敵の行動・レリックに共通する「効果」。
 * self / foe は使用者から見た相手なので、敵の行動にも同じ書き方が使える。
 */
export type Effect =
  | DamageEffect
  /** plusPerCard・plusPerStar と count は、ダメージと同じ */
  | { kind: 'block'; amount: number; plusPerCard?: number; plusPerStar?: number; count?: number }
  /** all は、生きている敵すべてにかける（プレイヤー用） */
  | { kind: 'status'; target: 'self' | 'foe'; status: StatusId; amount: number; all?: boolean }
  /** 相手が持つ状態異常の数値を factor 倍にする */
  | { kind: 'multiply'; status: StatusId; factor: number }
  /** 相手の毒などのダメージを、ターンを待たずに今すぐ与える。数値は減らない */
  | { kind: 'trigger'; status: StatusId }
  /** 自分のHPを代償に払う。ブロックでは防げないが、1より減ることはない */
  | { kind: 'loseHp'; amount: number }
  /** perFoeWith は、この状態異常を持つ敵1体につき amount 枚引く。free は、引いた中でこのターン0コストにする枚数 */
  | { kind: 'draw'; amount: number; perFoeWith?: StatusId; free?: number }
  /** 手札をすべて捨て、同じ枚数と extra 枚を引く */
  | { kind: 'redraw'; extra: number }
  /** 手札のランダムな amount 枚を、このターンだけ0コストにする */
  | { kind: 'freeRandom'; amount: number }
  /** この戦闘の間だけのカードを、手札に加える。unlessHeld なら、すでに手札にあるときは加えない */
  | { kind: 'addCard'; cardId: string; amount: number; unlessHeld?: boolean }
  /** 今の役職と性格で手に入る攻撃カードから、ランダムに手札に加える */
  | { kind: 'addAttacks'; amount: number }
  /** 戦闘中ずっと続くパワーを得る（data/powers.ts） */
  | { kind: 'power'; power: string; amount: number }
  /** 手札をランダムに amount 枚（'all' ならすべて）捨て札にする */
  | { kind: 'discard'; amount: number | 'all' }
  /** 手札からランダムに、または山札の上から、amount 枚を使い切りにする */
  | { kind: 'exhaust'; amount: number; from: 'hand' | 'draw' }
  /** 捨て札からランダムに amount 枚を手札に戻す */
  | { kind: 'recover'; amount: number }
  /** 今の手札にあるパワーのカードを、このターンだけ0コストにする */
  | { kind: 'freePowers' }
  /** 星屑スターを得る。ターンをまたいでも残る */
  | { kind: 'stars'; amount: number }
  /** 今ためている星屑スター per 個につき、amount 個を得る */
  | { kind: 'starGrowth'; per: number; amount: number }
  /** 山札の上から amount 枚を見て、いらないものを捨てる。捨てた枚数だけスターを得る。選ぶのを待つ間は battle.scry に枚数が入る */
  | { kind: 'scry'; amount: number }
  /** この戦闘の間、cardId のカードのダメージを、どの山にあるものもすべて amount 増やす */
  | { kind: 'forge'; cardId: string; amount: number }
  /** 相棒の巨腕のHPを回復する。倒れていれば復活する */
  | { kind: 'summon'; amount: number }
  /** 相棒の巨腕の最大HPを増やす */
  | { kind: 'armMaxHp'; amount: number }
  /** 相棒の巨腕の残りHPをすべて使い、その値に amount を足したブロックを得る */
  | { kind: 'sacrifice'; amount: number }
  | { kind: 'energy'; amount: number }
  /** powers の中からランダムに1つ選んで設置する、を amount 回 */
  | { kind: 'deployRandom'; powers: string[]; amount: number }
  /** 設置している砲台とドローンを、すべて取り外す */
  | { kind: 'scrapDevices' }
  /** 自分のブロックをすべて失い、失った per につきエナジーを1得る */
  | { kind: 'purgeBlock'; per: number }
  /** 山札からランダムに amount 枚を手札に加える。その戦闘の間、0コストで使い切りになる */
  | { kind: 'conjure'; amount: number }
  /** 手札の cardId をすべて捨て、1枚につき、全体への amount ダメージと1枚のドローに変える。count は今の枚数で、戦闘中に付く */
  | { kind: 'trade'; cardId: string; amount: number; count?: number }
  /** 選んだ手札（battle.picked）を使い切りにし、それが攻撃カードなら attack、ほかなら other が起きる。starsPerCost は、そのカードのコスト1につき得るスター */
  | { kind: 'exhaustPick'; attack: Effect[]; other: Effect[]; starsPerCost?: number }
  /** 今の手札の cardId をすべて1段階研ぎ、この戦闘の間、ダメージを amount 増やす。研げる回数に上限はない */
  | { kind: 'hone'; cardId: string; amount: number }
  | { kind: 'heal'; amount: number }
  /** 選んだ使い切りの手札（battle.picked）を使い切りの山へ送り、cards に分ける。使い切りの手札がなければ、fallback を1枚加える。halve なら、かわりに画面の数字（battle.stampOn）を半分に切ってもよい */
  | { kind: 'split'; cards: string[]; fallback: string; halve?: boolean }
  /** 手札のほかのカード1枚をランダムに使う。エナジーが足りなければ、あるだけ払う。処理は game/battle.ts */
  | { kind: 'force' }
  /** 敵の足元のアイコンを1つ奪い、cardId のカードにして手札に加える。奪えなければ1枚引く（game/loot.ts）。any なら、敵と自分のどのアイコンを奪うかを選ぶ（battle.stampOn） */
  | { kind: 'steal'; cardId: string; any?: boolean }
  /** 罠を仕掛ける。次に敵が攻撃してきたとき、その前に effects が起きる。dodge なら、その攻撃も避ける */
  | { kind: 'trap'; trap: TrapId; effects: Effect[]; dodge?: boolean }
  /** 手札の cardId を1枚写す。なければ1枚引き、この戦闘の間、cardId に書き換える */
  | { kind: 'copyCard'; cardId: string }
  /** 選んだ画面の数字（battle.stampOn）を書き換える。forbidden なら、エナジーとHPも選べる（game/stamps.ts） */
  | { kind: 'stamp'; stamp: Stamp; forbidden?: boolean }
  /** 自分と相手のブロックを入れ替える */
  | { kind: 'swapBlock' }
  /** 邪魔カードを、相手の手札か、山札のどこかに混ぜる（敵用） */
  | { kind: 'snare'; cardId: string; amount: number; to: 'hand' | 'draw' }
  /** 次のターンのエナジーを減らす */
  | { kind: 'energyDebt'; amount: number }
  /** 次のターンの初めに引く枚数を減らす */
  | { kind: 'drawDebt'; amount: number }
  /** 自分の状態異常のうち、デバフをすべて解く。世界のルールで解けないものは1残る */
  | { kind: 'cleanse' }
  /** 「ヒーロー覚醒」になる。すでになっていれば何も起きない */
  | { kind: 'awaken' }

export type TrapId = 'bear' | 'smoke'

/** 仕掛けてある罠 */
export interface TrapState {
  id: number
  trap: TrapId
  effects: Effect[]
  dodge?: boolean
}

/** 敵から奪ったもの。カードにして手札に加える */
export interface Loot {
  name: string
  effect: Effect
}

/** カードの追加効果が起きる条件。判定は game/synergy.ts */
export type SynergyCondition =
  /** このターンに自分がHPを失った（自分で払った分も含む） */
  | { kind: 'hurt' }
  | { kind: 'block'; atLeast: number }
  /** 狙っている敵が、この状態異常を持つ */
  | { kind: 'foeHas'; status: StatusId }
  /** 設置している砲台とドローンの合計 */
  | { kind: 'devices'; atLeast: number }
  /** 手札に、ほかに、このカードか攻撃カードがある */
  | { kind: 'holding'; cardId: string }
  | { kind: 'holdingAttack' }
  /** 『潮の聖剣』を鍛えてある */
  | { kind: 'forged' }
  /** 「ヒーロー覚醒」中 */
  | { kind: 'awakened' }
  /** 手札に、ほかの攻撃カードが1枚もない */
  | { kind: 'loneAttack' }

export interface Synergy {
  when: SynergyCondition
  /** 条件を満たすと加わる効果。もとの効果だけで条件が働くカードでは書かず、光らせるためだけに使う */
  effects?: Effect[]
  /** 加えるのではなく、もとの効果と入れ替える */
  instead?: boolean
  /** 条件を満たしている間のコスト */
  cost?: number
}

/** curse は、デッキに混ざるお邪魔カード（data/curses.ts）。snare は、戦闘中だけ敵に混ぜられる邪魔カード（data/snares.ts） */
export type CardType = 'attack' | 'skill' | 'power' | 'curse' | 'snare'
export type Rarity = 'common' | 'uncommon' | 'rare'

/** 役職と性格の id。data/roles.ts と data/personalities.ts に足すだけで増やせるよう、文字列にしてある */
export type RoleId = string
export type PersonalityId = string

/** 役職や性格の中に書くカードとレリック。持ち主は自動で付く */
export type OwnCard = Omit<CardDef, 'owner'>
export type OwnRelic = Omit<RelicDef, 'starterOf' | 'notFor'>

/** 役職と性格に共通する部分 */
interface OriginDef {
  /** 役職と性格を通して重ならない名前 */
  id: string
  name: string
  /** 戦い方をひとことで */
  style: string
  description: string
  /** 選択画面や専用カードの印の色 */
  color: string
  /** 最初から持っているレリック */
  relic: OwnRelic
}

/** 「ヒーロー魂」のゲージ。たまり方は%で書く。100%で effects を、エナジーなしで放てる */
export interface SoulDef {
  /** カードを1枚使うたび */
  perCard: number
  /** この役職の専用カードなら、さらに */
  ownCard: number
  /** 敵の攻撃でHPが1減るごと */
  perHp: number
  effects: Effect[]
}

/** 出航前に選ぶ役職 */
export interface RoleDef extends OriginDef {
  /** 隠し役職。はじめから選べる全役職で world を制覇するまで選べない。lock は枠に出す条件、line は乱入したときのせりふ */
  secret?: { world: WorldType; lock: string; line: string }
  maxHp: number
  /** 初期デッキ（カードの id） */
  deck: string[]
  /** 航海の間ずっとたまっていくゲージと、超必殺技。書いた役職にだけ現れる */
  soul?: SoulDef
  /** 星屑スターを使う役職。戦闘の画面に、ためた数を出す */
  usesStars?: boolean
  /** 相棒「亡霊の巨腕」を連れている役職。数値は、戦闘の初めのHP */
  arm?: number
  /** この役職だけのカード。starter でなければ報酬と闇市に並ぶ */
  cards: OwnCard[]
}

/** 出航前に選ぶ性格 */
export interface PersonalityDef extends OriginDef {
  /** 32×32の枠に描く線（SVG の path） */
  icon: string
  /** 報酬・宝箱・闇市に並ぶカード。いちばん上の1枚は、初期デッキにも入る */
  cards: OwnCard[]
}

export interface CardDef {
  id: string
  name: string
  /** 奪ったアイコンのカード。スタンプで、状態異常の数字も書き換わる */
  stolen?: boolean
  /** 持ち主の役職か性格の id。common はだれの報酬にも出る */
  owner: string
  type: CardType
  rarity: Rarity
  cost: number
  /** エナジーに加えて使う星屑スター。'all' は、1つ以上ためていれば使え、すべて使い切る */
  starCost?: number | 'all'
  /** エナジーに加えて払う金貨。航海の所持金から、使うたびに減る */
  goldCost?: number
  effects: Effect[]
  synergy?: Synergy
  /** synergy の条件を満たしていて、effects に反映済み。戦闘中に付く（game/relicRules.ts） */
  lit?: boolean
  /** このターンに、これより前にこの枚数以上のカードを使っていれば0コストになる */
  freeAfter?: number
  /** 研いだ回数。戦闘中に付く（game/deck.ts） */
  honed?: number
  /** 押されたスタンプ。戦闘中に付く（game/deck.ts） */
  stamps?: Stamp[]
  /** 鍛造した分だけ、ダメージが増えるカード（battle.forge） */
  forged?: boolean
  /** 使うとこの戦闘の間は山札に戻らない */
  exhaust?: boolean
  /** 報酬に出さない初期カード */
  starter?: boolean
  /** このカードで敵を倒すたび、その航海の間ずっと、ダメージがこれだけ増える */
  growOnKill?: number
  /** このカードで敵を倒すたびに得る金貨 */
  goldOnKill?: number
  /** このカードで敵を倒すと、使った星屑スターが戻る */
  refundsStars?: boolean
  /** ほかのカードやレリックの効果でだけ手に入る。報酬には出ない */
  generated?: boolean
  /** 使えないカード */
  unplayable?: boolean
  /** 手札にある間、ほかのカードを使えない。残したままターンを終えると、held が起きて使い切りになる */
  compels?: boolean
  /** 手札にある間、カードやレリックの効果で引けない。ターンの初めの手札は、いつもどおり引ける */
  blocksDraw?: boolean
  /** ターンの終わりに手札に残っていると、自分に起きること */
  held?: Effect[]
  /** 効果のほかに書き添える文 */
  note?: string
  /** 効果とは関わりのない、ひとこと */
  flavor?: string
  /** 何をしても、デッキから取り除けない */
  bound?: boolean
  /** 研磨したときに置き換わる部分 */
  upgrade: { cost?: number; starCost?: number | 'all'; goldCost?: number; effects?: Effect[]; synergy?: Synergy; exhaust?: boolean; growOnKill?: number; goldOnKill?: number }
}

/** デッキ内の1枚。同じカードを複数枚持てるよう uid で区別する。 */
export interface CardInstance {
  uid: number
  cardId: string
  upgraded?: boolean
  /** 敵を倒して増えたダメージ（growOnKill） */
  bonus?: number
  /** upgraded のあとに、さらに強化した回数。超ロングモードだけで付く（game/deck.ts） */
  extra?: number
  /** 戦闘中に研いだ回数。名前に「+2」のように出る。増えたダメージは bonus に入っている */
  honed?: number
  /** 敵から奪ったもの。効果と名前が、これに置き換わる */
  loot?: Loot
  /** この戦闘で押されたスタンプ。押した順に、ダメージとブロックの数字を書き換える */
  stamps?: Stamp[]
  /** 使い切りの枚数を増やしたときに紛れ込んだ、カードではないもの（data/fakes.ts）。使い切りの山にだけある */
  fake?: { id: string; line: number; /** 真っ二つになっている。line は cutLines の番号になる */ halved?: boolean }
  /** 戦闘中に作られたカード。デッキには入らず、戦闘が終わると消える */
  made?: boolean
}

// ---------------------------------------------------------------- 敵

export interface EnemyMove {
  name: string
  effects: Effect[]
  /** 必殺技。何ターン後に来るかを前もって知らせる */
  ultimate?: boolean
}

export interface EnemyDef {
  id: string
  name: string
  maxHp: number
  /** 上から順に行い、最後まで行ったら先頭に戻る */
  moves: EnemyMove[]
  /** 戦闘中ずっと働く特性（data/passives.ts） */
  passive?: string
}

/** 敵の特性。HPの下の印と、その説明。説明だけのものは、行動のほうで働く */
export interface PassiveDef {
  id: string
  name: string
  /** 32×32の枠に描く線（SVG の path） */
  icon: string
  description: string
  /** 各ターンの最初に受ける攻撃のダメージを、この数までに抑える */
  shell?: number
  /** プレイヤーが攻撃カードを使うたびに得る筋力 */
  mirror?: number
  /** ターン終了時に手札が from 枚以上残っていると、1枚につき damage のダメージを与える */
  scales?: { from: number; damage: number }
  /** 攻撃カードが1回当たるたびに、返してくるダメージ */
  thorns?: number
  /** この邪魔カードの説明を添える */
  snare?: string
}

/** 1回の戦闘で出てくる敵の組。startMove をずらすと、同じ敵でも行動がばらける。 */
export interface EncounterDef {
  id: string
  name: string
  enemies: { id: string; startMove?: number }[]
}

/**
 * 通常戦闘は、shallow が第1幕の最初の数層、deep がその先、outer が第2幕、abyss が第3幕。
 * 強敵は、elite がどの幕にも、champion が第2幕から出る。
 * ボスは、gate が第1幕、boss が第2幕と第3幕（どちらがどちらに出るかは航海ごとに変わる）
 */
export type EncounterTier = 'shallow' | 'deep' | 'outer' | 'abyss' | 'elite' | 'champion' | 'gate' | 'boss'

/** 1つの世界に出る敵のすべて */
export interface Bestiary {
  enemies: EnemyDef[]
  /** 出現候補。1体だけで出る敵は id だけを書く */
  encounters: Record<EncounterTier, (string | EncounterDef)[]>
}

// ---------------------------------------------------------------- 状態異常とレリック

export interface StatusDef {
  id: StatusId
  name: string
  kind: 'buff' | 'debuff'
  /** ツールチップの文。現在の数値を埋め込む */
  describe: (stacks: number) => string
  /** 持ち主が攻撃で与えるダメージの補正 */
  modifyDealt?: (damage: number, stacks: number) => number
  /** 持ち主が攻撃で受けるダメージの補正 */
  modifyTaken?: (damage: number, stacks: number) => number
  /** 持ち主が得るブロックの補正 */
  modifyBlock?: (block: number, stacks: number) => number
  /** 持ち主のターン開始時に失うHP（ブロック無視） */
  turnStartHpLoss?: (stacks: number) => number
  /** 持ち主のターンのどこで1減るか。省略すると減らない */
  decaysAt?: 'turnStart' | 'turnEnd'
}

/** レリックが反応できる、戦闘中の出来事。すべてプレイヤーが起こしたもの。 */
export type BattleEvent =
  | { type: 'battleStart' }
  | { type: 'turnStart'; turn: number }
  /** ターンの初めの手札を引き終えた */
  | { type: 'handDrawn' }
  /** cardsThisTurn / attacksThisBattle は、このカードを含む枚数。firstVulnerable は、このターンで最初の、弱体を与えるカードか */
  | { type: 'cardPlayed'; card: CardDef; cardsThisTurn: number; attacksThisBattle: number; firstVulnerable: boolean }
  /** 自分のターンの終わり。手札を捨てたあと、敵が動く前。skillsThisTurn は、このターンに使ったスキル（技と守り）の枚数 */
  | { type: 'turnEnd'; skillsThisTurn: number }
  /** カードが1枚、使い切りになった。使ったときも、効果でそうなったときも起こる */
  | { type: 'cardExhausted' }
  | { type: 'starsGained'; amount: number }
  /** 設置していた砲台とドローンを、amount 基取り外した */
  | { type: 'devicesReleased'; amount: number }
  /** 敵1体の攻撃を、HPを減らさずにブロックで防ぎきった */
  | { type: 'attackGuarded' }
  | { type: 'blockGained'; amount: number }
  /** target は、かけられた敵の番号 */
  | { type: 'debuffApplied'; status: StatusId; amount: number; target: number }
  /** 自分がデバフの状態異常を受けた */
  | { type: 'debuffSuffered'; status: StatusId; amount: number }
  | { type: 'battleWon' }

/** 出来事ごとの反応。発動しないときは空配列を返す。 */
export type RelicHooks = {
  [K in BattleEvent['type']]?: (event: Extract<BattleEvent, { type: K }>) => Effect[]
}

/** 戦闘の間続く効果。数値は重ねるほど増える */
export interface PowerDef {
  id: string
  name: string
  color: string
  /** 32×32の枠に描く線（SVG の path） */
  icon: string
  /** 関わる状態異常。カードの見た目と用語の補足に使う */
  status?: StatusId
  /** 次のターンの初めに一度だけ効いて、消える */
  once?: boolean
  /** 自分のターンの終わりに消える */
  thisTurn?: boolean
  /** 星屑スターに関わる。用語の補足に使う */
  stars?: boolean
  /** 『潮の聖剣』を鍛える。用語の補足に使う */
  forges?: boolean
  /** 戦闘に勝つと、残った星屑スターの、数値の%（最大100）を次の戦闘へ引き継ぐ */
  bequeaths?: boolean
  /** 手札に加えるカード。中身の補足に使う */
  makes?: string
  /** 毎ターン、最初から数値の枚数までの攻撃カードが、2回続けて発動する */
  echoes?: boolean
  /** 設置した装置。数値が設置数で、ターンの終わりに働く */
  device?: '基' | '機'
  /** 設置に関わる。用語の補足に使う */
  usesDevices?: boolean
  /** 敵の攻撃が1回当たるたびに、数値の分のダメージを返す */
  thorns?: boolean
  /** このパワーを得ている間、今使うとパワーが働くカードか。手札で光らせる */
  boosts?: (card: CardDef) => boolean
  /** 重ならない状態。印に数値を出さない */
  single?: boolean
  /** 装置が働く回数を、数値の分だけ増やす */
  repeatsDevices?: boolean
  /** 手札にある他の攻撃カード1枚につき、cardId のカードのダメージが数値の分だけ増える。パワー boostedBy の数値も足す */
  chain?: { cardId: string; boostedBy: string }
  /** カードとツールチップの文 */
  describe: (amount: number) => string
  hooks: (amount: number) => RelicHooks
}

/** 出来事への反応では表せない、ゲームの決まりを変える効果。処理は game/relicRules.ts */
export interface RelicRules {
  /** every ターンに1回、手札のランダムな攻撃カード1枚のダメージが、そのターンだけ rate 倍になる */
  hotCard?: { every: number; rate: number }
  /** 次のターンに持ち越せるブロックの上限 */
  keepBlock?: number
  /** 戦闘で得る金貨の倍率 */
  goldRate?: number
  /** 店に並ぶカードとレリックの値段の倍率 */
  priceRate?: number
  /** 毎ターンの最大エナジーに足す数 */
  maxEnergy?: number
  /** 攻撃カードのダメージの倍率 */
  attackRate?: number
  /** 手札に来たカードのコストが、この範囲のどれかに変わる */
  randomCost?: { min: number; max: number }
  /** 休憩所で回復できない */
  noRepair?: true
  /** 1ターンに1回、使い切りになったカードを1枚選んで、手札に戻せる */
  retrieve?: true
  /** HPが最大HPの hpRate 以下になるか、1ターンに cards 枚のカードを使うと、「ヒーロー覚醒」になる */
  awaken?: { hpRate: number; cards: number }
}

export interface RelicDef {
  id: string
  name: string
  /** 強さの目安として表示するだけで、出やすさや値段には関わらない */
  rarity: Rarity
  description: string
  /** この役職や性格が最初から持っているレリック。宝箱や闇市には出ない */
  starterOf?: string
  /** 幕のボスを倒したときだけ選べる */
  boss?: true
  /** 初期レリックと効果が同じなので、この役職には出さない */
  notFor?: RoleId
  /** 32×32の枠に描く線（SVG の path）。省くと components/Art.tsx の絵か、共通の絵になる */
  art?: string
  hooks: RelicHooks
  /** 1ターンにこの枚数のカードを使うたびに働く。戦闘の画面に、あと何枚かを出す */
  everyCards?: number
  rules?: RelicRules
}

// ---------------------------------------------------------------- 戦闘の状態（戦闘が終わると捨てる）

export interface Combatant {
  hp: number
  maxHp: number
  block: number
  statuses: Partial<Record<StatusId, number>>
}

export interface EnemyState extends Combatant {
  enemyId: string
  moveIndex: number
  /** 攻撃の倍率。奥の層ほど大きい */
  power: number
  /** 特性の「硬い殻」が、このターンまだ割れていない */
  shell?: boolean
  /** 特性を奪われた。この戦闘の間は働かない */
  robbed?: boolean
  /** 次の行動の、効果の番号ごとに押されたスタンプ。行動すると消える */
  stamps?: Record<number, Stamp[]>
}

/** 相棒「亡霊の巨腕」。hp が0の間は霧散していて、身代わりにならない */
export interface GhostArmState {
  hp: number
  maxHp: number
}

/** 画面に浮かせる数字。処理のたびに入れ替わる。 */
export interface Popup {
  id: number
  unit: UnitRef
  text: string
  /** soul は超必殺技のカットイン（必ず先頭に入り、続きの演出はこれが終わるのを待つ）、awaken はヒーロー覚醒、trick は道化師の仕掛け、snip はカードの分解、snap は罠の発動、miss は攻撃を避けたとき、guard は攻撃をブロックで防いだとき、block はブロックを得たとき、cost は自分のHPを払ったとき、reap は破滅で即死したとき */
  tone: 'damage' | 'guard' | 'poison' | 'block' | 'heal' | 'buff' | 'debuff' | 'cost' | 'star' | 'forge' | 'whet' | 'summon' | 'reap' | 'trick' | 'snip' | 'slice' | 'snap' | 'miss' | 'awaken' | 'soul'
  amount: number
  /** カードや行動でこれを起こした者。レリックや、毒などの時間経過なら空 */
  by?: UnitRef
  /** 1つ前と同時に起きる。盾で防ぎきれなかった分と、全体攻撃の2体目から */
  joined?: boolean
  /** 全体攻撃 */
  wide?: boolean
  /** 弱体の相手に当てた */
  exposed?: boolean
}

/** レリックの発動記録。at は「何番目の popup と同時か」 */
export interface RelicActivation {
  id: number
  relicId: string
  at: number
}

export interface BattleState {
  encounterId: string
  turn: number
  active: 'player' | 'enemy'
  energy: number
  /** ためた星屑スター。ターンが終わっても残る */
  stars: number
  /** 山札の上から見ている枚数。どれを捨てるか選ぶまで、ほかの操作はできない。見ていなければ0 */
  scry: number
  /** この戦闘で『潮の聖剣』を鍛えて増えたダメージ */
  forge: number
  player: Combatant
  /** 相棒を連れていない役職では null */
  arm: GhostArmState | null
  enemies: EnemyState[]
  /** カードの狙い先（enemies の番号） */
  target: number
  drawPile: CardInstance[]
  hand: CardInstance[]
  discardPile: CardInstance[]
  exhaustPile: CardInstance[]
  /** この戦闘で、使い切りの中の偽物がハサミに巻き込まれた回数。知らせの震えと音に使う */
  strayCuts: number
  cardsThisTurn: number
  skillsThisTurn: number
  attacksThisTurn: number
  attacksThisBattle: number
  /** このターンだけ0コストになっているカードの uid */
  freeCards: number[]
  /** 手札に来たときに変わった、カードの uid ごとのコスト */
  costs: Record<number, number>
  /** 深淵から呼び出され、この戦闘の間は使い切りになっているカードの uid */
  fleeting: number[]
  /** 次のターンのエナジーから引く数 */
  energyDebt: number
  /** 次のターンの初めに引く枚数から引く数 */
  drawDebt: number
  /** 攻撃カードのダメージに、戦闘中ずっとかかる倍率 */
  attackRate: number
  /** このターンにHPを失ったか */
  hurtThisTurn: boolean
  /** 使っているカードのために選んだ手札の uid */
  picked: number | null
  /** 使っているスタンプやハサミ、マジックハンドの相手 */
  stampOn: StampTarget | null
  /** スタンプで使い切りの枚数を減らされ、この戦闘から消えたカード */
  vanished: CardInstance[]
  /** このターンに、弱体を与えるカードを使ったか */
  vulnerableThisTurn: boolean
  /** 得ているパワーの id と数値 */
  powers: Record<string, number>
  /** 仕掛けてある罠。先に仕掛けたものから、敵の攻撃1回につき1つずつ働く */
  traps: TrapState[]
  /** この戦闘で、回収・分解・罠の発動・強奪をした回数 */
  tricks: number
  /** 持っているレリックの数 */
  relicCount: number
  /** このターンに、使い切りのカードを回収したか */
  retrieved: boolean
  /** このターンだけダメージに倍率の付いている手札 */
  hotCard: { uid: number; rate: number } | null
  /** 次に hotCard を選べるようになるターン */
  hotCardTurn: number
  popups: Popup[]
  activations: RelicActivation[]
}

// ---------------------------------------------------------------- 航海図

export type NodeType = 'battle' | 'elite' | 'event' | 'chest' | 'rest' | 'shop' | 'boss'

export interface MapNode {
  id: number
  /** 0始まりの深さ。幕をまたいで続けて数え、各幕の最後の層がボス */
  layer: number
  lane: number
  type: NodeType
  /** 次に進めるマスの id */
  next: number[]
}

export interface VoyageMap {
  nodes: MapNode[]
  /** 第1幕から順の、ボスの encounterId */
  bosses: string[]
  /** 最後のボスのあとに、続けて戦うボスの encounterId。そういう世界だけにある */
  encore?: string
}

// ---------------------------------------------------------------- 未知の遭遇

/** 選択肢を選んだときに起きること。金額や回復量は、負の数なら失う */
export type EventEffect =
  | { kind: 'hp' | 'maxHp' | 'gold'; amount: number }
  /** rarities を書かなければ、どのレアリティも出る */
  | { kind: 'relic'; rarities?: Rarity[] }
  /** ランダムな呪いカードが1枚、デッキに混ざる */
  | { kind: 'curse' }
  | { kind: 'card'; rarity: Rarity }
  /** ランダムなカードを強化する */
  | { kind: 'upgrade'; count: number }
  /** プレイヤーがカードを選ぶ。count を書けばその枚数まで、書かなければ1枚。複数は祝福だけが使える */
  | { kind: 'pick'; change: 'upgrade' | 'remove'; count?: number }

export interface EventChoice {
  label: string
  /** この役職のときだけ現れる選択肢 */
  role?: RoleId
  effects: EventEffect[]
  /** 選んだあとの文 */
  result: string
  /** 賭け。percent の確率で、effects のかわりにこちらが起きる */
  risk?: { percent: number; effects: EventEffect[]; result: string }
}

export interface EventDef {
  id: string
  title: string
  text: string
  choices: EventChoice[]
}

/** 実際に得たもの・失ったもの */
export type EventGain =
  | { kind: 'hp' | 'maxHp' | 'gold'; amount: number }
  | { kind: 'relic'; id: string }
  | { kind: 'card' | 'curse' | 'upgrade' | 'remove'; card: CardInstance }

export interface EventState {
  eventId: string
  /** 選んだあとの結果。まだ選んでいなければ null */
  result: { text: string; failed: boolean; gains: EventGain[] } | null
}

/** 出航した直後に選ぶ「海の守護神の祝福」 */
export interface BlessingDef {
  id: string
  name: string
  /** 選んだあとの文 */
  text: string
  /** 32×32の枠に描く線（SVG の path） */
  icon: string
  effects: EventEffect[]
  /** 代償のある祝福。色を変えて知らせる */
  risky?: boolean
}

export interface BlessingState {
  /** 並んでいる祝福の id */
  options: string[]
  /** 受けた祝福。まだ選んでいなければ null */
  chosen: string | null
  gains: EventGain[]
}

/** 道中の宝箱。gains は、開けるまで空 */
export interface ChestState {
  opened: boolean
  gains: EventGain[]
}

// ---------------------------------------------------------------- 世界

/** 景色・言葉・敵・音をひとそろい持つ世界 */
export type BaseWorld = 'ocean' | 'dungeon' | 'fantasy' | 'wasteland'
/** 旅立てる世界。odyssey と purgatory は、幕ごとにほかの世界を巡る（data/odyssey.ts・data/purgatory.ts） */
export type WorldType = BaseWorld | 'odyssey' | 'purgatory'

/** 幕の景色と顔ぶれのもとになる世界。look と stage は、その世界の何番目の幕のものか（0始まり） */
export interface Realm {
  world: BaseWorld
  look: number
  stage: number
}

/** 世界を巡る旅の、1つの幕 */
export interface RouteAct extends Realm {
  /** この中の1体が最後に待つ。hp と attack は倍率 */
  bosses: { id: string; hp: number; attack: number }[]
}

/** 世界の特殊ルール。書かなければ通常どおり */
export interface WorldRules {
  /** 出航時の最大HPの増減 */
  maxHpChange?: number
  /** このターン数ごとに、エナジーが1多くなる */
  bonusEnergyEvery?: number
  /** 余ったエナジーを次のターンに持ち越す */
  carryEnergy?: boolean
  /** 戦闘中、プレイヤーから消えない状態異常 */
  lastingStatus?: StatusId
  /** 敵の最大HPと攻撃のダメージにかかる倍率。階層ごとの倍率に重ねる */
  foeRate?: number
  /** 休憩所で回復する、最大HPに対する割合。書かなければ REPAIR_RATIO */
  repairRatio?: number
  /** 店のすべての値段にかかる倍率 */
  priceRate?: number
  /** 初期デッキに加わるカード */
  startingCards?: string[]
  /** すべての戦闘の1ターン目に、手札に加わる邪魔カード */
  openingCard?: string
  /** 最後の幕のボスを倒すと、回復せずに、もう1体のボスと続けて戦う */
  doubleBoss?: boolean
  /** 第3幕に必ず出るボス。書かなければ、2体のどちらになるかは航海ごとに変わる */
  lastBoss?: string
  /** 同じカードを何度でも強化できる */
  endlessUpgrade?: boolean
}

export interface WorldDef {
  id: WorldType
  name: string
  /** 狭い所に出す短い名前 */
  short: string
  description: string
  merit: string | null
  demerit: string | null
  /** 制覇すると付く、特別なバッジやトロフィー */
  badge?: { mark: string; name: string }
  /** 隠された世界。requires をすべて制覇するまで選べない。lock は枠に出す条件 */
  secret?: { requires: WorldType[]; lock: string }
  /** ボス以外の敵の強さの段階。書かなければ ENEMY_TIERS */
  tiers?: { from: number; hp: number; attack: number }[]
  /** 幕ごとに別の世界を巡る旅程。書かなければ、この世界だけの3幕になる */
  route?: RouteAct[]
  rules: WorldRules
}

// ---------------------------------------------------------------- 全体の状態

/** 出航前に選ぶ3つ */
export interface Setup {
  worldType: WorldType
  role: RoleId
  personality: PersonalityId
}

/** 1回の航海の間ずっと引き継ぐもの。戦闘や店の画面はここを読み書きする。 */
export interface RunState extends Setup {
  hp: number
  maxHp: number
  gold: number
  deck: CardInstance[]
  relics: string[]
  map: VoyageMap
  /** 訪れたマスの id。最後が現在地 */
  path: number[]
  /** これまでに出会った敵の組。同じ相手が続かないようにする */
  metEncounters: string[]
  /** これまでに起きたイベント */
  metEvents: string[]
  /** 闇市でカードを破棄した回数。料金が上がっていく */
  removals: number
  /** 「ヒーロー魂」のゲージ（0〜100）。ゲージのない役職では0のまま */
  soul: number
  /** 次の戦闘へ引き継ぐ星屑スター。戦闘の初めに受け取ると0に戻る */
  stars: number
}

/** 戦利品。出航前の宝箱では relics だけを使う */
export interface RewardState {
  gold: number
  /** カード候補 */
  cards: string[]
  /** レリック候補。1つ選ぶと空になり、カード選びに進む */
  relics: string[]
  /** 幕のボスの報酬。レリックはボスレリックで、受け取らないこともできる。healed は、幕の変わり目に回復したHP */
  boss?: { act: number; healed: number }
}

export interface ShopItem {
  id: string
  price: number
  sold: boolean
}

export interface ShopState {
  cards: ShopItem[]
  relics: ShopItem[]
  /** この店で破棄を使ったか（1回まで） */
  removalUsed: boolean
}

/**
 * 画面の状態。title → home → 航海 → victory / defeat → home と巡る。
 * 航海は blessing（守護神の祝福）と treasure（出航前の宝箱）から始まり、map を中心に各マスの画面へ進む。
 */
export type Phase =
  | 'title'
  | 'home'
  | 'blessing'
  | 'treasure'
  | 'map'
  | 'battle'
  | 'reward'
  /** 最後のボスを倒した直後。続けて現れるボスが待っている */
  | 'encore'
  | 'rest'
  | 'shop'
  | 'event'
  | 'chest'
  | 'victory'
  | 'defeat'

export interface GameState {
  phase: Phase
  /** 乱数の内部状態。reducerを純粋に保つため state に持つ */
  rng: number
  nextId: number
  run: RunState
  battle: BattleState | null
  reward: RewardState | null
  shop: ShopState | null
  event: EventState | null
  chest: ChestState | null
  blessing: BlessingState | null
}

export type Action =
  // 拠点。帰れるのはタイトルと決着のあとだけで、出航できるのは家からだけ
  | { type: 'GO_HOME' }
  /** 家から、タイトルに戻る */
  | { type: 'GO_TITLE' }
  | ({ type: 'START_RUN'; seed: number } & Setup)
  // 海の守護神の祝福。uids は、カードを自分で選ぶ祝福のときだけ付ける
  | { type: 'CHOOSE_BLESSING'; id: string; uids?: number[] }
  | { type: 'LEAVE_BLESSING' }
  | { type: 'TRAVEL'; nodeId: number }
  // 戦闘
  | { type: 'SET_TARGET'; target: number }
  /** pick は、手札を選んで使うカードのときだけ付ける */
  | { type: 'PLAY_CARD'; uid: number; target?: number; pick?: number; stamp?: StampTarget }
  /** 使い切りになったカードを、手札に戻す */
  | { type: 'RETRIEVE_CARD'; uid: number }
  /** 「ヒーロー魂」を使い切って、超必殺技を放つ */
  | { type: 'UNLEASH_SOUL' }
  /** 山札の上から見ているカードのうち、uids を捨てる */
  | { type: 'SCRY'; uids: number[] }
  | { type: 'END_TURN' }
  | { type: 'ENEMY_ACT' }
  /** 続けて現れたボスに挑む */
  | { type: 'FACE_ENCORE' }
  // 報酬。cardId が null なら受け取らずに進む
  | { type: 'PICK_RELIC'; relicId: string | null }
  | { type: 'PICK_REWARD'; cardId: string | null }
  // 無人島
  | { type: 'REPAIR' }
  | { type: 'UPGRADE_CARD'; uid: number }
  | { type: 'PURGE_CURSE'; uid: number }
  // 闇市
  | { type: 'BUY_CARD'; index: number }
  | { type: 'BUY_RELIC'; index: number }
  | { type: 'REMOVE_CARD'; uid: number }
  | { type: 'LEAVE_SHOP' }
  // 未知の遭遇。uid は、カードを自分で選ぶ選択肢のときだけ付ける
  | { type: 'CHOOSE_EVENT'; index: number; uid?: number }
  | { type: 'LEAVE_EVENT' }
  // 秘宝の宝箱
  | { type: 'OPEN_CHEST' }
  | { type: 'LEAVE_CHEST' }
