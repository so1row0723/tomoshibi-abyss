import type { BaseWorld, NodeType, WorldType } from '../game/types'
import { actOf, LAYER_METERS, LAYERS } from './voyage'
import { realmOf, WORLDS } from './worlds'

/**
 * 世界ごとの言葉づかいと、地図の作り。画面の文はここから取り、色と模様は dungeon.css・
 * fantasy.css・wasteland.css の [data-world] で切り替える。ルールは worlds.ts、敵は enemies/ にある。
 */
export type SkyStage = 'meadow' | 'forest' | 'cloud' | 'temple'

/** 幕の名前と、始まるときに出す文。boss は、その幕の最後のマスの名前 */
export interface ActTheme {
  name: string
  text: string
  boss: string
}

export interface WorldTheme {
  /** 第1幕から順に並ぶ */
  acts: ActTheme[]
  /** 空の景色が広がる地図。layer は0始まりの層で、stage はその高さの景色。down でなければ、下から上へ登る */
  climb?: {
    stage: (layer: number) => SkyStage
    down?: boolean
  }
  /** ボスのマスを選んだとき、戦闘の前に挟む転移演出の文 */
  bossWarp?: string
  nodes: Record<NodeType, { name: string; description: string }>
  /** 今いる層の呼び名（0始まり） */
  area: (layer: number) => string
  /** 地図の横に書く深さ */
  depth: (layer: number) => string
  /** まだ最初のマスに入っていないとき */
  entrance: string
  map: { name: string; title: string; start: string; next: string }
  treasure: { closed: { title: string; text: string }; opened: { title: string; text: string } }
  /** 道中の「秘宝の宝箱」を見つけたときの文 */
  chest: string
  relicFound: string
  rest: { text: string; heal: string; upgrade: string; upgradeTitle: string; upgradeConfirm: string }
  shop: { quote: string; discardTitle: string }
  victory: { title: string; text: (foe: string) => string }
  defeat: { title: string; text: (area: string, foe: string) => string }
}

const ocean: WorldTheme = {
  acts: [
    { name: '浅瀬の海域', text: '陽の光が、まだ砂地まで届いている。', boss: '浅瀬の主' },
    { name: '荒れ狂う外洋', text: '波は高く、海の底は見えない。ここからは群れで襲ってくる。', boss: '外洋の主' },
    { name: '深淵の海溝', text: '灯火のほかに、光はない。帰る道は、主を倒した先にある。', boss: '深淵の主' },
  ],
  nodes: {
    battle: { name: '遭遇戦', description: '海の魔物や海賊と戦う。金貨とカードを得る。' },
    elite: { name: '危険海域', description: '強敵が待つ。勝てば海の秘宝（レリック）を必ず1つ得る。' },
    event: { name: '未知の遭遇', description: '何かが起きる。難破船や海底神殿で、代償と見返りを選ぶ。' },
    chest: { name: '秘宝の宝箱', description: '金貨とレリック1つに加えて、アンコモン以上のカードを1枚選べる。' },
    rest: { name: '無人島', description: '船体の修理か、武装の研磨ができる。' },
    shop: { name: '海賊の闇市', description: '金貨で品物を買う。不要なカードも捨てられる。' },
    boss: { name: '海域の主', description: '各幕の最後で待つ大ボス。第1幕と第2幕では、倒すとボスレリックを選べる。' },
  },
  area: (layer) => `第${layer + 1}海域`,
  depth: (layer) => `${(layer + 1) * LAYER_METERS}m`,
  entrance: '出航前',
  map: {
    name: '海図',
    title: '深淵への海図',
    start: '最初の海域を選んで出航してください。下へ行くほど深くなります。',
    next: '光っている海域から、次の行き先を選んでください。',
  },
  treasure: {
    closed: { title: '流れ着いた宝箱', text: '桟橋に、古びた宝箱が打ち上げられている。' },
    opened: { title: '海の秘宝を1つ選ぶ', text: '選んだレリックを持って出航します。もう1つは海に還ります。' },
  },
  chest: '海溝のくぼみに、フジツボだらけの宝箱が沈んでいる。',
  relicFound: '海の秘宝を見つけた。',
  rest: {
    text: '波は穏やかだ。出航までに、1つだけ済ませられる。',
    heal: '船体の修理',
    upgrade: '武装の研磨',
    upgradeTitle: 'どのカードを研磨しますか',
    upgradeConfirm: '研磨する',
  },
  shop: { quote: '「金貨さえ払えば、出どころは聞かねえでくれ」', discardTitle: 'どのカードを海に捨てますか' },
  victory: { title: '火は灯った', text: (foe) => `${foe}を討ち、海の底から帰還した。` },
  defeat: { title: '灯が消えた', text: (area, foe) => `${area}、${foe}に敗れた。` },
}

