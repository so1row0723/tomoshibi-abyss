import { useState } from 'react'
import { layersOf } from '../data/worlds'
import { actHere, currentNode, themeHere } from '../game/map'
import type { RelicActivation, RunState } from '../game/types'
import { Icon } from './Art'
import { DeckModal } from './DeckModal'
import { GuideModal } from './GuideModal'
import { RelicBar } from './RelicBar'
import { StarMark } from './Stars'
import { WorldBadge } from './World'

interface Props {
  run: RunState
  activations?: RelicActivation[]
  /** 戦闘中は、戦っている主人公のHPを渡す */
  hp?: number
  /** 戦闘中、指しているカードに払う金貨 */
  goldCost?: number
}

/**
 * 航海中のどの画面でも上に出る2段の見出し。1段目は左に場所、中央にHPと金貨、右に操作。
 * 2段目は所持レリックの列。狭い画面では、1段目の名前を省いて印と数字だけにする。
 */
const BUTTON =
  'relative grid size-9 shrink-0 cursor-pointer place-items-center rounded-full border border-mist/60 bg-abyss/85 text-xl font-bold text-foam transition-colors hover:border-lamp hover:text-lamp sm:size-10'

export function TopBar({ run, activations, hp = run.hp, goldCost = 0 }: Props) {
  const [open, setOpen] = useState<'deck' | 'guide' | null>(null)
  const node = currentNode(run)
  const theme = themeHere(run)
  const act = actHere(run)
  const layers = layersOf(run.worldType)
  const place = node ? theme.nodes[node.type].name : ''
  return (
    <>
      <header className="top-header text-sm text-mist">
        <div className="top-bar">
          <div className="top-group">
            <WorldBadge worldType={run.worldType} />
            <span className="top-stat tabular-nums" title={`${node ? theme.area(node.layer) : theme.entrance} ${place}`.trim()}>
              <b className="text-foam sm:hidden">
                {node ? node.layer + 1 : 0}/{layers}
              </b>
              <span className="hidden text-xs font-bold text-lamp sm:inline">第{act + 1}幕</span>
              <b className="hidden text-foam sm:inline">{node ? theme.area(node.layer) : theme.entrance}</b>
              {node && <span className="hidden text-xs sm:inline">/ {layers}</span>}
              {place && <span className="hidden xl:inline">{place}</span>}
            </span>
          </div>
          <div className="top-group">
            <span className="top-stat tabular-nums" aria-label={`HP ${hp} / ${run.maxHp}`}>
              <span className="text-xs font-bold">HP</span>
              <b className="crisp text-base text-coral">{hp}</b>
              <span className="text-xs">/ {run.maxHp}</span>
            </span>
            <span className="top-stat relative tabular-nums" aria-label={`金貨 ${run.gold}`}>
              {goldCost > 0 && (
                <span className="preview-tag gold-change crisp">{goldCost > run.gold ? `あと${goldCost - run.gold}G不足` : `−${goldCost}G`}</span>
              )}
              <Icon name="coin" className="size-5 text-lamp" />
              <span key={run.gold} className="crisp inline-block animate-bump text-base font-bold text-lamp">
                {run.gold}
              </span>
              <span className="hidden text-xs sm:inline">G</span>
            </span>
            {run.stars > 0 && (
              <span className="top-stat top-legacy tabular-nums" role="img" aria-label={`次の戦闘へ引き継ぐスター ${run.stars}`} title="『星界の継承』で、次の戦闘へ引き継ぐスター">
                <StarMark className="size-5" />
                <b className="crisp text-base text-[#ffe27a]">{run.stars}</b>
                <span className="hidden text-xs lg:inline">引き継ぎ</span>
              </span>
            )}
          </div>
          <div className="top-group justify-end">
            <button onClick={() => setOpen('deck')} aria-label={`デッキ一覧 ${run.deck.length}枚`} title="デッキ一覧" className={BUTTON}>
              <Icon name="deck" className="size-5" />
              <span className="absolute -right-1 -bottom-1 min-w-5 rounded-full bg-lamp px-1 text-center text-xs leading-4 font-black text-abyss tabular-nums">
                {run.deck.length}
              </span>
            </button>
            <button onClick={() => setOpen('guide')} aria-label="遊び方とルール" title="遊び方とルール" className={BUTTON}>
              ?
            </button>
          </div>
        </div>
        <RelicBar relics={run.relics} activations={activations} />
      </header>
      {open === 'deck' && <DeckModal deck={run.deck} onClose={() => setOpen(null)} />}
      {open === 'guide' && <GuideModal onClose={() => setOpen(null)} />}
    </>
  )
}
