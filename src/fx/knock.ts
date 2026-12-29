import { useRef } from 'react'

/** この回数だけ続けて押すと、条件を満たさなくても解放する（開発者の動作確認用） */
const SECRET_CLICKS = 5
/** 次に押すまでの間がこれ（ミリ秒）より空いたら、数え直す */
const CLICK_GAP = 1500

/** 続けて何度も押されたら、unlock を呼ぶ */
export function useKnock(unlock: () => void) {
  const clicks = useRef({ count: 0, at: -Infinity })
  return ({ timeStamp }: { timeStamp: number }) => {
    const { count, at } = clicks.current
    clicks.current = { count: timeStamp - at < CLICK_GAP ? count + 1 : 1, at: timeStamp }
    if (clicks.current.count === SECRET_CLICKS) unlock()
  }
}
