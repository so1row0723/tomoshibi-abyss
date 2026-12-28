import { RARITIES } from '../data/rarities'
import { RELICS } from '../data/relics'
import { RichText } from './RichText'

export function RelicRarity({ id }: { id: string }) {
  const { rarity, boss } = RELICS[id]
  if (boss) return <span className="boss-relic-name">👑 ボスレリック</span>
  return (
    <span className={`rarity-${rarity}`}>
      <span className="card-rarity">{RARITIES[rarity].name}</span>
    </span>
  )
}

/** レリックの名前・レアリティ・効果の3段。暗い板の上で使う */
export function RelicInfo({ id }: { id: string }) {
  return (
    <>
      <span className="block font-display text-lg leading-7 font-bold text-lamp">{RELICS[id].name}</span>
      <span className="block text-xs leading-5 font-bold">
        <RelicRarity id={id} />
      </span>
      <span className="mt-1 block text-base leading-7 text-white">
        <RichText text={RELICS[id].description} />
      </span>
    </>
  )
}