const dungeon: WorldTheme = {
  acts: [
    { name: '苔むす地下牢', text: '湿った石段が、下へ下へと続いている。', boss: '地下牢の門' },
    { name: '亡者の回廊', text: '松明の影が、ひとりでに動く。ここからは群れで襲ってくる。', boss: '回廊の支配者' },
    { name: '灼熱の最深部', text: '床の割れ目が赤く光る。玉座は、もう近い。', boss: '魔王の玉座' },
  ],
  nodes: {
    battle: { name: '魔物との遭遇', description: '迷宮に棲む魔物と戦う。金貨とカードを得る。' },
    elite: { name: '迷宮の番人（強敵）', description: '強敵が道をふさぐ。勝てば迷宮の秘宝（レリック）を必ず1つ得る。' },
    event: { name: '未知の遭遇', description: '何かが起きる。呪われた宝箱や古代の泉で、代償と見返りを選ぶ。' },
    chest: { name: '秘宝の宝箱', description: '金貨とレリック1つに加えて、アンコモン以上のカードを1枚選べる。' },
    rest: { name: '冒険者の焚き火', description: '傷の癒やしか、武器の鍛錬ができる。' },
    shop: { name: '闇の行商人', description: '金貨で品物を買う。不要なカードも引き取ってくれる。' },
    boss: { name: '支配者の間', description: '各幕の最後で待つ大ボス。第1幕と第2幕では、倒すとボスレリックを選べる。' },
  },
  area: (layer) => `地下${layer + 1}階`,
  depth: (layer) => `B${layer + 1}F`,
  entrance: '迷宮の入口',
  map: {
    name: '迷宮図',
    title: '地下迷宮の探索図',
    start: '最初の部屋を選んで、迷宮に踏み込んでください。下へ行くほど深くなります。',
    next: '松明に照らされた部屋から、次の行き先を選んでください。',
  },
  treasure: {
    closed: { title: '迷宮の入口の宝箱', text: '崩れた石段の脇に、鎖の切れた宝箱が残されている。' },
    opened: { title: '迷宮の秘宝を1つ選ぶ', text: '選んだレリックを持って迷宮に入ります。もう1つは闇に消えます。' },
  },
  chest: '隠し部屋の台座に、埃をかぶった宝箱が据えられている。ミミックではなさそうだ。',
  relicFound: '迷宮の秘宝を見つけた。',
  rest: {
    text: '誰かが残した火が、まだ燃えている。火が尽きるまでに、1つだけ済ませられる。',
    heal: '傷の癒やし',
    upgrade: '武器の鍛錬',
    upgradeTitle: 'どのカードを鍛えますか',
    upgradeConfirm: '鍛える',
  },
  shop: { quote: '「こんな底まで来る客は、あんたが久しぶりだよ……」', discardTitle: 'どのカードを引き取ってもらいますか' },
  victory: { title: '迷宮に火が灯った', text: (foe) => `${foe}を討ち、迷宮の最深部から生還した。` },
  defeat: { title: '松明が消えた', text: (area, foe) => `${area}、${foe}に敗れた。` },
}

