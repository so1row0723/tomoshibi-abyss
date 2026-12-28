import { type KeyboardEvent, type ReactNode, useState } from 'react'
import { CARD_KINDS, type CardKind, cardKind } from '../data/cardKinds'
import { CARDS, UPGRADED_CARDS } from '../data/cards'
import { ORIGINS } from '../data/origins'
import { PERSONALITY_LIST } from '../data/personalities'
import { ROLE_LIST, ROLES } from '../data/roles'
import { KEYWORD } from '../data/keywords'
import { BOSS_RELICS, RELICS } from '../data/relics'
import { STATUSES } from '../data/statuses'
import { ODYSSEY_TIERS } from '../data/odyssey'
import { NODE_ORDER, THEMES, themeOf } from '../data/themes'
import { ACT_HEAL, ACT_LAYERS, ACTS, BOSS_TIERS, ENEMY_TIERS, LAYERS } from '../data/voyage'
import { actsOf, layersOf, WORLDS } from '../data/worlds'
import { BLESSING_SLOTS } from '../data/blessings'
import { CURSES, SHACKLE } from '../data/curses'
import { ENEMIES } from '../data/enemies'
import { PASSIVE_LIST } from '../data/passives'
import { SNARES } from '../data/snares'
import { DRAW_PER_TURN, ENERGY_PER_TURN } from '../game/battle'
import { describeCard, explainSnare } from '../game/describe'
import { describeEventEffect } from '../game/events'
import { collection, isLocked, openRoles, openWorlds } from '../game/records'
import { loadRecords } from '../useRecords'

import { Icon, LineArt, NodeArt, RelicArt } from './Art'
import { Card } from './Card'
import { HeroArt } from './HeroArt'
import { Modal } from './Modal'
import { RelicInfo } from './RelicInfo'
import { WorldEmblem } from './World'

/** 超ロングモードの、その幕での敵の倍率の移り変わり */
const tierSteps = (act: number, key: 'hp' | 'attack') =>
  [...new Set(ODYSSEY_TIERS.filter(({ from }) => Math.floor(from / ACT_LAYERS) === act).map((tier) => tier[key]))].join('→')

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mb-7">
      <h3 className="mb-2 border-b-2 border-[#b08a50] pb-1 font-display text-xl font-bold">{title}</h3>
      <div className="space-y-2 leading-7">{children}</div>
    </section>
  )
}

const INTENTS = [
  { icon: 'attack', color: 'text-[#a32c1c]', sample: '4×3', text: '攻撃してくる。この例は、4ダメージを3回。筋力や弱体を計算したあとの数字が出る。' },
  { icon: 'block', color: 'text-[#1f5f8a]', sample: '12', text: 'ブロックを得て身を守る。' },
  { icon: 'buff', color: 'text-[#6a35b5]', sample: '筋力2', text: '自分を強くする。' },
  { icon: 'debuff', color: 'text-[#97309f]', sample: '脱力2', text: 'こちらに悪い効果をかけてくる。' },
] as const

const KIND_NOTES: { kind: CardKind; text: string }[] = [
  { kind: 'attack', text: '敵にダメージを与える。' },
  { kind: 'guard', text: 'ブロックを得て身を守る。' },
  { kind: 'skill', text: '敵を弱らせる、カードを引くなど、戦いを助ける。' },
  { kind: 'power', text: '自分を強くする。効果は戦闘が終わるまで続き、自分のHPの下に印が出る。重ねて使うと数値が増える。' },
  { kind: 'curse', text: '欲張りの代償として、デッキに混ざるお邪魔カード。黒い枠が目印。' },
  { kind: 'snare', text: '敵が戦闘中に混ぜてくるカード。桃色の点線の枠が目印。戦闘が終わると消える。' },
]

