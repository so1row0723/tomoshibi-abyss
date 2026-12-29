import { describe, expect, it } from 'vitest'
import { CARDS } from '../data/cards'
import { ROLE_LIST } from '../data/roles'
import { advanceBarrage, type Barrage, startBarrage, SURVIVE } from './barrage'
import { QUIZ_ROUNDS, QUIZZES } from './quiz'

/** 決まった種から、いつも同じ乱数を出す */
const seeded = (seed: number) => () => {
  seed = (seed * 48271) % 2147483647
  return seed / 2147483647
}
const DT = 1 / 60
/** 人の手でも楽に出せる速さ（ピクセル毎秒） */
const HAND = 260
const WAYS = [{ x: 0, y: 0 }, ...Array.from({ length: 8 }, (_, i) => ({ x: Math.cos((i * Math.PI) / 4), y: Math.sin((i * Math.PI) / 4) }))]

/** 0.7秒先まで試して、いちばん長く無事な向きへ動く自動操縦 */
function dodge(width: number, height: number, seed: number) {
  const state = startBarrage(width, height, { x: width / 2, y: height - 24 }, seeded(seed * 7919))
  const step = (target: Barrage, way: { x: number; y: number }, speed = HAND) => advanceBarrage(target, { x: target.you.x + way.x * speed * DT, y: target.you.y + way.y * speed * DT }, DT)
  for (let turn = 0; turn < 400; turn++) {
    const worth = (way: { x: number; y: number }) => {
      const trial: Barrage = { ...state, shots: state.shots.map((shot) => ({ ...shot })), nextRing: Infinity, nextHunter: Infinity }
      let safe = 0
      while (safe < 42 && step(trial, way, safe < 12 ? HAND : 0) !== 'hit') safe++
      const near = Math.min(90, ...trial.shots.map(({ x, y }) => Math.hypot(x - trial.you.x, y - trial.you.y)))
      return safe * 100 + near - Math.abs(Math.hypot(trial.you.x - width / 2, trial.you.y - height / 2) - 125) * 0.3
    }
    const { way } = WAYS.map((way) => ({ way, value: worth(way) })).reduce((a, b) => (b.value > a.value ? b : a))
    for (let i = 0; i < 4; i++) {
      const result = step(state, way)
      if (result !== 'on') return result === 'hit' ? state.killer : result
    }
  }
}

describe('弾幕サバイバル', () => {
  it.each([
    [650, 346],
    [290, 346],
    [290, 280],
  ])('広さが%i×%iでも、上手によければ耐えきれる', (width, height) => {
    const results = Array.from({ length: 12 }, (_, i) => dodge(width, height, i + 1))
    expect([results.filter((result) => result === 'clear').length >= 10, results]).toEqual([true, results])
  })
  it('じっとしているだけでは、耐えきれない', () => {
    for (let seed = 1; seed <= 30; seed++) {
      const at = [{ x: 60, y: 60 }, { x: 0, y: 0 }, { x: 650, y: 346 }][seed % 3]
      const state = startBarrage(650, 346, at, seeded(seed * 7919))
      let result = 'on'
      while (result === 'on') result = advanceBarrage(state, at, DT)
      expect([seed, result]).toEqual([seed, 'hit'])
      expect(state.time).toBeLessThan(SURVIVE)
    }
  })
  it('撃つ前の警告の間は当たらず、始まってから中央に触れるか、レーザーを飛び越えるとアウト', () => {
    const state = startBarrage(600, 340, { x: 300, y: 170 }, () => 0)
    expect(advanceBarrage(state, { x: 300, y: 170 }, 0.5)).toBe('on')
    expect(advanceBarrage({ ...state, time: 0 }, { x: 300, y: 170 }, DT)).toBe('hit')
    const jump = { ...startBarrage(600, 340, { x: 550, y: 60 }, () => 0), time: 0.1, nextRing: 9, nextHunter: 9 }
    expect(advanceBarrage(jump, { x: 550, y: 280 }, DT)).toBe('hit')
    expect(jump.killer).toBe('laser')
  })
})

describe('5問連続クイズ', () => {
  it('10問以上から5問出て、どの問題も選択肢は重ならない4つ', () => {
    expect(QUIZ_ROUNDS).toBe(5)
    expect(QUIZZES.length).toBeGreaterThanOrEqual(10)
    expect(new Set(QUIZZES.map(({ text }) => text)).size).toBe(QUIZZES.length)
    for (const { text, answer, wrong } of QUIZZES) expect([text, new Set([answer, ...wrong]).size]).toEqual([text, 4])
  })
  it('答えは、今のゲームの中身と合っている', () => {
    const find = (part: string) => QUIZZES.find(({ text }) => text.includes(part))!.answer
    expect(find('工作')).toBe('30G')
    expect(find('何階層')).toBe('50階層')
    expect(find('全部でいくつ')).toBe(`${ROLE_LIST.length}役職`)
    expect(find('手札に加える')).toBe(CARDS['light-knife'].name)
  })
})