const fantasy: WorldTheme = {
  acts: [
    { name: 'はじまりの草原', text: '風が、空へ続く道を教えてくれる。', boss: '草原の覇者' },
    { name: '精霊の深き森', text: '木々の向こうで、光がささやいている。ここからは群れで襲ってくる。', boss: '森の果ての試練' },
    { name: '黄金の雲上', text: '雲を踏みしめて進む。神殿の鐘が聞こえる。', boss: '天空の神殿' },
  ],
  climb: {
    stage: (layer) => (layer === LAYERS - 1 ? 'temple' : (['meadow', 'forest', 'cloud'] as const)[actOf(layer)]),
  },
  bossWarp: '天空の神殿へと転移した…！',
  nodes: {
    battle: { name: '魔獣との遭遇', description: '野や空の魔獣と戦う。金貨とカードを得る。' },
    elite: { name: '古の守護者（強敵）', description: '強敵が行く手を試す。勝てば女神の秘宝（レリック）を必ず1つ得る。' },
    event: { name: '未知の遭遇', description: '何かが起きる。妖精の泉や古代樹の試練で、代償と見返りを選ぶ。' },
    chest: { name: '秘宝の宝箱', description: '金貨とレリック1つに加えて、アンコモン以上のカードを1枚選べる。' },
    rest: { name: '女神の泉', description: 'HPの回復か、カードへの魔力付与ができる。' },
    shop: { name: '旅の魔法雑貨店', description: '金貨で品物を買う。不要なカードも引き取ってくれる。' },
    boss: { name: '試練の主', description: '各幕の最後で待つ大ボス。第1幕と第2幕では、倒すとボスレリックを選べる。' },
  },
  area: (layer) => `第${layer + 1}階層`,
  depth: (layer) => `${layer + 1}階層`,
  entrance: '草原の入口',
  map: {
    name: '天空への地図',
    title: '天空への旅路',
    start: '草原から最初の行き先を選んで、登り始めてください。上へ行くほど空に近づきます。',
    next: '光っている場所から、次の行き先を選んでください。',
  },
  treasure: {
    closed: { title: '草原に眠る宝箱', text: 'そよ風の吹く丘に、花に埋もれた宝箱がある。' },
    opened: { title: '女神の秘宝を1つ選ぶ', text: '選んだレリックを持って登り始めます。もう1つは光に還ります。' },
  },
  chest: '木漏れ日の差す祠に、花飾りの付いた宝箱が供えられている。',
  relicFound: '女神の秘宝を見つけた。',
  rest: {
    text: '泉の水面に、女神の声が響く。「願いを1つだけ、叶えましょう」',
    heal: 'HP回復',
    upgrade: '魔力付与',
    upgradeTitle: 'どのカードに魔力を付与しますか',
    upgradeConfirm: '付与する',
  },
  shop: { quote: '「いらっしゃい！ ほうきの修理から秘宝まで、何でもあるよ」', discardTitle: 'どのカードを引き取ってもらいますか' },
  victory: { title: '空に火が灯った', text: (foe) => `${foe}に打ち勝ち、天空の神殿から帰還した。` },
  defeat: { title: '光が遠のいた', text: (area, foe) => `${area}、${foe}に敗れた。` },
}