function Rules() {
  const [records] = useState(loadRecords)
  const roles = openRoles(records)
  const worlds = openWorlds(records)
  /** 隠された世界は、ゲートが開いてから説明する */
  const deepest = worlds.find(({ id }) => id === 'purgatory')
  const awakeners = roles.filter(({ relic }) => relic.rules?.awaken)
  return (
    <>
      <Section title="目的">
        <p>海図の航路を選んで深く潜り、最奥にいる深淵の主を倒しましょう。HPが0になると、その航海は終わりです。</p>
      </Section>
      <Section title="役職">
        <p>出航の前に、{roles.length}つの役職から1つを選びます。最大HP・初期レリックと、報酬や店に並ぶ専用カードが変わります。</p>
        <p>初期デッキは、どの役職でも「銛突き」と「身構え」が中心で、専用カードは入門の1〜2枚だけです。戦闘の報酬・宝箱・店でカードを集めて、デッキを育てましょう。</p>
        <ul className="space-y-3">
          {roles.map(({ id, name, maxHp, relic, description }) => (
            <li key={id} className="flex items-center gap-3">
              <HeroArt role={id} className="w-20 shrink-0" />
              <span>
                <b className="block">
                  {name}（最大HP {maxHp}）
                </b>
                {description}
                <span className="block">
                  初期レリック「{relic.name}」：{relic.description}
                </span>
              </span>
            </li>
          ))}
        </ul>
        {ROLE_LIST.filter(({ id }) => isLocked(records, id)).map(({ id, secret }) => (
          <p key={id}>🔒 ？？？（{secret!.lock}）</p>
        ))}
      </Section>
      <Section title="性格">
        <p>役職と一緒に、{PERSONALITY_LIST.length}つの性格から1つを選びます。初期レリックがもう1つ増え、特有カードが報酬や店に並びます。そのうち1枚は、初期デッキにも入ります。</p>
        <ul className="space-y-3">
          {PERSONALITY_LIST.map(({ id, name, icon, style, relic, cards }) => (
            <li key={id} className="flex items-start gap-3">
              <LineArt path={icon} className="mt-1 w-10 shrink-0" />
              <span>
                <b className="block">
                  {name}（{style}）
                </b>
                初期レリック「{relic.name}」：{relic.description}
                {cards.map((card) => (
                  <span key={card.id} className="block">
                    特有カード「{card.name}」：{describeCard(CARDS[card.id]).join('、')}。
                  </span>
                ))}
              </span>
            </li>
          ))}
        </ul>
      </Section>
      <Section title="海の守護神の祝福">
        <p>出航した直後に、海の守護神が{BLESSING_SLOTS.length}つの祝福を示します。顔ぶれは航海のたびに変わり、受けられるのは1つだけです。</p>
        <ul className="space-y-1">
          {BLESSING_SLOTS.flat().map(({ id, name, icon, effects }) => (
            <li key={id} className="flex items-center gap-3">
              <LineArt path={icon} className="w-7 shrink-0" />
              <span>
                <b>{name}</b>：{effects.map((effect) => describeEventEffect(effect).text).join('。かわりに、')}
              </span>
            </li>
          ))}
        </ul>
      </Section>
      <Section title="呪いカード">
        <p>一部の祝福や「未知の遭遇」の欲張りな選択肢を選ぶと、ランダムな呪いカードがデッキに1枚混ざります。状態異常の「呪い」とは別のものです。</p>
        <ul className="list-disc space-y-1 pl-6">
          {CURSES.map((card) => (
            <li key={card.id}>
              <b>{card.name}</b>：{describeCard(card).join('。')}。
            </li>
          ))}
        </ul>
        <p>店でのカードの破棄、休憩所での「呪いを祓う」、カードを手放せるイベントで取り除けます。休憩所で祓うと、その回の回復や強化はできません。</p>
        {deepest && (
          <p>
            ただし、「{deepest.name}」のデッキに混ざっている特級呪い<b>『{SHACKLE.name}』</b>（{describeCard(SHACKLE).slice(0, 2).join('。')}）だけは、何をしても取り除けません。
          </p>
        )}
      </Section>
      <Section title="戦闘の流れ">
        <ol className="list-decimal space-y-1 pl-6">
          <li>
            自分のターンの初めに、カードを{DRAW_PER_TURN}枚引き、エナジーが{ENERGY_PER_TURN}になる。
          </li>
          <li>カードをつかんで、少し上へ引いて放すと使える。攻撃カードは、赤い矢印の先の敵に当たる。クリックでも使え、攻撃カードは続けて敵をクリックする。カードの上にある玉の数だけ、手札の上にある大きな玉に出ているエナジーが減る。玉が赤いカードは、エナジーが足りない。「30G」のような金貨の札も付いたカードは、使うたびに所持金からその額も払う。</li>
          <li>使う前にカーソルを乗せる（指なら触れたままにする）と、減るエナジー・敵が受けるダメージ・得るブロックが先に見られる。</li>
          <li>「ターン終了」を押すと残りの手札は捨て札になり、敵が行動する。</li>
        </ol>
        <p>敵が複数いるときは、敵をクリックすると狙いを変えられます。カードを敵の上まで引いて放すと、その敵に使えます。やめるときは、カードを手札へ戻すか、右クリックか Esc キーです。</p>
      </Section>
      <Section title="カードの種類">
        <p>カードの上の大きな一文字が種類を、枠の色がレア度（白＝コモン、青＝アンコモン、金＝レア）を表します。</p>
        <ul className="space-y-1">
          {KIND_NOTES.map(({ kind, text }) => (
            <li key={kind} className="flex gap-3">
              <span className="w-20 shrink-0 font-bold">
                <span className={`mr-1.5 inline-block rounded px-1.5 font-display text-lg ${CARD_KINDS[kind].art}`}>{CARD_KINDS[kind].mark}</span>
                {CARD_KINDS[kind].name}
              </span>
              <span>{text}</span>
            </li>
          ))}
        </ul>
      </Section>
      <Section title="金色に光るカード">
        <p>手札のカードが金色に光り、左上に星の印が出たら、組み合わせの条件がそろっています。今使うと、追加効果が起きます。「敵が弱体なら」のような条件は、今狙っている敵で決まります。</p>
      </Section>
      <Section title="星屑スターと鍛造">
        <p>{ROLE_LIST.filter(({ usesStars }) => usesStars).map(({ name }) => name).join('・')}だけが使う力です。</p>
        <ul className="list-disc space-y-1 pl-6">
          <li>{KEYWORD.star.help}「全」と書かれたカードは、ためたスターをすべて使う。</li>
          <li>スターは、ふつうは戦闘が終わると消える。『{CARDS['astral-legacy'].name}』を使って勝つと、残ったスターの半分（強化すると全部）を次の戦闘に引き継ぐ。引き継ぐ数は、画面の上に出る。</li>
          <li>鍛造：{KEYWORD.forge.help}</li>
        </ul>
      </Section>
      <Section title="亡霊の巨腕と破滅">
        <p>{ROLE_LIST.filter(({ arm }) => arm).map(({ name }) => name).join('・')}だけが使う力です。</p>
        <ul className="list-disc space-y-1 pl-6">
          <li>{KEYWORD.arm.name}：{KEYWORD.arm.help}引き受けきれなかった分は、ブロックとHPで受けます。</li>
          <li>{KEYWORD.ruin.name}：{KEYWORD.ruin.help}届くと、HPバーの横に髑髏が出ます。</li>
        </ul>
      </Section>
      <Section title="道化師の仕掛け">
        <p>{ROLE_LIST.filter(({ relic }) => relic.rules?.retrieve).map(({ name }) => name).join('・')}だけが使う力です。</p>
        <ul className="list-disc space-y-1 pl-6">
          <li>回収：1ターンに1回、画面右下の「使い切り」を押すと、使い切りになったカードを1枚選んで手札に戻せる。呪いカードと邪魔カードは戻せない。</li>
          <li>分解：使い切りのカードを『つかう』と『切り』に切り分ける。もとのカードは、使い切りの山へ移る。</li>
          <li>{KEYWORD.steal.name}：{KEYWORD.steal.help}</li>
          <li>{KEYWORD.trap.name}：{KEYWORD.trap.help}</li>
          <li>{KEYWORD.stamp.name}：{KEYWORD.stamp.help}使い切りの枚数を増やすと、足りない分は、カードによく似た何かで埋まる。</li>
          <li>『{CARDS.joker.name}』のペア：手札に2枚以上ある間、どれも金色に光り、安く、強くなる。</li>
        </ul>
      </Section>
      {awakeners.length > 0 && <Section title="ヒーロー覚醒">
        <p>{awakeners.map(({ name }) => name).join('・')}だけが使う力です。</p>
        <ul className="list-disc space-y-1 pl-6">
          <li>戦闘の初めは、やる気がなく、自分に脱力1が付く。</li>
          <li>HPが最大HPの50%以下になるか、1ターンにカードを6枚使うか、『{CARDS['roll-call'].name}』を使うと覚醒する。HPが半分以下のまま戦闘に入ると、すぐに覚醒する。</li>
          <li>覚醒すると筋力+4を得て、毎ターン終了時に5ブロックを得る。HPが回復しても、その戦闘が終わるまで続く。</li>
          {awakeners.map(({ id, soul }) => soul && (
            <li key={id}>
              ヒーロー魂：カードを1枚使うたびに{soul.perCard}%、専用カードならさらに{soul.ownCard}%、敵の攻撃でHPが1減るごとに{soul.perHp}%たまる。戦闘が終わっても残り、100%になると、自分のターンにエナジーなしで超必殺技を放てる（覚醒し、{describeCard({ ...CARDS['past-glory'], effects: soul.effects.slice(1) }).join('、')}）。
            </li>
          ))}
        </ul>
      </Section>}
      <Section title="敵の行動予告">
        <p>敵の頭上には、次に何をしてくるかが出ています。これを見て、攻めるか守るかを決めましょう。</p>
        <ul className="space-y-1">
          {INTENTS.map(({ icon, color, sample, text }) => (
            <li key={icon} className="flex gap-3">
              <span className={`flex w-20 shrink-0 items-center gap-1 self-start font-bold ${color}`}>
                <Icon name={icon} className="size-5" />
                {sample}
              </span>
              <span>{text}</span>
            </li>
          ))}
        </ul>
        <p>ボスなどの必殺技は、「あと何ターンで来るか」も表示されます。</p>
      </Section>
      <Section title="敵の特性">
        <p>第2幕からは、変わった特性を持つ敵が現れます。HPの下の、金縁の印にカーソルを合わせる（指なら触れる）と、説明と今の様子が読めます。</p>
        <ul className="space-y-2">
          {PASSIVE_LIST.map(({ id, name, icon, description }) => (
            <li key={id} className="flex items-start gap-3">
              <LineArt path={icon} className="mt-1 w-7 shrink-0" />
              <span>
                <b>{name}</b>（
                {Object.values(ENEMIES)
                  .filter(({ passive }) => passive === id)
                  .map((enemy) => enemy.name)
                  .join('・')}
                ）：{description}
              </span>
            </li>
          ))}
        </ul>
      </Section>
      <Section title="邪魔カード">
        <p>一部の敵や世界は、戦闘中に手札や山札へ邪魔カードを混ぜてきます。デッキには残らず、その戦闘が終わると消えます。</p>
        <ul className="list-disc space-y-1 pl-6">
          {SNARES.map((card) => (
            <li key={card.id}>{explainSnare(card)}</li>
          ))}
        </ul>
      </Section>
      <Section title="ブロックの仕組み">
        <p>
          ブロックは、攻撃のダメージを肩代わりします。たとえば<b>5ブロック</b>で<b>9ダメージ</b>を受けると、減るHPは<b>4</b>
          です。
        </p>
        <p>使わずに残った分は、次の自分のターンの初めに消えます。毒はブロックで防げません。</p>
      </Section>
      <Section title="状態異常">
        <p>数値が2のときの効果です。</p>
        <ul className="space-y-1">
          {Object.values(STATUSES).map((status) => (
            <li key={status.id} className="flex gap-3">
              <span className="flex w-20 shrink-0 items-center gap-1 self-start font-bold">
                <Icon name={status.id} className="size-5" />
                {status.name}
              </span>
              <span>{status.describe(2)}</span>
            </li>
          ))}
        </ul>
      </Section>
      <Section title="使い切り">
        <p>{KEYWORD.exhaust.help}効果で手札や山札から使い切りになったカードも同じです。捨て札は、山札がなくなると混ぜ直して山札に戻ります。</p>
        <p>カードにカーソルを乗せると、「弱体」や「使い切り」などの意味が横に出ます。</p>
      </Section>
      <Section title="異世界ゲート">
        <p>出航の支度で行き先を変えると、ルールの違う世界へ旅立てます。今いる世界のルールは、画面上部のバッジに触れると確認できます。</p>
        <ul className="space-y-3">
          {worlds.filter((world) => world.merit).map((world) => (
            <li key={world.id}>
              <span className="flex items-center gap-2 font-bold">
                <WorldEmblem id={world.id} className="size-6" />
                {world.name}
              </span>
              <span className="block">良い点：{world.merit}</span>
              <span className="block">悪い点：{world.demerit}</span>
            </li>
          ))}
        </ul>
      </Section>
      <Section title="超ロングモード">
        <p>
          「{WORLDS.odyssey.name}」は、全{actsOf('odyssey')}幕・{layersOf('odyssey')}階層。幕のボスを倒すたびに、HPが回復し、ボスレリックを選んで、次の世界へ降りていきます。もとの世界の特殊ルール（呪いやエナジーの持ち越しなど）は働きません。
        </p>
        <ul className="space-y-1">
          {themeOf('odyssey', 0).acts.map(({ name }, act) => (
            <li key={name}>
              <b>
                第{act + 1}幕「{name}」
              </b>
              ：{act * ACT_LAYERS + 1}〜{(act + 1) * ACT_LAYERS}階層。敵のHPは{tierSteps(act, 'hp')}倍、攻撃は{tierSteps(act, 'attack')}倍。
            </li>
          ))}
        </ul>
        <p>
          カードは何度でも強化できます。2回目からは1回ごとに、ダメージ・ブロック・毒などの数値が、強化済みの値の4分の1ずつ増えます。増える数値のないカードには、かわりに3ブロックが付きます。
        </p>
      </Section>
      <Section title="奥へ進むほど手ごわくなる">
        <p>
          超ロングモードのほかは、道のりは全{ACTS}幕・{LAYERS}階層。どの幕も{ACT_LAYERS}階層で、途中に必ず宝箱の層があり、最後にボスが待ちます。ボスの1つ手前では必ず休めます。
        </p>
        <ul className="space-y-1">
          {ENEMY_TIERS.slice(1).map(({ from, hp, attack }) => (
            <li key={from}>
              <b>{from + 1}階層から</b>：敵のHPが{hp}倍、攻撃のダメージが{attack}倍（強敵も同じ）。
            </li>
          ))}
          {BOSS_TIERS.slice(1).map(({ hp, attack }, i) => (
            <li key={hp}>
              <b>第{i + 2}幕のボス</b>：HPが{hp}倍、攻撃のダメージが{attack}倍。
            </li>
          ))}
        </ul>
        <p>そのかわり、幕が進むほど、戦闘の報酬と店にアンコモンとレアのカードが出やすくなります。</p>
      </Section>
      <Section title="ボスレリック">
        <p>
          第1幕と第2幕のボスを倒すと、HPが最大HPの{ACT_HEAL * 100}%回復し、強力なボスレリックを3つの中から1つ選べます。代償の付くものもあり、受け取らずに進むこともできます。
        </p>
        <ul className="space-y-2">
          {BOSS_RELICS.map((id) => (
            <li key={id} className="flex items-center gap-3">
              <RelicArt id={id} className="w-8 shrink-0" />
              <span>
                <b>{RELICS[id].name}</b>：{RELICS[id].description}
              </span>
            </li>
          ))}
        </ul>
      </Section>
      <Section title="未知の遭遇">
        <p>「未知の遭遇」では、代償と見返りを見比べて選びます。払えない代償のある選択肢は選べず、HPを払って倒れることはありません。</p>
      </Section>
      {([['海域の種類', 'ocean'], ['ダンジョンの部屋の種類', 'dungeon'], ['ファンタジー世界の場所の種類', 'fantasy'], ['世紀末の場所の種類', 'wasteland']] as const).map(([title, world]) => (
        <Section key={world} title={title}>
          <ul className="space-y-1">
            {NODE_ORDER.map((type) => (
              <li key={type} className="flex gap-3">
                <span className="flex w-32 shrink-0 items-center gap-2 self-start font-bold sm:w-48">
                  <NodeArt type={type} world={world} className="size-6 shrink-0" />
                  {THEMES[world].nodes[type].name}
                </span>
                <span>{THEMES[world].nodes[type].description}</span>
              </li>
            ))}
          </ul>
        </Section>
      ))}
    </>
  )
}

