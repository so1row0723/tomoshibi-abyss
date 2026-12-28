import type { StatusId } from '../game/types'
import { AWAKEN_STRENGTH } from './powers'
import { STATUS_LOOKS } from './statusLooks'
import { STATUSES } from './statuses'

export type KeywordId = StatusId | 'damage' | 'block' | 'draw' | 'energy' | 'heal' | 'loseHp' | 'grow' | 'exhaust' | 'made' | 'gold' | 'device' | 'star' | 'forge' | 'arm' | 'unplayable' | 'compel' | 'noDraw' | 'trap' | 'steal' | 'trick' | 'stamp' | 'halve' | 'awaken'

/** 召喚士の相棒の名前 */
export const ARM_NAME = '亡霊の巨腕'

interface Keyword {
  id: KeywordId
  name: string
  /** 説明文から探す形。前後の数値も一緒に色を付ける。( ) は (?: ) と書く */
  pattern: string
  /** 暗い板の上で読む色 */
  color: string
  /** 初めての人向けの短い補足。書いたものだけが、カードの横に出る */
  help?: string
}

const status = (id: StatusId, help: string): Keyword => ({
  id,
  name: STATUSES[id].name,
  pattern: `${STATUSES[id].name}\\d*`,
  color: STATUS_LOOKS[id].text,
  help,
})