const wasteland: WorldTheme = {
  acts: [
    { name: '見捨てられた街道', text: '赤茶けた空の下、道だけがどこまでも続いている。', boss: '鉄屑の山' },
    { name: '赤錆の工業地帯', text: '止まったはずの炉が、まだ低く唸っている。ここからは群れで襲ってくる。', boss: '壊れた炉心' },
    { name: '覇王の要塞', text: '荒野のすべてを従える者が、鉄の玉座で待っている。', boss: '覇王の玉座' },
  ],
  nodes: {
    battle: { name: '荒野の襲撃', description: '略奪者や変異体と戦う。金貨とカードを得る。' },
    elite: { name: '重武装地帯', description: '強敵が道をふさぐ。勝てば荒野の遺物（レリック）を必ず1つ得る。' },
    event: { name: '未知の遭遇', description: '何かが起きる。地下シェルターや廃都で、代償と見返りを選ぶ。' },
    chest: { name: '秘宝の宝箱', description: '金貨とレリック1つに加えて、アンコモン以上のカードを1枚選べる。' },
    rest: { name: '廃墟のキャンプ', description: '傷の手当てか、武器の整備ができる。手当てで戻る体力は、ほかの世界の半分。' },
    shop: { name: '廃品の闇市', description: '金貨で品物を買う。不要なカードも引き取ってくれる。' },
    boss: { name: '荒野の支配者', description: '各幕の最後で待つ大ボス。第1幕と第2幕では、倒すとボスレリックを選べる。' },
  },
  area: (layer) => `第${layer + 1}区画`,
  depth: (layer) => `${(layer + 1) * 10}km`,
  entrance: '荒野の入口',
  map: {
    name: '荒野の地図',
    title: '覇王の要塞への道',
    start: '最初の区画を選んで、荒野に踏み出してください。下へ行くほど要塞に近づきます。',
    next: '光っている区画から、次の行き先を選んでください。',
  },
  treasure: {
    closed: { title: '砂に埋もれた宝箱', text: '崩れた道標の根元から、錆びた宝箱がのぞいている。' },
    opened: { title: '荒野の遺物を1つ選ぶ', text: '選んだレリックを持って荒野へ出ます。もう1つは砂に埋もれます。' },
  },
  chest: '廃車の荷台に、鎖で縛られた宝箱が残されている。見張りの姿はない。',
  relicFound: '荒野の遺物を見つけた。',
  rest: {
    text: '崩れた壁の陰で、小さな火が燃えている。長居はできない。1つだけ済ませられる。',
    heal: '傷の手当て',
    upgrade: '武器の整備',
    upgradeTitle: 'どのカードを整備しますか',
    upgradeConfirm: '整備する',
  },
  shop: { quote: '「水か、弾か、秘宝か。金貨さえありゃ、何でも出してやるよ」', discardTitle: 'どのカードを引き取ってもらいますか' },
  victory: { title: '荒野に火が灯った', text: (foe) => `${foe}を打ち倒し、赤い空の下から帰還した。` },
  defeat: { title: '砂に消えた', text: (area, foe) => `${area}、${foe}に敗れた。` },
}

export const THEMES: Record<BaseWorld, WorldTheme> = { ocean, dungeon, fantasy, wasteland }

/** 世界を巡る旅の言葉。書いていないもの（マスの名前・休憩所・店など）は、その幕の世界から借りる */
type RouteWords = Pick<WorldTheme, 'acts' | 'bossWarp' | 'area' | 'depth' | 'entrance' | 'map' | 'treasure' | 'victory' | 'defeat'>

const odyssey: RouteWords = {
  acts: [
    { name: '天空の神殿', text: 'ここが世界の頂点。長い旅は、雲の下へ向かって始まる。', boss: '神殿の祭壇' },
    { name: '魔法の森と草原', text: '雲を抜けると、精霊たちの森が広がっていた。ここからは群れで襲ってくる。', boss: '草原の覇者' },
    { name: '大海原と深海', text: '草原の川は海へ注ぎ、道は水底へと続いている。', boss: '深海の主' },
    { name: '地下ダンジョン上層', text: '海の底の割れ目から、石の迷宮へ。ここから、敵は一段と手ごわくなる。', boss: '迷宮の支配者' },
    { name: '地下最深部・奈落', text: '光も音も、すべてが底へ落ちていく。その先で、世界の創り手が待っている。', boss: '創世の玉座' },
  ],
  bossWarp: '創世の玉座へと引き込まれた…！',
  area: (layer) => `第${layer + 1}階層`,
  depth: (layer) => `${layer + 1}階層`,
  entrance: '世界の頂点',
  map: {
    name: '縦断図',
    title: '天空から奈落への縦断図',
    start: '世界の頂点から最初の行き先を選んで、降り始めてください。下へ行くほど、地の底に近づきます。',
    next: '光っている場所から、次の行き先を選んでください。',
  },
  treasure: {
    closed: { title: '雲海に浮かぶ宝箱', text: '世界の頂点の祭壇に、旅人を待つ宝箱が置かれている。' },
    opened: { title: '旅の秘宝を1つ選ぶ', text: '選んだレリックを持って、50階層の旅に出ます。もう1つは雲に還ります。' },
  },
  victory: { title: '全世界に火が灯った', text: (foe) => `${foe}を討ち、天空から奈落までのすべてを踏破した。` },
  defeat: { title: '長い旅が終わった', text: (area, foe) => `${area}、${foe}に敗れた。` },
}

