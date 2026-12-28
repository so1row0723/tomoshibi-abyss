import type { EventDef } from '../../game/types'
import { card, curse, gold, hp, maxHp, pickRemove, pickUpgrade, relic, upgrade } from './parts'

/** 世紀末の「未知の遭遇」 */
export const WASTELAND_EVENTS: EventDef[] = [
  {
    id: 'sealed-shelter',
    title: '閉ざされた地下シェルター',
    text: '瓦礫の下に、分厚い鉄の扉がのぞいている。中から、かすかに機械の唸りが聞こえる。',
    choices: [
      { label: '扉を爆破して押し入る', effects: [relic('rare'), curse], result: '奥に眠っていた秘宝を手にした。だが、漏れ出した黒い霧も肺に入り込んだ。' },
      {
        label: '通気口から忍び込む',
        effects: [gold(75)],
        result: '備蓄庫には、手つかずの金貨が残されていた。',
        risk: { percent: 40, effects: [hp(-10)], result: '錆びた格子が崩れ、背中から叩きつけられた。' },
      },
      { label: '扉を閉ざしたまま立ち去る', effects: [], result: '中の誰かが、ほっと息をついた気がした。' },
    ],
  },
  {
    id: 'last-vendor',
    title: '最後の自動販売機',
    text: '砂に埋もれた街角で、自動販売機が1台だけ、明かりを点けたまま立っている。',
    choices: [
      { label: '金貨を入れて、水を買う', effects: [gold(-30), hp(20)], result: 'がこん、と冷えた水が落ちてきた。奇跡のような味がした。' },
      { label: '横倒しにして中身を奪う', effects: [gold(110), curse], result: '硬貨があふれ出す。最後の明かりが、恨めしそうに消えた。' },
      { label: '期限切れのヒーロー割引券を差し込む', role: 'ranger', effects: [hp(14), gold(30)], result: '機械は長く悩んだ末に、水と釣り銭を吐き出した。覚えていてくれたのは、こいつだけだ。' },
      { label: '値札の数字を、指で書き換える', role: 'trickster', effects: [hp(10), upgrade(1)], result: '「0」に変わった値札を見て、機械は律儀に水と砥石を吐き出した。' },
      { label: '配線を直してやる', role: 'engineer', effects: [hp(12), upgrade(1)], result: '機械は嬉しそうに唸り、水と、使えそうな部品を吐き出した。' },
      { label: '錠前だけを静かに外す', role: 'assassin', effects: [gold(85)], result: '機械は、盗まれたことにすら気づいていない。' },
    ],
  },
  {
    id: 'rusted-tanker',
    title: '横転したタンク車',
    text: '街道をふさいで、錆びたタンク車が倒れている。燃料はまだ、半分ほど残っているようだ。',
    choices: [
      { label: '燃料で炉を焚き、武器を鍛える', effects: [hp(-8), upgrade(2)], result: '炎が高く上がる。眉を焦がしながら、手当たり次第に打ち直した。' },
      { label: '余計な荷を燃やして進む', effects: [hp(-4), pickRemove], result: '黒い煙が空へ昇っていく。足取りは、ずいぶん軽くなった。' },
      { label: '荷台ごといただく', role: 'pirate', effects: [hp(-5), relic()], result: '船でも車でも、積み荷は見つけた者のものだ。荷台の底から、秘宝が転がり出た。' },
      { label: '焼け跡に灯を手向ける', role: 'summoner', effects: [maxHp(6)], result: '運転手の影が帽子を取り、静かに道を譲ってくれた。' },
    ],
  },
  {
    id: 'back-alley-doctor',
    title: '流れの闇医者',
    text: '「痛むのは最初だけさ」。血の染みた白衣の人物が、廃バスの診療所から手招きしている。',
    choices: [
      {
        label: '怪しい手術を受ける',
        effects: [maxHp(8)],
        result: '目が覚めると、体の芯に熱がともっていた。腕は確かだったらしい。',
        risk: { percent: 35, effects: [hp(-10)], result: '「おっと、間違えた」。それ以上は聞かずに逃げ出した。' },
      },
      { label: '薬代を払って、手当てを頼む', effects: [gold(-40), hp(24)], result: '意外なほど丁寧に、傷口が縫い合わされた。' },
      { label: '薬の知識を交換する', role: 'assassin', effects: [card('rare')], result: '「あんた、筋がいいね」。棚の奥から、門外不出の処方が出てきた。' },
    ],
  },
  {
    id: 'dead-city-radio',
    title: '廃都のラジオ',
    text: '崩れた放送局の跡で、古いラジオがひとりでに鳴り出した。雑音の奥で、誰かが何かを伝えようとしている。',
    choices: [
      { label: '夜通し耳を澄ませる', effects: [hp(-6), pickUpgrade], result: '途切れ途切れの声は、古い戦い方の手引きだった。' },
      { label: '分解して売り払う', effects: [gold(45)], result: '真空管は、好事家に高く売れる。最後に「ありがとう」と聞こえた気がした。' },
      { label: '雑音から星の周期を読む', role: 'stargazer', effects: [upgrade(2)], result: '雑音は、赤い空の向こうの星が送る合図だった。札の進むべき形が見えた。' },
      { label: '声の主の魂を呼ぶ', role: 'summoner', effects: [card('rare')], result: '最後の放送員は、語り終えると、満足そうに消えていった。' },
      { label: '出力を上げて、呼びかけに応える', role: 'engineer', effects: [relic()], result: '「まだ誰かいたのか！」生き残りの一団が、礼の品を置いていってくれた。' },
    ],
  },
]
