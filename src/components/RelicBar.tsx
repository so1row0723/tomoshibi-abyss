import { RELICS } from '../data/relics'

import type { RelicActivation } from '../game/types'
import { RelicArt } from './Art'
import { RelicRarity } from './RelicInfo'
import { RichText } from './RichText'
import { Tooltip } from './Tooltip'

interface Props {
  relics: string[]
  /** ここでの at は、光り始める時刻（ミリ秒） */
  activations?: RelicActivation[]
}

/** 所持レリックの列。発動したものは、効果の数字が出るのと同時に光る。 */
export function RelicBar({ relics, activations = [] }: Props) {
  return (
    <div role="group" aria-label="所持レリック" className="relic-row">
      {relics.map((id) => (
        <Tooltip
          key={id}
          title={RELICS[id].name}
          note={<RelicRarity id={id} />}
          text={<RichText text={RELICS[id].description} />}
          className="relic-icon"
        >
          <RelicArt id={id} className="size-full" />
          {/* 発動のたびに key が変わり、光が最初から再生される */}
          {activations
            .filter(({ relicId }) => relicId === id)
            .map((activation) => (
              <span
                key={activation.id}
                aria-hidden
                data-relic-fired={id}
                className="relic-flash"
                style={{ animationDelay: `${activation.at}ms` }}
              >
                <RelicArt id={id} className="size-6" />
              </span>
            ))}
        </Tooltip>
      ))}
    </div>
  )
}
