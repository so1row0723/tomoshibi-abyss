import type { EventDef } from '../../game/types'
import { card, curse, gold, hp, maxHp, pickRemove, relic, upgrade } from './parts'

/** 魔法のファンタジー世界の「未知の遭遇」 */
export const FANTASY_EVENTS: EventDef[] = [
  {
    id: 'fairy-spring',
    title: '妖精の泉',
    text: '小さな笑い声とともに、水面から妖精たちが飛び出した。「遊んでくれたら、いいことしてあげる！」',
    choices: [
      { label: '羽を浸した水を浴びる', effects: [hp(20)], result: 'きらめく雫が触れたところから、傷がふさがっていった。' },
      { label: 'いたずらに付き合う', effects: [hp(-8), upgrade(2)], result: 'さんざん追い回されたが、気づけばカードが魔力を帯びていた。' },
      { label: 'ぜんまい仕掛けの蝶を贈る', role: 'engineer', effects: [relic()], result: '蝶が羽ばたくと、妖精たちは大はしゃぎ。お返しに、泉の底の宝をくれた。' },
      { label: 'ランタンの火を分ける', role: 'summoner', effects: [maxHp(7)], result: '妖精たちは火を囲んで踊り、命の加護を授けてくれた。' },
    ],
  },
  {
    id: 'ancient-tree',
    title: '古代樹の試練',
    text: '千年を生きた大樹が、枝をきしませて語りかける。「力を望むなら、我が根に耐えてみせよ」',
    choices: [
      { label: '根に縛られて耐え抜く', effects: [hp(-15), relic('rare')], result: '夜が明けるころ、根はほどけ、うろの奥の秘宝が差し出された。' },
      { label: '生きた枝を折り、技を編む', effects: [card('rare'), curse], result: '枝に満ちた魔力が、秘技のかたちを教えてくれた。大樹の嘆きも、一緒に。' },
      { label: '一礼して試練を辞退する', effects: [], result: '「それもまた知恵」。大樹は静かに枝を開け、道を示した。' },
    ],
  },
  {
    id: 'sky-sage',
    title: '天空の賢者',
    text: '雲の切れ間に、逆さまに浮かぶ庵がある。白い髭の賢者が、茶をすすりながら手招きした。',
    choices: [
      { label: '授業料を払って教えを請う', effects: [gold(-45), upgrade(2)], result: '目からうろこの落ちる思いで、技の奥義を学んだ。' },
      { label: '過去をひとつ手放す', effects: [hp(-5), pickRemove], result: '「捨てることも修行じゃ」。心が、雲のように軽くなった。' },
      {
        label: '賢者とサイコロで勝負する',
        effects: [gold(110)],
        result: '賢者は悔しそうに、へそくりの袋を差し出した。',
        risk: { percent: 50, effects: [hp(-10)], result: '「まだまだ青いのう」。庵から、雲の下まで転げ落ちた。' },
      },
    ],
  },
  {
    id: 'fallen-star',
    title: '流れ星の落ちた丘',
    text: '焦げた草の真ん中で、拳ほどの星が燃えている。まだ、願いを聞いてくれるかもしれない。',
    choices: [
      { label: '燃える星をつかむ', effects: [hp(-10), gold(90)], result: '手のひらは焼けたが、星のかけらは良い値で売れた。' },
      {
        label: '星に願いをかける',
        effects: [relic()],
        result: '星は最後に強く輝き、願いを形にして燃え尽きた。',
        risk: { percent: 55, effects: [], result: '星は何も言わず、静かに燃え尽きた。' },
      },
      { label: '星の名を呼び、空へ帰してやる', role: 'stargazer', effects: [maxHp(5), relic()], result: '名を呼ばれた星は、うれしそうに瞬いて昇っていった。手のひらには、礼の品が残されていた。' },
      { label: '消えゆく星の魂をランタンに宿す', role: 'summoner', effects: [upgrade(2)], result: '灯が青白く燃え上がり、手持ちのカードにも光が乗り移った。' },
      { label: '星をまるごと積み込む', role: 'pirate', effects: [hp(-6), relic()], result: '空のお宝だろうと、見つけた者のものだ。芯から秘宝が転がり出た。' },
    ],
  },
  {
    id: 'witch-garden',
    title: '魔女の薬草園',
    text: '宙に浮く鍋の周りで、薬草がひとりでに刻まれている。「味見していくかい？」と、とんがり帽子が笑う。',
    choices: [
      { label: '煮え立つ秘薬を飲み干す', effects: [maxHp(14), curse], result: '体の器が、ひと回りもふた回りも大きくなった。「副作用？ そのうちわかるさ」' },
      { label: '薬草を分けてもらう', effects: [hp(16)], result: '苦い葉をかみしめると、疲れがほどけていった。' },
      { label: '昔、怪人から助けた相手だと名乗る', role: 'ranger', effects: [relic()], result: '「ああ、あの時の！ ……ええと、ブルー？」。訂正する気も失せたが、礼の品はありがたく受け取った。' },
      { label: 'とんがり帽子から、花束を出してみせる', role: 'trickster', effects: [relic()], result: '「あんた、あたしの帽子に何を仕込んだんだい！」魔女は笑い転げ、礼に秘宝を投げてよこした。' },
      { label: '調合の腕を競う', role: 'assassin', effects: [card('rare'), upgrade(1)], result: '「やるじゃないか！」魔女は大笑いして、秘伝の書を見せてくれた。' },
    ],
  },
]
