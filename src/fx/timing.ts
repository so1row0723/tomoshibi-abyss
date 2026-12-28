/** 演出の時間。数字・揺れ・効果音が必ず同時に出るよう、全員がここを参照する。 */

/** 使ったカードが、中央でためる・飛び出しながら縮む・小さいまま敵のほうを回って山へ入る、それぞれの時間 */
export const CHARGE_MS = 120
export const SHRINK_MS = 80
export const SOAR_MS = 250
/** 連続攻撃などの1つごとの間隔 */
export const GAP_MS = 150
/** 攻撃の動きの長さと、振り始めてから当たるまで。当たる瞬間が数字や音とそろうように、先に振り始める */
export const ATTACK_MS = 190
export const WINDUP_MS = 85
/** 1手の始まりから、最初の1発が当たるまで。主人公は、カードが中央から飛び出すのと同時に振り始める */
export const FLY_MS = CHARGE_MS + WINDUP_MS
/** 構える動きと、のけぞる動き */
export const DEFEND_MS = 320
export const STAGGER_MS = 260
/** 敵が激しく揺れる時間 */
export const RATTLE_MS = 230

/** カードを1枚配る間隔と、1枚が山札から手札へ届くまで */
export const DEAL_MS = 60
export const DRAW_MS = 280
/** 使い切ったカードの火の粉が昇りきるまで */
export const BURN_MS = 320
/** 手札のカードが、中央で真っ二つに割れて散るまで */
export const TEAR_MS = 640
/** 奪ったアイコンや投げつけたレリックが、飛んでいる時間 */
export const SNATCH_MS = 460
/** スタンプを叩きつけてから消えるまで */
export const STAMP_MS = 760
/** ハサミが数字を挟んでから、割れた数字が散るまで */
export const SLICE_MS = 900
/** ハサミで切ってから、使い切りの山が震えるまでと、震える長さ。切った音と重ならないよう、少し遅らせる */
export const STRAY_AFTER_MS = 420
export const STRAY_MS = 340
/** ターンの終わりに、手札1枚が捨て札へ吸い込まれる時間 */
export const SWEEP_MS = 260
/** ターン終了から敵が動くまで。手札の回収が必ず先に終わる長さにする */
export const ENEMY_DELAY_MS = 800
/** ターンの終わりの砲台などが、最後に当たってから敵が動くまで */
export const LOOK_MS = 450
/** とどめの演出を見せてから結果画面に移るまで */
export const FINISH_MS = 1300
/** 破滅で即死した敵から、魂が吸い取られる長さ */
export const REAP_MS = 1150
/** 相棒の巨腕が、突き出して戻るまで */
export const THRUST_MS = 380
/** 敵の最後の1発が届いてから、カードを使えるようになるまで */
export const HIT_SETTLE_MS = 180
/** 主人公が倒れてから結果画面に移るまでと、移ってから幕が引くまで */
export const DEFEAT_MS = 1800
export const DEFEAT_FADE_MS = 900

/** 宝箱が揺れてから、ふたが開き始めるまで */
export const CHEST_OPEN_MS = 700
/** タイトルの扉が開ききって家に入るまで */
export const DOOR_OPEN_MS = 900
/** 異世界ゲートの渦に吸い込まれるまで */
export const WARP_MS = 1000
/** 幕の初めの章タイトルが出ている時間 */
export const ACT_TITLE_MS = 2800
/** 天空の神殿への転移。光が満ちてから戦闘に入るまでと、入ってから光が引くまで */
export const ASCEND_MS = 1500
export const ASCEND_FADE_MS = 900

/** 超必殺技のカットインが、爆発して消え始めるまでと、そのあとに続く演出を遅らせる長さ */
export const SOUL_BURST_MS = 1700
export const SOUL_LEAD_MS = 1550

export const impactDelay = (index: number) => FLY_MS + index * GAP_MS
/** 攻撃などの演出が終わってからカードを配る。beats は、その手で起きたことの拍数 */
export const dealDelay = (beats: number, index: number) => beats * GAP_MS + index * DEAL_MS

/** 回収するとき、左から index 番目のカードが動き始めるまで。枚数が多いほど間隔を詰める */
export const sweepDelay = (count: number, index: number) => index * Math.min(50, 320 / count)

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
