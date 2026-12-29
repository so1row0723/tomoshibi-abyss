import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { GameRoom } from '../components/GameRoom'
import { errorOf, fakeCount, GIVE_UP, LIE_GAP, nextTarget, planPranks, rankOf, VISIBLE } from './chicken'
import { type Answer, contradiction, isTrue, makeCase, MERCHANTS, type QuestionId, remaining, speech, suspects, testify } from './merchants'
import { improve, NO_SCORES, parseScores } from './scores'

/** 種から決まる乱数 */
const seeded = (seed: number) => () => {
  seed = (seed * 48271) % 2147483647
  return seed / 2147483647
}

describe('0.00秒のチキンレース', () => {
  it('画面に出る2けたの時間どうしで比べて、ランクを決める', () => {
    expect(errorOf(7004, 7000)).toBe(0)
    expect(errorOf(6890, 7000)).toBe(-11)
    const ranks = [[7000, 'SSS'], [7010, 'S'], [6900, 'S'], [7104, 'S'], [7110, 'A'], [6700, 'A'], [7310, 'B'], [6000, 'C'], [15_000, 'D']] as const
    for (const [elapsed, id] of ranks) expect([elapsed, rankOf(errorOf(elapsed, 7000)).id]).toEqual([elapsed, id])
  })
  it('目標は5.00〜12.00秒で、毎回変わる', () => {
    const random = seeded(7)
    let target = 7000
    const seen = new Set<number>()
    for (let i = 0; i < 400; i++) {
      const next = nextTarget(target, random)
      expect(next).not.toBe(target)
      seen.add((target = next))
    }
    expect([Math.min(...seen), Math.max(...seen)]).toEqual([5000, 12_000])
  })
  it('妨害は数字が隠れてから。目標の前に必ず「今だ！！」とうそをつき、本当の「今」には言わない', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const random = seeded(seed)
      const target = nextTarget(0, random)
      const pranks = planPranks(target, random)
      expect(pranks.every(({ at }) => at > VISIBLE && at < target + GIVE_UP)).toBe(true)
      const lies = pranks.filter(({ kind }) => kind === 'now')
      expect(lies.some(({ at }) => at < target)).toBe(true)
      expect(lies.every(({ at }) => Math.abs(at - target) >= LIE_GAP)).toBe(true)
      const [fake, ...more] = pranks.filter(({ kind }) => kind === 'fake')
      expect(more).toEqual([])
      expect(Math.abs(fake.rate - 1)).toBeGreaterThan(0.14)
      expect(fakeCount(fake, target, target + 60_000)).toBe(0)
      expect(new Set(pranks.map(({ kind }) => kind)).size).toBe(6)
    }
  })
})

describe('嘘つき海賊商人', () => {
  it('どの質問をどの順に選んでも、1問目で2人、2問目で必ず本物の嘘つき1人に絞れる', () => {
    const texts = new Set<string>()
    for (let seed = 1; seed <= 250; seed++) {
      const random = seeded(seed)
      const puzzle = makeCase(random)
      expect(puzzle.questions).toHaveLength(4)
      for (const first of puzzle.questions) {
        for (const second of puzzle.questions.filter((id) => id !== first)) {
          const one = testify(puzzle, first, [], seed % 5, random)
          const two = testify(puzzle, second, [one], seed % 5, random)
          expect(remaining([one])).toHaveLength(2)
          expect(remaining([one])).toContain(puzzle.liar)
          expect(remaining([one, two])).toEqual([puzzle.liar])
          for (const { question, testimonies } of [one, two]) {
            const fact = question === 'who' || question === 'honest' ? 0 : puzzle.facts[question]
            testimonies.forEach((testimony, speaker) => {
              // 嘘つきは必ず嘘、残りは必ず本当。黙っているのは証言に数えない
              if (testimony.kind !== 'silent') expect(isTrue(testimony, speaker, puzzle.liar, fact)).toBe(speaker !== puzzle.liar)
              texts.add(`${question} ${speech(testimony, speaker, question)}`)
            })
          }
          // 答え合わせで、残りの2人が嘘つきではありえない理由を必ず示せる
          for (const id of [0, 1, 2]) expect(contradiction([one, two], id) === null).toBe(id === puzzle.liar)
        }
      }
    }
    expect(texts.size).toBeGreaterThan(60)
    expect([...texts].filter((text) => /undefined|\{/.test(text))).toEqual([])
  })
  it('黙っていることは、誰の手がかりにもならない', () => {
    expect(suspects([{ kind: 'silent' }, { kind: 'silent' }, { kind: 'silent' }])).toEqual([0, 1, 2])
    const answer: Answer = { question: 'who' as QuestionId, testimonies: [{ kind: 'accuse', x: 1 }, { kind: 'silent' }, { kind: 'silent' }] }
    expect(remaining([answer]).map((id) => MERCHANTS[id].letter)).toEqual(['A', 'B'])
  })
})

describe('遊戯室', () => {
  it('4つのミニゲームが選べる', () => {
    const html = renderToStaticMarkup(createElement(GameRoom, { onClose: () => {} }))
    for (const name of ['深海の宅配便', '絶対押すなボタン', '0.00秒のチキンレース', '嘘つき海賊商人']) expect(html).toContain(name)
  })
  it('誤差は小さいほど、連勝は多いほど良い記録。誤差0も記録として残る', () => {
    const first = improve(NO_SCORES, { closest: 12, chickenStreak: 3, sleuth: 4 })
    expect(improve(first, { closest: 40, chickenStreak: 0, sleuth: 1 })).toEqual(first)
    const perfect = improve(first, { closest: 0 })
    expect(perfect.closest).toBe(0)
    expect(improve(perfect, { closest: 5 }).closest).toBe(0)
    expect(parseScores(JSON.stringify(perfect))).toEqual(perfect)
    expect(parseScores('{"delivery":800,"closest":-1,"sleuth":"x"}')).toEqual({ ...NO_SCORES, delivery: 800 })
  })
})
