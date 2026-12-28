import type { StatusId } from '../game/types'

interface StatusLook {
  /** 枠と光の明るい側と暗い側 */
  bright: string
  deep: string
  /** 暗い板の上で読む、キーワードの文字の色 */
  text: string
}

/** カードに出す状態異常の色。動く模様は card-status.css の .card-fx-* にある */
export const STATUS_LOOKS: Record<StatusId, StatusLook> = {
  poison: { bright: '#2fe08a', deep: '#7a2fc0', text: '#66f5a4' },
  vulnerable: { bright: '#f0173f', deep: '#ff8a2b', text: '#ff7d92' },
  weak: { bright: '#9be4ff', deep: '#3d3fb8', text: '#9ff0ff' },
  strength: { bright: '#ffd84a', deep: '#ff7a00', text: '#ffd75e' },
  doom: { bright: '#b9c0d6', deep: '#3a2a55', text: '#d5d9ea' },
  curse: { bright: '#c79bf2', deep: '#4a1f7a', text: '#d3adf7' },
  ruin: { bright: '#b44dff', deep: '#12041f', text: '#e08cff' },
}

/** 枠・背景・光が使う色を CSS 変数で渡す。2種類以上なら、それぞれの明るい色をつないだ枠になる */
export function lookVariables(ids: StatusId[]): Record<string, string> {
  const looks = ids.map((id) => STATUS_LOOKS[id])
  const [first] = looks
  const last = looks[looks.length - 1]
  const stops =
    looks.length === 1
      ? [first.bright, first.deep, first.bright]
      : // 色が混ざって濁らないよう、それぞれの色だけの部分を残す
        looks.flatMap(({ bright }, i) => {
          const at = (i / (looks.length - 1)) * 100
          return [`${bright} ${Math.max(0, at - 32)}%`, `${bright} ${Math.min(100, at + 32)}%`]
        })
  return {
    '--edge': `linear-gradient(135deg, ${stops.join(', ')})`,
    '--glow-a': first.bright,
    '--glow-b': looks.length === 1 ? first.deep : last.bright,
  }
}
