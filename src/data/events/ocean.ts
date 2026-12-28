import type { EventDef } from '../../game/types'
import { card, curse, gold, hp, maxHp, pickRemove, pickUpgrade, relic, upgrade } from './parts'

/** 大海原の「未知の遭遇」 */
export const OCEAN_EVENTS: EventDef[] = [
  {
    id: 'sunken-ship',
    title: '深海に沈む難破船',
    text: '竜骨の折れた船が、海底に横たわっている。傾いた船倉の奥で、鎖の巻かれた箱が鈍く光った。',
    choices: [
      { label: '船倉の奥まで潜る', effects: [hp(-14), relic('rare')], result: '肺が軋むまで潜り、箱をこじ開けた。中身は、息を呑むほどの秘宝だった。' },
      { label: '甲板の金貨だけ拾う', effects: [gold(45)], result: '散らばった金貨をかき集め、深追いはせずに船を離れた。' },
      { label: '沈んだ船員たちの魂に呼びかける', role: 'summoner', effects: [relic()], result: '「お呼びですか、召喚士殿」。透きとおった手が、船の宝を差し出した。' },
      { label: '音もなく忍び込み、錠を外す', role: 'assassin', effects: [hp(-4), upgrade(2)], result: '鎖は音も立てずに落ちた。箱の中の砥石で、刃は見違えるほど鋭くなった。' },
      { label: '船乗りの勘で積み荷を探り当てる', role: 'pirate', effects: [hp(-4), relic()], result: '隠し場所はどの船も同じだ。二重底の下から、お宝を引っ張り出した。' },
    ],
  },
  {
    id: 'temple-altar',
    title: '謎の海底神殿の祭壇',
    text: '珊瑚に覆われた神殿の奥で、祭壇がひとりでに脈打っている。何かを捧げろ、と言っているようだ。',
    choices: [
      { label: '命の力を捧げる', effects: [maxHp(-8), gold(130)], result: '体の芯が冷えていく。かわりに、祭壇から金貨があふれ出した。' },
      { label: '血を一滴垂らす', effects: [hp(-8), pickUpgrade], result: '血は光に変わり、手にした武装へ染み込んでいった。' },
      { label: '静かに手を合わせる', effects: [hp(8)], result: '脈動が穏やかになり、少しだけ体が軽くなった。' },
    ],
  },
  {
    id: 'bottle-message',
    title: '漂流する瓶詰めメッセージ',
    text: '波間に、封のされた瓶が浮いている。中には、古い海図の切れ端と「ここへ来い」の文字。',
    choices: [
      {
        label: '記された場所へ向かう',
        effects: [relic()],
        result: '岩場のくぼみに、誰かが隠した宝が残されていた。',
        risk: { percent: 45, effects: [curse], result: '待っていたのは、宝を守る亡霊だった。逃げ帰った荷物に、冷たい何かが紛れ込んでいる。' },
      },
      { label: '海図として売り払う', effects: [gold(40)], result: '通りかかった商船が、面白がって買い取ってくれた。' },
      { label: '差出人が、昔のレッドだと気づく', role: 'ranger', effects: [hp(6), upgrade(1)], result: '「元気か、グリーン。俺は転職した」。鼻で笑って捨てかけ、結局、懐にしまい込んだ。' },
      { label: '瓶だけを残して、中身をすり替える', role: 'trickster', effects: [gold(25), card('rare')], result: '指を鳴らすと、手紙は見知らぬ技の札に変わっていた。瓶の底からは、金貨まで転がり出る。' },
      { label: '電波の出どころを逆探知する', role: 'engineer', effects: [gold(30), upgrade(1)], result: '発信源は、沈んだ観測機だった。使える部品を、残らずいただいていく。' },
      { label: '灯りで返事を送る', role: 'summoner', effects: [maxHp(7)], result: '遠くの闇で、灯りが三度またたいた。ひとりではないと知り、胸に力が湧く。' },
    ],
  },
  {
    id: 'singing-reef',
    title: '歌うサンゴ礁',
    text: '潮が抜けるたび、サンゴの森が歌う。聞いていると、大切なことまで忘れてしまいそうだ。',
    choices: [
      { label: '歌に身をゆだねる', effects: [hp(-6), pickRemove], result: '歌がやむころには、迷いがひとつ消えていた。' },
      { label: '歌うサンゴを折り取る', effects: [gold(130), curse], result: '目の玉の飛び出る値で売れた。けれど、耳の奥で恨みの歌が鳴りやまない。' },
      { label: '耳をふさいで通り過ぎる', effects: [], result: '何事もなく、サンゴの森を抜けた。' },
    ],
  },
  {
    id: 'jelly-bloom',
    title: '光るクラゲの大群',
    text: '数えきれないクラゲが、海を昼のように照らしている。群れの中心に、何かが包まれている。',
    choices: [
      { label: '群れの中心へ手を伸ばす', effects: [hp(-9), card('rare')], result: '腕じゅうを刺されながら、包まれていた技の書をつかみ取った。' },
      { label: '光を浴びて休む', effects: [hp(14)], result: '柔らかな光に包まれて、久しぶりに深く眠った。' },
      { label: '群れの光を星座として読む', role: 'stargazer', effects: [card('rare')], result: 'またたきの並びは、潮の先行きを示していた。忘れないうちに、一枚の札へ書きとめる。' },
      { label: '触手から毒を分けてもらう', role: 'assassin', effects: [hp(-3), upgrade(2)], result: '採れたての毒は質が違う。手持ちの武装に、たっぷりと塗り込んだ。' },
    ],
  },
]