const purgatory: RouteWords = {
  acts: [
    { name: '灼けつく外周', text: 'ゲートの向こうで、空が赤黒く燃えている。もう、後戻りはできない。', boss: '外周の門番' },
    { name: '嘆きの回廊', text: '壁の奥から、敗れた者たちの声がする。ここからは群れで襲ってくる。', boss: '回廊の処刑人' },
    { name: '煉獄の底', text: '炎が、名前を呼んでいる。玉座で待つ影は、ひとつではない。', boss: '煉獄の玉座' },
  ],
  bossWarp: '煉獄の玉座へと引きずり込まれた…！',
  area: (layer) => `第${layer + 1}圏`,
  depth: (layer) => `${layer + 1}圏`,
  entrance: '禁断のゲート',
  map: {
    name: '煉獄図',
    title: '深淵の煉獄',
    start: '最初の行き先を選んで、煉獄に踏み込んでください。下へ行くほど、炎は深くなります。',
    next: '燃え残った道から、次の行き先を選んでください。',
  },
  treasure: {
    closed: { title: '灰に埋もれた宝箱', text: 'ゲートの足元に、挑んだ誰かの宝箱が残されている。' },
    opened: { title: '遺された秘宝を1つ選ぶ', text: '選んだレリックを持って煉獄に入ります。もう1つは灰になります。' },
  },
  victory: { title: '煉獄を制した', text: (foe) => `${foe}までも討ち倒し、だれも帰らなかった炎の底から生還した。` },
  defeat: { title: '灰になった', text: (area, foe) => `煉獄の${area}、${foe}に敗れた。` },
}

const ROUTE_WORDS: Partial<Record<WorldType, RouteWords>> = { odyssey, purgatory }

/** その世界の、その幕での言葉づかいと地図の作り */
export function themeOf(worldType: WorldType, act: number): WorldTheme {
  const { route, rules } = WORLDS[worldType]
  const words = ROUTE_WORDS[worldType]
  const { world } = realmOf(worldType, act)
  const base = THEMES[world]
  if (!route || !words) return base
  const bossNote = `各幕の最後で待つ大ボス。第${route.length - 1}幕までは、倒すとボスレリックを選べる。${rules.doubleBoss ? '最後の幕では、2体と続けて戦う。' : ''}`
  return {
    ...base,
    ...words,
    nodes: {
      ...base.nodes,
      boss: { name: words.acts[act].boss, description: bossNote },
      ...(rules.repairRatio && { rest: { ...base.nodes.rest, description: `体を休めるか、武器を鍛えられる。回復は、最大HPの${rules.repairRatio * 100}%だけ。` } }),
    },
    climb: base.climb && {
      down: true,
      // 天空は、雲海から神殿へ。地上は、森から草原へ
      stage: (layer) => (['cloud', 'temple', 'forest', 'meadow'] as const)[Math.min(3, Math.floor(layer / 5))],
    },
  }
}

export const NODE_ORDER: NodeType[] = ['battle', 'elite', 'event', 'chest', 'rest', 'shop', 'boss']