/** クリックするたびに、研磨前と研磨後が入れ替わる */
function CatalogCard({ id, found }: { id: string; found: boolean }) {
  const [upgraded, setUpgraded] = useState(false)
  // 呪いカードと邪魔カードは強化できない
  const flip = CARDS[id].type === 'curse' || CARDS[id].type === 'snare' ? undefined : () => setUpgraded(!upgraded)
  return (
    <div className="flex flex-col items-center gap-1">
      <Card large card={(upgraded ? UPGRADED_CARDS : CARDS)[id]} onClick={flip} />
      <FoundMark found={found} />
    </div>
  )
}

const FoundMark = ({ found }: { found: boolean }) => (
  <span className={`text-xs font-bold ${found ? 'text-[#1f6b34]' : 'text-[#7a6242]'}`}>{found ? '✓ 入手済み' : '未入手'}</span>
)

/** 手に入れたことのある割合 */
function Collected({ have, total }: { have: number; total: number }) {
  return (
    <div className="mb-4">
      <p className="mb-1 font-bold">
        達成率 {Math.floor((have * 100) / total)}%（{have} / {total}種を入手）
      </p>
      <div className="collection-bar" aria-hidden>
        <span style={{ width: `${(have * 100) / total}%` }} />
      </div>
    </div>
  )
}


