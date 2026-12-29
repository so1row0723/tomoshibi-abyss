import { useEffect, useRef, useState } from 'react'
import { advanceRecords, EMPTY_RECORDS, parseRecords, type Records, unlockGhostShip, unlockSecret } from './game/records'
import type { GameState } from './game/types'

const STORAGE_KEY = 'tomoshibi-records'

/** 保存できない環境でも、ページを閉じるまでは覚えておく */
let latest = EMPTY_RECORDS

/** 今までの記録。航海の途中で開く図鑑からも読む */
export function loadRecords(): Records {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved !== null) latest = parseRecords(saved)
  } catch {
    // 読めないときは、覚えている値を使う
  }
  return latest
}

function save(records: Records) {
  latest = records
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records))
  } catch {
    // その場限りの記録にする
  }
}

/** ゲームの進行を見て戦績を更新し、localStorage に保存する。unlock は、条件を待たずに隠し役職や隠された世界を解放する。reset は、すべての記録を消す */
export function useRecords(state: GameState): { records: Records; unlock: (id: string) => void; callGhostShip: () => void; reset: () => void } {
  const [records, setRecords] = useState(loadRecords)
  const previous = useRef(state)
  useEffect(() => {
    const before = previous.current
    previous.current = state
    if (before === state) return
    // 別のタブの記録を消さないよう、書く直前に読み直す
    const saved = loadRecords()
    const next = advanceRecords(saved, before, state)
    if (next !== saved) save(next)
    if (next !== saved || state.phase === 'home') setRecords(next)
  }, [state])
  const change = (next: Records) => {
    save(next)
    setRecords(next)
  }
  const unlock = (id: string) => change(unlockSecret(loadRecords(), id))
  const callGhostShip = () => change(unlockGhostShip(loadRecords()))
  const reset = () => change(EMPTY_RECORDS)
  return { records, unlock, callGhostShip, reset }
}
