/**
 * ミニゲーム「嘘つき海賊商人」の論理。3人のうち1人だけが必ず嘘をつき、2人は必ず本当のことを言う。
 * 証言は、1問目で2人まで、2問目で必ず1人に絞れるものを、ありうる組み合わせすべての中から選ぶ。
 */

export const MERCHANTS = [
  { letter: 'A', name: '眼帯のバルボ' },
  { letter: 'B', name: '赤ひげのガンツ' },
  { letter: 'C', name: '三角帽のメルロ' },
]
const SPEAKERS = [0, 1, 2]
export const MAX_QUESTIONS = 2
/** 1回の推理の制限時間（ミリ秒） */
export const TIME_LIMIT = 60_000
/** この連勝数からは、黙る商人が減って、証言が入り組む */
export const HARD_FROM = 2

const FACTS = {
  place: { question: 'さっきの宝はどこにある？', values: ['洞窟', '沈没船', '灯台'], is: '宝は{v}にある', not: '宝は{v}にはない' },
  weather: { question: 'ゆうべの海の天気は？', values: ['晴れ', '嵐', '霧'], is: 'ゆうべは{v}だった', not: 'ゆうべは{v}じゃなかった' },
  cargo: { question: '船の積み荷は何だった？', values: ['ラム酒', '香辛料', '大砲'], is: '積み荷は{v}だった', not: '積み荷は{v}じゃなかった' },
}
type FactId = keyof typeof FACTS
const FACT_IDS = Object.keys(FACTS) as FactId[]
export type QuestionId = 'who' | 'honest' | FactId

/** x は、accuse・honest なら商人の番号、is・not なら事実の候補の番号 */
export type Testimony =
  | { kind: 'accuse' | 'honest' | 'is' | 'not'; x: number }
  /** 「俺以外の、どちらかが嘘つきだ」 */
  | { kind: 'others' }
  /** 黙っている。証言ではないので、嘘にも本当にもならない */
  | { kind: 'silent' }

export interface Case {
  liar: number
  /** 「〜は本当のことを言っているか」と聞かれる商人 */
  subject: number
  facts: Record<FactId, number>
  /** 選べる質問 */
  questions: QuestionId[]
}
export interface Answer {
  question: QuestionId
  /** 商人の番号の順 */
  testimonies: Testimony[]
}

const pick = <T,>(items: readonly T[], random: () => number) => items[Math.floor(random() * items.length)]

export function makeCase(random: () => number): Case {
  const roll = () => Math.floor(random() * 3)
  const skipped = pick(FACT_IDS, random)
  return {
    liar: roll(),
    subject: roll(),
    facts: { place: roll(), weather: roll(), cargo: roll() },
    questions: ['who', 'honest', ...FACT_IDS.filter((id) => id !== skipped)],
  }
}

/** 嘘つきが liar、聞かれた事実が fact だとしたら、この証言は本当か */
export function isTrue(testimony: Testimony, speaker: number, liar: number, fact: number): boolean {
  switch (testimony.kind) {
    case 'accuse':
      return liar === testimony.x
    case 'honest':
      return liar !== testimony.x
    case 'others':
      return liar !== speaker
    case 'is':
      return fact === testimony.x
    case 'not':
      return fact !== testimony.x
    case 'silent':
      return speaker !== liar
  }
}

/** この証言（speakers の分だけ）と矛盾しない嘘つきの候補 */
export const suspects = (testimonies: Testimony[], speakers = SPEAKERS) =>
  SPEAKERS.filter((liar) => [0, 1, 2].some((fact) => speakers.every((speaker) => isTrue(testimonies[speaker], speaker, liar, fact) === (speaker !== liar))))

/** これまでの答えすべてと矛盾しない候補 */
export const remaining = (answers: Answer[]) => answers.reduce((left, { testimonies }) => left.filter((id) => suspects(testimonies).includes(id)), SPEAKERS)