const CARD_SETS = [
  { id: 'common', name: '共通', note: 'どの役職と性格でも、報酬と闇市に並ぶカード。' },
  ...ROLE_LIST.map(({ id, name }) => ({ id, name, note: `${name}のときだけ手に入るカード。入門のカードは、初期デッキにも入っています。` })),
  ...PERSONALITY_LIST.map(({ id, name }) => ({ id, name, note: `性格「${name}」のときに、報酬・宝箱・闇市に並ぶカード。最初の1枚は、初期デッキにも入ります。` })),
  { id: 'curse', name: '呪い', note: '祝福やイベントの代償として、デッキに混ざるカード。強化はできません。' },
  { id: 'snare', name: '邪魔', note: '敵が戦闘中に混ぜてくるカード。手札に来ると、入手済みになります。' },
]

function CardCatalog() {
  const [set, setSet] = useState<(typeof CARD_SETS)[number]>(CARD_SETS[0])
  const [records] = useState(loadRecords)
  const cards = Object.values(CARDS).filter((card) => card.owner === set.id)
  return (
    <>
      <Collected {...collection(records).cards} />
      <p className="mb-3">全{Object.keys(CARDS).length}種。カードをクリックすると、研磨した後の姿を見られます。</p>
      <div role="group" aria-label="役職と性格で絞り込む" className="mb-3 flex flex-wrap gap-2">
        {CARD_SETS.filter(({ id }) => !ROLES[id] || !isLocked(records, id)).map((option) => (
          <button
            key={option.id}
            aria-pressed={option.id === set.id}
            onClick={() => setSet(option)}
            className={`cursor-pointer rounded-full border-2 border-[#7d4c2a] px-3 py-1.5 text-sm font-bold transition sm:px-4 ${
              option.id === set.id ? 'bg-[#7d4c2a] text-[#fff3d6]' : 'hover:bg-[#d8bd86]'
            }`}
          >
            {option.name}
          </button>
        ))}
      </div>
      <p className="mb-5">
        {set.note}（{cards.length}種）
      </p>
      {KIND_NOTES.map(({ kind }) => {
        const group = cards.filter((card) => cardKind(card) === kind)
        return group.length === 0 ? null : (
          <Section key={kind} title={`${CARD_KINDS[kind].name}（${group.length}）`}>
            <div className="flex flex-wrap justify-center gap-x-2 gap-y-5 py-3 text-foam sm:justify-start sm:gap-4">
              {group.map((card) => (
                <CatalogCard key={card.id} id={card.id} found={records.cards.includes(card.id)} />
              ))}
            </div>
          </Section>
        )
      })}
    </>
  )
}

