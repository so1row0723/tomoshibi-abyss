import { useState } from 'react'
import { BOSS_IDS, ENCOUNTERS } from '../data/enemies'
import { LAYER_METERS, LAYERS } from '../data/voyage'
import { layersOf, WORLD_LIST } from '../data/worlds'
import { clearedRoles, clearProgress, collection, isWorldLocked, openRoles, openWorlds, type Records, totalBossKills } from '../game/records'
import { Crown, isCleared } from './Crown'
import { EnemyArt } from './EnemyArt'
import { Modal } from './Modal'
import { WORLD_COLOR, WorldEmblem } from './World'
import { WorldMedal } from './WorldMedal'

/** すべての記録を消すボタン。元に戻せないので、もう一度たずねてから消す */
function ResetRecords({ onReset }: { onReset: () => void }) {
  const [step, setStep] = useState<'idle' | 'asking' | 'done'>('idle')
  if (step === 'done') {
    return (
      <p role="status" className="mt-6 text-center font-bold text-lamp">
        進行をリセットしました。
      </p>
    )
  }
  if (step === 'idle') {
    return (
      <div className="mt-6 text-center">
        <button type="button" onClick={() => setStep('asking')} className="cursor-pointer rounded-md border border-[#e9cfa6]/60 px-4 py-2 text-sm font-bold text-[#e9cfa6] hover:bg-black/30">
          進行をリセット
        </button>
      </div>
    )
  }
  return (
    <div role="alertdialog" aria-label="進行のリセットの確認" className="mt-6 rounded-lg border-2 border-coral bg-black/50 px-4 py-4 text-center">
      <p className="font-bold">本当に、最初からやり直しますか？</p>
      <p className="mt-1 text-sm text-[#e9cfa6]">戦績、制覇の王冠とバッジ、図鑑、解放した役職と世界、ミニゲームのハイスコアが、すべて消えます。元には戻せません。</p>
      {/* 続けて押しても消えないよう、最初のボタンの真下には「やめる」を置く */}
      <div className="mt-4 flex flex-col items-center gap-3">
        <button type="button" autoFocus onClick={() => setStep('idle')} className="w-56 cursor-pointer rounded-md bg-lamp px-4 py-2 font-bold text-abyss">
          やめる
        </button>
        <button
          type="button"
          onClick={() => {
            onReset()
            setStep('done')
          }}
          className="w-56 cursor-pointer rounded-md bg-[#a3123f] px-4 py-2 font-bold text-white hover:bg-[#c21a50]"
        >
          すべて消してやり直す
        </button>
      </div>
    </div>
  )
}

export function RecordsModal({ records, onReset, onClose }: { records: Records; onReset?: () => void; onClose: () => void }) {
  const { voyages, battlesWon, deepest, bossKills } = records
  const { done, total } = clearProgress(records)
  const worlds = openWorlds(records)
  const { cards, relics, percent } = collection(records)
  const stats = [
    { label: '冒険回数', value: `${voyages}回`, note: '' },
    { label: 'ボス撃破数', value: `${totalBossKills(records)}体`, note: '' },
    {
      label: '最大到達深度',
      value: deepest > 0 ? `${deepest * LAYER_METERS}m` : '未出航',
      note: deepest > 0 ? `第${deepest}階層 / ${deepest > LAYERS ? layersOf('odyssey') : LAYERS}` : '',
    },
    { label: '勝った戦闘', value: `${battlesWon}回`, note: '' },
    { label: '制覇した組み合わせ', value: `${done} / ${total}`, note: '' },
    { label: '図鑑達成率', value: `${percent}%`, note: `${cards.have + relics.have} / ${cards.total + relics.total}種` },
  ]
  return (
    <Modal title="これまでの戦績" className="modal-wood w-[min(40rem,94vw)]" onClose={onClose}>
      <div className="overflow-y-auto px-5 pb-6">
        <dl className="grid grid-cols-2 gap-3">
          {stats.map(({ label, value, note }) => (
            <div key={label} className="rounded-lg bg-black/30 px-4 py-3">
              <dt className="text-sm text-[#e9cfa6]">{label}</dt>
              <dd className="text-2xl font-bold text-lamp tabular-nums">
                {value} <span className="text-sm font-normal text-[#e9cfa6]">{note}</span>
              </dd>
            </div>
          ))}
        </dl>
        <h3 className="mt-6 mb-2 font-display text-lg font-bold">制覇の王冠</h3>
        <table className="clear-table rounded-lg bg-black/30">
          <thead>
            <tr>
              <th scope="col">役職</th>
              {worlds.map(({ id, name, short }) => (
                <th key={id} scope="col" title={name} className={WORLD_COLOR[id]}>
                  <WorldEmblem id={id} className="mx-auto size-5" />
                  {short}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {openRoles(records).map((role) => (
              <tr key={role.id}>
                <th scope="row">{role.name}</th>
                {worlds.map((world) => {
                  const lit = isCleared(records, role.id, world.id)
                  return (
                    <td key={world.id}>
                      <span role="img" aria-label={lit ? '制覇済み' : '未制覇'}>
                        <Crown lit={lit} className="text-[#ffd34d]" />
                      </span>
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
        <h3 className="mt-6 mb-2 font-display text-lg font-bold">特別なバッジとトロフィー</h3>
        <ul className="space-y-3">
          {WORLD_LIST.flatMap(({ id, name, badge, secret }) => {
            if (!badge) return []
            const winners = clearedRoles(records, id)
            const lit = winners.length > 0
            const hidden = isWorldLocked(records, id)
            return (
              <li key={id} className="flex items-center gap-4 rounded-lg bg-black/30 px-4 py-3" data-badge={lit ? 'earned' : 'locked'}>
                <WorldMedal world={id} lit={lit} />
                <span>
                  <b className={`block ${lit ? 'text-lamp' : 'text-[#e9cfa6]'}`}>{hidden ? '🔒 ？？？' : `${badge.mark} ${badge.name}`}</b>
                  <span className="text-sm text-[#e9cfa6]">{lit ? `獲得済み：${winners.map((role) => role.name).join('、')}` : hidden ? `（${secret!.lock}）` : `「${name}」を制覇すると付く`}</span>
                </span>
              </li>
            )
          })}
        </ul>
        <h3 className="mt-6 mb-2 font-display text-lg font-bold">討ち取った大ボス</h3>
        <ul className="grid grid-cols-2 gap-3 text-center sm:grid-cols-3">
          {BOSS_IDS.map((id) => {
            const kills = bossKills[id] ?? 0
            return (
              <li key={id} className="rounded-lg bg-black/30 px-3 py-3">
                <EnemyArt id={id} className={`mx-auto h-28 max-w-full ${kills > 0 ? '' : 'opacity-60 brightness-0'}`} />
                <span className="mt-1 block text-sm font-bold">{kills > 0 ? ENCOUNTERS[id].name : '？？？'}</span>
                <span className="text-sm text-[#e9cfa6]">{kills > 0 ? `${kills}回撃破` : 'まだ倒していない'}</span>
              </li>
            )
          })}
        </ul>
        <p className="mt-5 text-xs text-[#e9cfa6]">
          記録はこのブラウザに保存されます。ブラウザのデータを消すと、記録も消えます。
        </p>
        {onReset && <ResetRecords onReset={onReset} />}
      </div>
    </Modal>
  )
}