/** この質問に、その商人が言えること。本当か嘘かは問わない */
function options(question: QuestionId, speaker: number, subject: number): Testimony[] {
  const silent: Testimony = { kind: 'silent' }
  const others = SPEAKERS.filter((id) => id !== speaker)
  if (question === 'who') return [silent, { kind: 'others' }, ...others.flatMap((x): Testimony[] => [{ kind: 'accuse', x }, { kind: 'honest', x }])]
  if (question === 'honest') return speaker === subject ? [{ kind: 'honest', x: subject }] : [silent, { kind: 'accuse', x: subject }, { kind: 'honest', x: subject }]
  return [silent, ...SPEAKERS.flatMap((x): Testimony[] => [{ kind: 'is', x }, { kind: 'not', x }])]
}

/** 質問への3人の証言を決める */
export function testify({ liar, subject, facts }: Case, question: QuestionId, before: Answer[], streak: number, random: () => number): Answer {
  const fact = question === 'who' || question === 'honest' ? 0 : facts[question]
  const [a, b, c] = SPEAKERS.map((speaker) => options(question, speaker, subject).filter((testimony) => isTrue(testimony, speaker, liar, fact) === (speaker !== liar)))
  const left = remaining(before)
  let drafts = a.flatMap((x) => b.flatMap((y) => c.map((z) => [x, y, z])))
  drafts = drafts.filter((draft) => {
    const found = suspects(draft)
    return before.length ? left.filter((id) => found.includes(id)).length === 1 : found.length === 2
  })
  /** できればこうしたい、という好み。当てはまるものがなければ無視する */
  const prefer = (test: (draft: Testimony[]) => boolean) => {
    const liked = drafts.filter(test)
    if (liked.length) drafts = liked
  }
  // 2問目だけで答えが出ると、1問目が無駄になる
  prefer((draft) => suspects(draft).length > 1)
  const silent = (draft: Testimony[]) => draft.filter(({ kind }) => kind === 'silent').length
  prefer((draft) => (streak < HARD_FROM ? silent(draft) === 1 : silent(draft) === 0))
  return { question, testimonies: pick(drafts, random) }
}

/** 嘘つきではありえない商人について、証言がかみ合わなくなる最小の組を返す */
export function contradiction(answers: Answer[], id: number): { answer: Answer; speakers: number[] } | null {
  for (const speakers of [[0], [1], [2], [0, 1], [0, 2], [1, 2], SPEAKERS]) {
    const answer = answers.find(({ testimonies }) => !suspects(testimonies, speakers).includes(id))
    if (answer) return { answer, speakers }
  }
  return null
}

const letter = (id: number) => MERCHANTS[id].letter
export const questionText = (question: QuestionId, subject: number) =>
  question === 'who' ? '誰が怪しいと思う？' : question === 'honest' ? `${letter(subject)}は本当のことを言っているか？` : FACTS[question].question

/** 話し方は、商人ごとに変える */
export function speech(testimony: Testimony, speaker: number, question: QuestionId): string {
  switch (testimony.kind) {
    case 'silent':
      return ['……（目をそらした）', '……（口笛を吹いている）', '……（だまっている）'][speaker]
    case 'accuse':
      return [`${letter(testimony.x)}が嘘つきだ！`, `いや、${letter(testimony.x)}こそが偽物だ！`, `${letter(testimony.x)}が化け物さ。間違いない。`][speaker]
    case 'honest':
      if (testimony.x === speaker) return ['俺は正直者だ！', '当然だ、俺は本物だ！', '私は嘘などつかないよ。'][speaker]
      return [`${letter(testimony.x)}は正直者だぜ。`, `俺は${letter(testimony.x)}を信じるぜ。あいつは本物だ！`, `${letter(testimony.x)}は嘘をついていないよ。`][speaker]
    case 'others': {
      const names = SPEAKERS.filter((id) => id !== speaker).map(letter).join('か')
      return [`嘘つきは${names}のどっちかだぜ。`, `${names}、どっちかが偽物だ！`, `${names}のどちらかが化け物さ。`][speaker]
    }
    default: {
      const fact = FACTS[question as FactId]
      return fact[testimony.kind].replace('{v}', fact.values[testimony.x]) + ['ぜ。', '！', 'よ。'][speaker]
    }
  }
}
