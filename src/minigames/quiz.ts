import { CARDS } from '../data/cards'
import { ODYSSEY_ROUTE } from '../data/odyssey'
import { ROLE_LIST, ROLES } from '../data/roles'
import { ACT_LAYERS } from '../data/voyage'
import { WORLDS } from '../data/worlds'

/** 「絶対押すなボタン」のクイズ。数や名前はゲームのデータから読み、あとで変えても答えがずれないようにする */
export interface Quiz {
  text: string
  answer: string
  wrong: [string, string, string]
}

/** 続けて答える数 */
export const QUIZ_ROUNDS = 5

/** 数を答える問題。あとで正解の数が変わって wrong と重なったら、近い数で補う */
const number = (text: string, value: number, unit: string, wrong: [number, number, number]): Quiz => {
  const others = [...new Set([...wrong, value + 1, value + 2, value + 3])].filter((n) => n !== value).slice(0, 3)
  return { text, answer: `${value}${unit}`, wrong: others.map((n) => `${n}${unit}`) as Quiz['wrong'] }
}

export const QUIZZES: Quiz[] = [
  { text: 'このゲームの主人公の拠点はどこ？', answer: '海辺のわが家', wrong: ['山奥の山小屋', '灯台のてっぺん', '海底の秘密基地'] },
  { text: `ほかの全役職で『${WORLDS.wasteland.short}』を制覇すると仲間になる、元戦隊ヒーローの色は？`, answer: '緑', wrong: ['赤', '青', '黄色'] },
  { text: '『空間の道化師』で2回クリアすると、タイトルの月のうさぎはどうなる？', answer: '鼻に赤丸を落書きされる', wrong: ['餅つきを始める', '月から逃げ出す', '王冠をかぶる'] },
  { text: '『空間の道化師』で3回以上クリアすると、タイトルの月に描かれるのは？', answer: 'ゆるいピエロの落書き', wrong: ['灯台の落書き', 'クラーケンの似顔絵', '宝の地図'] },
  number(`機械技師のカード『${CARDS.construction.name}』で消費するゴールドは？`, CARDS.construction.goldCost!, 'G', [15, 50, 75]),
  { text: 'このゲームで沈んでしまい、取り戻しに行くものは？', answer: '灯台の火', wrong: ['海賊の金貨', '人魚の歌声', '月のうさぎ'] },
  { text: '海辺のわが家の窓に幽霊船が来るのは、どの役職で世界を制覇したとき？', answer: ROLES.summoner.name, wrong: [ROLES.pirate.name, ROLES.engineer.name, ROLES.trickster.name] },
  { text: `『${ROLES.summoner.name}』の前に立つ相棒の名前は？`, answer: '亡霊の巨腕', wrong: ['骸骨の船長', '怨念の大ダコ', '呪いの人形'] },
  { text: `『${ROLES.stargazer.name}』が鍛えて強くする剣の名前は？`, answer: CARDS['holy-sword'].name, wrong: ['星屑の魔剣', '深海の大剣', '灯火の短剣'] },
  { text: `『${ROLES.ranger.name}』が、はじめから持っているレリックは？`, answer: ROLES.ranger.relic.name, wrong: ['新品の変身ベルト', '期限切れの有給届', 'レッドのお下がりマフラー'] },
  number(`『${WORLDS.odyssey.short}』モードは、全部で何階層？`, ODYSSEY_ROUTE.length * ACT_LAYERS, '階層', [30, 40, 100]),
  { text: '条件を満たすと現れる『深淵の煉獄』。制覇すべき2つの世界は？', answer: '世紀末と超ロング', wrong: ['大海原とダンジョン', 'ダンジョンと世紀末', 'ファンタジーと超ロング'] },
  { text: `『${ROLES.assassin.name}』は戦闘開始時、どのカードを手札に加える？`, answer: CARDS['light-knife'].name, wrong: ['毒塗りナイフ', '剣の舞', '煙幕の回避'] },
  { text: '『ジョーカー』は、どんなときに一気に強くなる？', answer: '手札にもう1枚あるとき', wrong: ['HPが半分以下のとき', 'ゴールドがないとき', '1ターン目に使ったとき'] },
  number(`『${ROLES.pirate.name}』の最大HPはいくつ？`, ROLES.pirate.maxHp, '', [60, 65, 80]),
  number('隠し役職も入れて、選べる役職は全部でいくつ？', ROLE_LIST.length, '役職', [5, 6, 10]),
  { text: '次のうち、「押してもいい」ボタンはどれ？', answer: '押すな', wrong: ['押せ', '押せ！！', 'おせ！！！'] },
]