/** 説明文で目立たせる言葉。「死の呪い」を「呪い」と読み違えないよう、長い名前を先に置く */
export const KEYWORDS: Keyword[] = [
  { id: 'made', name: 'カード生成', pattern: '『[^』]+』|ランダムな攻撃カード', color: '#8fe8ff' },
  status('doom', '得るブロックが数値の分だけ減る。数値は毎ターン1減る。'),
  status('curse', '得るブロックが0.75倍になる。数値は残りターン数。'),
  status('vulnerable', '攻撃で受けるダメージが1.5倍になる。数値は残りターン数。'),
  status('weak', '攻撃で与えるダメージが0.75倍になる。数値は残りターン数。'),
  status('poison', 'ターンの初めに、数値の分のダメージを受ける。ブロックでは防げず、数値は毎ターン1減る。'),
  status('strength', '攻撃1回ごとのダメージが、数値の分だけ増える。戦闘が終わるまで続く。'),
  status('ruin', '敵のターンの終わりに、破滅の数値が敵の残りHP以上なら、その敵は即死する。数値は減らず、たまり続ける。'),
  {
    id: 'arm',
    name: ARM_NAME,
    pattern: '(?:亡霊の)?巨腕',
    color: '#8fe0ff',
    help: '前に立つ相棒。敵の攻撃を、残りHPの分だけ先に引き受ける。HPが0になると霧散し、回復すると復活する。',
  },
  {
    id: 'star',
    name: '星屑スター',
    pattern: 'スター(?:(?:を|\\+)?\\d+)?',
    color: '#ffe27a',
    help: 'エナジーとは別の力。ターンが終わっても消えず、99までためられる。カードの上の星の数だけ使う。',
  },
  {
    id: 'forge',
    name: '鍛造',
    pattern: '鍛造(?:\\+\\d+)?',
    color: '#8fd8ff',
    help: 'この戦闘の間、『潮の聖剣』のダメージが数値の分だけ増える。手札・山札・捨て札のすべてに効き、重ねるほど強くなる。',
  },
  {
    id: 'awaken',
    name: '🔥 ヒーロー覚醒',
    pattern: 'ヒーロー覚醒',
    color: '#7dff9a',
    help: `その戦闘の間ずっと、筋力+${AWAKEN_STRENGTH}と、毎ターン終了時に5ブロック。重ねては得られない。HPが50%以下になるか、1ターンにカードを6枚使うと、レリックの力で自然に覚醒する。`,
  },
  { id: 'damage', name: 'ダメージ', pattern: '\\d*ダメージ', color: '#ffa468' },
  { id: 'block', name: 'ブロック', pattern: '\\d*ブロック', color: '#7db8ff' },
  {
    // 「ドローン」を「ドロー」と読み違えないよう、先に置く
    id: 'device',
    name: '設置',
    pattern: '(?:自動)?砲台(?:を?\\d+基)?|(?:防衛)?ドローン(?:を?\\d+機)?|設置\\d+基',
    color: '#8fd0ff',
    help: '砲台とドローンは、戦闘が終わるまで残り、自分のターンが終わるたびに自動で働く。砲台は1基につき敵全体に4ダメージ、ドローンは1機につき4ブロック。',
  },
  {
    id: 'compel',
    name: '強制',
    pattern: '強制',
    color: '#ff9ad4',
    help: 'これを先に使うまで、ほかのカードを使えない。残してターンを終えると、自動で使い切りになり、次のターンのエナジーが1減る。',
  },
  {
    // 「ドロー」より先に置く
    id: 'noDraw',
    name: 'ドロー無効',
    pattern: 'ドロー無効',
    color: '#ff9ad4',
    help: '手札にある間、カードやレリックの効果で引けない。払って使えば解ける。ターンの初めの手札は、いつもどおり引ける。',
  },
  { id: 'draw', name: 'ドロー', pattern: '(?:\\d+|同じ)枚(?:多く|数)?引く|ドロー', color: '#d8f07c' },
  { id: 'energy', name: 'エナジー', pattern: 'エナジー(?:を?\\+?\\d+)?|0コスト', color: '#fff0a0' },
  { id: 'heal', name: '回復', pattern: '(?:HP[をが])?\\d+回復', color: '#8ff0c8' },
  { id: 'loseHp', name: 'HP消費', pattern: 'HPを\\d+失う', color: '#ff8f8f' },
  { id: 'gold', name: '金貨', pattern: '金貨|\\d+G', color: '#ffd04a' },
  {
    id: 'grow',
    name: '永続',
    pattern: '永続\\+\\d+',
    color: '#ffc27a',
    help: 'このカードで敵を倒すたび、このカードのダメージが数値の分だけ増える。航海が終わるまでずっと続く。',
  },
  {
    id: 'unplayable',
    name: '使用不可',
    pattern: '使用不可',
    color: '#c98bff',
    help: '使うことができず、引くと手札の1枚分をふさぐ。店のカードの破棄や、休憩所のお祓いで取り除ける。',
  },
  {
    id: 'trap',
    name: '罠',
    pattern: '罠',
    color: '#ffd76a',
    help: '仕掛けると足元に残り、敵が攻撃してきたとき、当たる前に自動で働いて消える。3つまで置け、先に仕掛けたものから、攻撃1回につき1つずつ働く。',
  },
  {
    id: 'steal',
    name: '強奪',
    pattern: '(?:奪い|奪う)',
    color: '#ff8fd8',
    help: '敵の足元から、筋力、トゲ、ブロック、デバフの順に1つを奪う。バフとブロックは自分に、デバフは敵全体に付ける、0コストの使い切りになる。強化すると、敵と自分のどのアイコンを奪うかを選べる。自分のデバフも、奪えば敵に押し付けられる。奪ったカードの数字は、スタンプで書き換えられる。',
  },
  {
    id: 'halve',
    name: '切断',
    pattern: '真っ二つ',
    color: '#cfe6ff',
    help: '画面の数字を1つ選んで半分にする（端数は切り捨て）。敵と自分のHP、ブロック、状態異常、敵の行動予告、手札のカードの数字とコスト、使い切りの枚数、残りのエナジーから選べる。自分のHPは1より減らない。',
  },
  {
    id: 'stamp',
    name: '改ざん',
    pattern: '改ざん',
    color: '#ff8fa3',
    help: '手札のカードの数字とコスト、敵の行動予告、状態異常、使い切りの枚数から1つを選んで書き換える。カードへの書き換えは、この戦闘の間続く。強化したスタンプなら、残りのマナ（エナジー）と、自分や敵の今のHPも選べる。HPは最大HPを超えず、自分のHPは1より減らない。',
  },
  {
    id: 'trick',
    name: '仕掛け',
    pattern: '仕掛け\\d*',
    color: '#ffcf3f',
    help: 'この戦闘で、使い切りの回収・分解・罠の発動・強奪をした回数の合計。',
  },
  {
    id: 'exhaust',
    name: '使い切り',
    pattern: '使い切り',
    color: '#d3d8e6',
    help: '1回使うと、この戦闘ではもう引けない。次の戦闘ではまた使える。',
  },
]

export const KEYWORD: Record<KeywordId, Keyword> = Object.fromEntries(KEYWORDS.map((k) => [k.id, k])) as Record<KeywordId, Keyword>
