/** スタンプを押せる数字や、奪えるアイコンが、画面のどこにあるか。 */

import type { StampTarget } from '../game/types'

const unitAt = (unit: 'player' | number) => (unit === 'player' ? '.battle-player' : `[data-enemy="${unit}"]`)

function selectorOf(target: StampTarget): string {
  switch (target.kind) {
    case 'card':
      return `.battle-hand [data-uid="${target.uid}"] ${target.part === 'cost' ? '.card-cost' : '.card-effect'}`
    case 'intent':
      return `${unitAt(target.enemy)} [data-at="${target.at}"]`
    case 'status':
      return `${unitAt(target.unit)} [data-mark="${target.status}"]`
    case 'exhaust':
      return '[data-pile="exhaust"] .pile-count'
    case 'energy':
      return '.energy-orb'
    case 'hp':
      return `${unitAt(target.unit)} .hp-bar`
    case 'block':
      return `${unitAt(target.unit)} [data-mark="block"]`
    case 'icon':
      return `${unitAt(target.unit)} [data-mark="${target.mark}"]`
  }
}

export const spotElement = (target: StampTarget) => document.querySelector<HTMLElement>(selectorOf(target))