function RelicCatalog() {
  const relics = Object.values(RELICS)
  const [records] = useState(loadRecords)
  return (
    <>
      <Collected {...collection(records).relics} />
      <p className="mb-5">全{relics.length}種。持っているだけで効果があり、その航海の間ずっと続きます。</p>
      <ul className="grid gap-4 sm:grid-cols-2">
        {relics.map(({ id, starterOf, notFor }) => starterOf && ROLES[starterOf] && isLocked(records, starterOf) ? (
          <li key={id} className="flex items-center gap-4 rounded-lg border-2 border-[#b08a50] bg-abyss px-4 py-4 text-foam">
            <span className="w-16 shrink-0 text-center text-4xl">🔒</span>
            <span>
              <b>？？？</b>
              <span className="mt-1 block text-sm text-mist">隠し役職の初期レリック</span>
            </span>
          </li>
        ) : (
          <li key={id} className="flex items-center gap-4 rounded-lg border-2 border-[#b08a50] bg-abyss px-4 py-4 text-foam">
            <RelicArt id={id} className="size-16 shrink-0 text-lamp" />
            <span>
              <RelicInfo id={id} />
              {starterOf && <span className="mt-1 block text-sm text-mist">{ORIGINS[starterOf].label}の初期レリック</span>}
              {notFor && <span className="mt-1 block text-sm text-mist">{ROLES[notFor].name}のときは出ない</span>}
              {records.relics.includes(id) && <span className="mt-1 block text-xs font-bold text-kelp">✓ 入手済み</span>}
            </span>
          </li>
        ))}
      </ul>
    </>
  )
}

