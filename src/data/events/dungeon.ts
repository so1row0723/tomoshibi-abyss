import type { EventDef } from '../../game/types'
import { card, curse, gold, hp, maxHp, pickRemove, pickUpgrade, relic, upgrade } from './parts'

/** 深淵のダンジョンの「未知の遭遇」 */
export const DUNGEON_EVENTS: EventDef[] = [
  {
    id: 'cursed-chest',
    title: '呪われた宝箱',
    text: '黒い鎖に縛られた宝箱が、部屋の真ん中に置かれている。近づくほど、息が苦しくなる。',
    choices: [
      { label: '鎖を引きちぎって開ける', effects: [relic('rare'), curse], result: '呪いが体に食い込む。それでも、箱の中身を手放す気にはならなかった。' },
      {
        label: '鍵穴を慎重に探る',
        effects: [gold(80)],
        result: 'かちり、と音がした。呪いに触れないよう、金貨だけを抜き取った。',
        risk: { percent: 40, effects: [hp(-12)], result: '指先が滑った。鎖がのたうち、したたかに打ち据えられる。' },
      },
      { label: '触れずに立ち去る', effects: [], result: '背後で、鎖が残念そうに鳴った。' },
    ],
  },
  {
    id: 'ancient-spring',
    title: '古代の泉',
    text: '崩れた回廊の奥に、澄んだ泉が湧いている。底には、願いを込めた金貨が積もっている。',
    choices: [
      { label: '泉の水を飲む', effects: [hp(22)], result: '冷たい水が、傷口の熱を洗い流していった。' },
      { label: '底の金貨をさらう', effects: [gold(130), curse], result: '願いを踏みにじられた者たちの声が、金貨と一緒についてきた。' },
      { label: '水面に映った、くたびれた顔をにらむ', role: 'ranger', effects: [upgrade(2)], result: '「……ひどい顔だな、グリーン」。一度だけ顔を洗うと、忘れていた型を、体が思い出した。' },
      { label: '水面に映った金貨だけを、すくい取る', role: 'trickster', effects: [gold(70)], result: '本物には触れていない。だから、だれも怒らない。映っていたはずの金貨は、もう袋の中だ。' },
      { label: '湧き水で水車を回し、工具を研ぐ', role: 'engineer', effects: [hp(8), upgrade(1)], result: '即席の水車が、心地よい音で回り出す。研ぎ終えるころには、疲れも抜けていた。' },
      { label: '泉に灯をともす', role: 'summoner', effects: [hp(12), pickUpgrade], result: '灯を映した水面が、武器の進むべき形を見せてくれた。' },
    ],
  },
  {
    id: 'forge-ruins',
    title: '迷宮の鍛冶屋跡',
    text: '主のいない鍛冶場に、炉の火種だけが残っている。金床は、まだ使えそうだ。',
    choices: [
      { label: '炉を全開にして鍛える', effects: [hp(-9), upgrade(2)], result: '火傷だらけになりながら、手当たり次第に打ち直した。' },
      { label: '良い炭を買い、1枚を丁寧に鍛える', effects: [gold(-35), pickUpgrade], result: '通りすがりの炭売りから買った炭が、静かに赤く燃えた。' },
      { label: '不要な武具を溶かす', effects: [hp(-5), pickRemove], result: '溶けた鉄が跳ねた。荷物は、ずいぶん軽くなった。' },
    ],
  },
  {
    id: 'talking-skull',
    title: '語りかける髑髏',
    text: '「退屈でなあ。ひとつ、謎かけに付き合わんか」。石棚の髑髏が、かたかたと顎を鳴らす。',
    choices: [
      {
        label: '謎かけを受ける',
        effects: [relic()],
        result: '「見事！」髑髏は笑い、石棚の裏の隠し扉を教えてくれた。',
        risk: { percent: 50, effects: [maxHp(-5)], result: '「はずれじゃ」。命の灯が、ほんの少し短くなった。' },
      },
      { label: '記憶をひとつ譲る', effects: [hp(-6), pickRemove], result: '「ほう、これは味わい深い」。頭の中が、妙にすっきりした。' },
      { label: '死者どうし、昔の海の話をする', role: 'summoner', effects: [hp(10), card('rare')], result: '「久しぶりに笑ったわい」。髑髏は礼に、忘れられた技をひとつ教えてくれた。' },
      { label: '背後に回り、首筋に刃を当てる', role: 'assassin', effects: [relic()], result: '「い、いつの間に……」髑髏は震えながら、とっておきの秘宝を差し出した。' },
      { label: '質に入れるぞと脅す', role: 'pirate', effects: [gold(85)], result: '「ま、待て！」髑髏は、へそくりの在りかをすべて白状した。' },
    ],
  },
  {
    id: 'fungus-cavern',
    title: '光る茸の広間',
    text: '天井まで届く茸が、青白く光っている。甘い香りがするが、足元には骨も転がっている。',
    choices: [
      {
        label: '思い切って食べてみる',
        effects: [maxHp(9)],
        result: '驚くほど美味い。体の底から力が湧いてきた。',
        risk: { percent: 35, effects: [hp(-12)], result: '視界が七色に回る。しばらく床に転がる羽目になった。' },
      },
      { label: '胞子を集めて売る', effects: [gold(45)], result: '薬師に高く売れるという胞子を、瓶いっぱいに集めた。' },
      { label: '茸の光を星に見立てて占う', role: 'stargazer', effects: [upgrade(2)], result: '天井いっぱいの光が、星図のように並んで見えた。札の一枚一枚が、進むべき形へ変わっていく。' },
      { label: '猛毒の茸だけを選んで摘む', role: 'assassin', effects: [card('rare')], result: '素人なら触れただけで倒れる一本。新しい調合がひらめいた。' },
    ],
  },
]