const TABS = [
  { id: 'rules', name: '遊び方', Content: Rules },
  { id: 'cards', name: 'カード図鑑', Content: CardCatalog },
  { id: 'relics', name: 'レリック図鑑', Content: RelicCatalog },
]

export function GuideModal({ onClose }: { onClose: () => void }) {
  const [current, setCurrent] = useState(0)
  const { id, Content } = TABS[current]

  const moveTab = (event: KeyboardEvent<HTMLElement>) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key]
    if (!step) return
    const next = (current + step + TABS.length) % TABS.length
    setCurrent(next)
    document.getElementById(`tab-${TABS[next].id}`)?.focus()
  }

  return (
    <Modal title="本棚" className="modal-book w-[min(58rem,94vw)] text-left" onClose={onClose}>
      <div role="tablist" aria-label="本を選ぶ" onKeyDown={moveTab} className="flex gap-1 border-b-2 border-[#7d4c2a] px-3 sm:px-5">
        {TABS.map((tab, i) => (
          <button
            key={tab.id}
            id={`tab-${tab.id}`}
            role="tab"
            aria-selected={i === current}
            aria-controls="guide-page"
            tabIndex={i === current ? 0 : -1}
            onClick={() => setCurrent(i)}
            className={`cursor-pointer rounded-t-lg px-3 py-2 text-sm font-bold transition sm:px-5 sm:text-base ${
              i === current ? 'bg-[#7d4c2a] text-[#fff3d6]' : 'bg-[#d8bd86] hover:bg-[#c9a768]'
            }`}
          >
            {tab.name}
          </button>
        ))}
      </div>
      {/* key を変えて、本を替えたら先頭のページから見せる */}
      <div
        key={id}
        id="guide-page"
        role="tabpanel"
        aria-labelledby={`tab-${id}`}
        tabIndex={0}
        className="h-[70dvh] overflow-y-auto overscroll-contain px-3 py-5 sm:px-5"
      >
        <Content />
      </div>
    </Modal>
  )
}
