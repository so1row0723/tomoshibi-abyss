/** 効果音。音声ファイルは使わず、すべて Web Audio API で合成する。 */

const STORAGE_KEY = 'tomoshibi-muted'
/** 音量を細かく選べた頃の設定。効果音をオフにしていた人には、オフのまま引き継ぐ */
const OLD_KEY = 'tomoshibi-sound'
const VOLUME = 0.5

let ctx: AudioContext | null = null
let master: GainNode
let noiseBuffer: AudioBuffer
let muted = readMuted()

function readMuted() {
  try {
    const old = localStorage.getItem(OLD_KEY)
    if (old) {
      const se = JSON.parse(old)?.se
      localStorage.setItem(STORAGE_KEY, se?.on === false || se?.level === 0 ? '1' : '0')
      localStorage.removeItem(OLD_KEY)
    }
    return localStorage.getItem(STORAGE_KEY) === '1'
  } catch {
    return false
  }
}

export const isMuted = () => muted

export function setMuted(value: boolean) {
  muted = value
  // 鳴っている途中の音もすぐ止める
  if (ctx) master.gain.setTargetAtTime(value ? 0 : VOLUME, ctx.currentTime, 0.01)
  try {
    localStorage.setItem(STORAGE_KEY, value ? '1' : '0')
  } catch {
    // 保存できない環境では、その場限りの設定にする
  }
}

/** ブラウザの制限で、最初のクリック以降に初めて作る。 */
function audio(): AudioContext {
  if (!ctx) {
    ctx = new AudioContext()
    master = ctx.createGain()
    master.gain.value = VOLUME
    // 連続ヒットで音が重なっても割れないようにする
    const limiter = ctx.createDynamicsCompressor()
    master.connect(limiter).connect(ctx.destination)

    noiseBuffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
    const data = noiseBuffer.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  }
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

interface Shape {
  /** 秒 */
  at?: number
  length: number
  gain: number
}

/** 一瞬で立ち上がり、なめらかに消える音量 */
function envelope(ac: AudioContext, start: number, { length, gain }: Shape) {
  const node = ac.createGain()
  node.gain.setValueAtTime(0.0001, start)
  node.gain.exponentialRampToValueAtTime(gain, start + 0.005)
  node.gain.exponentialRampToValueAtTime(0.0001, start + length)
  node.connect(master)
  return node
}

function tone(type: OscillatorType, from: number, to: number, shape: Shape) {
  const ac = audio()
  const start = ac.currentTime + (shape.at ?? 0)
  const osc = ac.createOscillator()
  osc.type = type
  osc.frequency.setValueAtTime(from, start)
  osc.frequency.exponentialRampToValueAtTime(to, start + shape.length)
  osc.connect(envelope(ac, start, shape))
  osc.start(start)
  osc.stop(start + shape.length)
}

function noise(filter: BiquadFilterType, from: number, to: number, shape: Shape) {
  const ac = audio()
  const start = ac.currentTime + (shape.at ?? 0)
  const source = ac.createBufferSource()
  source.buffer = noiseBuffer
  const biquad = ac.createBiquadFilter()
  biquad.type = filter
  biquad.frequency.setValueAtTime(from, start)
  biquad.frequency.exponentialRampToValueAtTime(to, start + shape.length)
  source.connect(biquad).connect(envelope(ac, start, shape))
  source.start(start, Math.random() * 0.5, shape.length)
}

/** 声のような音。のこぎり波を、母音の響き2つに通す。mouth は [秒, 1つめの響き, 2つめの響き]（Hz） */
function voice(from: number, to: number, length: number, mouth: [number, number, number][]) {
  const ac = audio()
  const start = ac.currentTime
  const osc = ac.createOscillator()
  osc.type = 'sawtooth'
  osc.frequency.setValueAtTime(from, start)
  osc.frequency.linearRampToValueAtTime(to, start + length)
  const volume = ac.createGain()
  volume.gain.setValueAtTime(0.0001, start)
  volume.gain.linearRampToValueAtTime(0.9, start + 0.03)
  volume.gain.setValueAtTime(0.9, start + length * 0.75)
  volume.gain.linearRampToValueAtTime(0.0001, start + length)
  volume.connect(master)
  for (const formant of [1, 2] as const) {
    const filter = ac.createBiquadFilter()
    filter.type = 'bandpass'
    filter.Q.value = 7
    mouth.forEach((shape, i) => filter.frequency[i ? 'linearRampToValueAtTime' : 'setValueAtTime'](shape[formant], start + shape[0]))
    osc.connect(filter).connect(volume)
  }
  osc.start(start)
  osc.stop(start + length)
}

/** 息の足りないおもちゃのラッパ。軽い音で、しぼみながら音程がへなへなと下がる。wobble は震えの幅（Hz） */
function horn(from: number, to: number, wobble: number, { at = 0, length, gain }: Shape) {
  const ac = audio()
  const start = ac.currentTime + at
  const end = start + length
  const volume = ac.createGain()
  volume.gain.setValueAtTime(0.0001, start)
  volume.gain.linearRampToValueAtTime(gain, start + 0.015)
  volume.gain.linearRampToValueAtTime(gain * 0.55, start + length * 0.6)
  volume.gain.linearRampToValueAtTime(0.0001, end)
  volume.connect(master)
  // 震えは、終わりに近づくほど大きくなる
  const shake = ac.createOscillator()
  const depth = ac.createGain()
  shake.frequency.value = 11
  depth.gain.setValueAtTime(0, start)
  depth.gain.linearRampToValueAtTime(wobble, end)
  shake.connect(depth)
  shake.start(start)
  shake.stop(end)
  for (const [type, level] of [['triangle', 1], ['square', 0.16]] as const) {
    const osc = ac.createOscillator()
    const mix = ac.createGain()
    mix.gain.value = level
    osc.type = type
    osc.frequency.setValueAtTime(from * 0.85, start)
    osc.frequency.linearRampToValueAtTime(from, start + 0.03)
    osc.frequency.setValueAtTime(from, start + length * 0.3)
    osc.frequency.exponentialRampToValueAtTime(to, end)
    depth.connect(osc.frequency)
    osc.connect(mix).connect(volume)
    osc.start(start)
    osc.stop(end)
  }
}

/** at はすべて「今から何秒後に鳴らすか」 */
const sounds = {
  click() {
    tone('triangle', 720, 420, { length: 0.06, gain: 0.25 })
  },
  draw(at: number) {
    noise('bandpass', 1600, 4800, { at, length: 0.08, gain: 0.4 })
  },
  play() {
    noise('bandpass', 700, 3200, { length: 0.17, gain: 0.45 })
  },
  /** ダメージが大きいほど重く、長くなる */
  hit(at: number, amount: number) {
    const power = Math.min(1, amount / 20)
    noise('lowpass', 2600 + power * 2000, 180, { at, length: 0.14 + power * 0.14, gain: 0.55 + power * 0.35 })
    tone('sine', 190 - power * 50, 42, { at, length: 0.2 + power * 0.2, gain: 0.8 })
    tone('square', 320, 70, { at, length: 0.07, gain: 0.16 })
  },
  /** 主人公の被弾。敵に当てた音より低く、腹に響く衝撃にする */
  hurt(at: number, amount: number) {
    const power = Math.min(1, amount / 20)
    tone('sine', 105 - power * 25, 26, { at, length: 0.42 + power * 0.25, gain: 1 })
    tone('triangle', 210, 48, { at, length: 0.16, gain: 0.55 })
    noise('lowpass', 1100 + power * 900, 70, { at, length: 0.26 + power * 0.18, gain: 0.95 })
    noise('bandpass', 2600, 700, { at, length: 0.05, gain: 0.5 })
  },
  /** 海での敗北。ボコボコと泡が湧き、低くうなりながら沈む */
  drown(at: number) {
    for (let i = 0; i < 26; i++) {
      // 泡の音は、短い間に音程が上がると水らしく聞こえる
      const freq = 95 + ((i * 47) % 170)
      tone('sine', freq, freq * 2.6, { at: at + i * 0.062 + (i % 3) * 0.018, length: 0.1 + (i % 4) * 0.02, gain: 0.42 - i * 0.009 })
    }
    noise('lowpass', 1300, 90, { at, length: 1.8, gain: 0.5 })
    tone('sine', 88, 27, { at, length: 1.9, gain: 0.6 })
  },
  /** ダンジョンでの敗北。3度斬られ、火が吹き消える */
  snuff(at: number) {
    ;[0, 0.2, 0.43].forEach((after) => {
      noise('bandpass', 5200, 900, { at: at + after, length: 0.2, gain: 0.6 })
      tone('sawtooth', 900, 140, { at: at + after, length: 0.12, gain: 0.1 })
    })
    noise('lowpass', 1800, 110, { at: at + 0.7, length: 1, gain: 0.5 })
    tone('sine', 70, 30, { at: at + 0.6, length: 1.1, gain: 0.6 })
  },
  /** ファンタジー世界での敗北。光の粒が、高い音から順にほどけていく */
  scatter(at: number) {
    ;[2637, 2349, 2093, 1760, 1568, 1319, 1175, 1047, 880].forEach((freq, i) => {
      tone('sine', freq, freq * 0.98, { at: at + i * 0.15, length: 0.6, gain: 0.15 })
    })
    for (const freq of [262, 330, 392]) tone('sine', freq, freq * 0.94, { at, length: 1.8, gain: 0.14 })
    noise('highpass', 7000, 2500, { at, length: 1.7, gain: 0.08 })
  },
  /** 世紀末での敗北。鉄骨が崩れ、砂嵐に呑まれる */
  bury(at: number) {
    ;[0, 0.22, 0.5].forEach((after, i) => {
      tone('sawtooth', 170 - i * 30, 45, { at: at + after, length: 0.4, gain: 0.16 })
      noise('lowpass', 1500, 120, { at: at + after, length: 0.4, gain: 0.6 })
    })
    noise('bandpass', 420, 1500, { at: at + 0.3, length: 0.9, gain: 0.5 })
    noise('bandpass', 1500, 260, { at: at + 0.95, length: 1, gain: 0.45 })
    tone('sine', 62, 27, { at, length: 1.9, gain: 0.6 })
  },
  /** 倍音をずらして金属らしい「キンッ」にする */
  guard(at: number) {
    for (const [freq, gain] of [[2150, 0.3], [3270, 0.2], [4790, 0.12], [6130, 0.07]]) {
      tone('sine', freq, freq * 0.992, { at, length: 0.5, gain })
    }
    noise('highpass', 5000, 7000, { at, length: 0.04, gain: 0.35 })
  },
  /** 泡が弾けるような、上がる短い音の連なり */
  poison(at: number) {
    ;[190, 260, 230].forEach((freq, i) => {
      tone('sine', freq, freq * 2.4, { at: at + i * 0.06, length: 0.09, gain: 0.45 })
    })
  },
  heal(at: number) {
    ;[440, 554, 659].forEach((freq, i) => tone('sine', freq, freq, { at: at + i * 0.07, length: 0.3, gain: 0.22 }))
  },
  /** レリックの発動。小さな鈴の音 */
  relic(at: number) {
    tone('sine', 1568, 1568, { at, length: 0.35, gain: 0.14 })
    tone('sine', 2349, 2349, { at: at + 0.05, length: 0.4, gain: 0.1 })
  },
  block(at: number) {
    tone('triangle', 280, 560, { at, length: 0.16, gain: 0.35 })
  },
  buff(at: number) {
    tone('triangle', 440, 660, { at, length: 0.14, gain: 0.25 })
    tone('triangle', 660, 990, { at: at + 0.08, length: 0.2, gain: 0.25 })
  },
  /** 星屑スター。澄んだ鈴が、きらきらと駆け上がる */
  star(at: number) {
    ;[1568, 2093, 2637, 3136, 4186].forEach((freq, i) => {
      tone('sine', freq, freq, { at: at + i * 0.055, length: 0.45, gain: 0.13 })
      tone('triangle', freq * 1.5, freq * 1.5, { at: at + i * 0.055 + 0.02, length: 0.16, gain: 0.03 })
    })
    noise('highpass', 7000, 11000, { at, length: 0.35, gain: 0.05 })
  },
  /** 聖剣の鍛造。槌を2度打ち、刃が澄んだ音で鳴る */
  forge(at: number) {
    ;[0, 0.17].forEach((after) => {
      for (const [freq, gain] of [[830, 0.22], [1390, 0.16], [2230, 0.12], [3610, 0.07]]) {
        tone('sine', freq, freq * 0.99, { at: at + after, length: 0.32, gain })
      }
      noise('bandpass', 3200, 1500, { at: at + after, length: 0.06, gain: 0.5 })
    })
    tone('sine', 2637, 2640, { at: at + 0.34, length: 0.9, gain: 0.13 })
    tone('sine', 3951, 3955, { at: at + 0.38, length: 0.8, gain: 0.07 })
  },
  /** 刃の研磨。砥石を一度すべらせ、鋭い「キンッ」を長く響かせる */
  whet(at: number) {
    noise('bandpass', 3000, 9000, { at, length: 0.09, gain: 0.4 })
    const ring = at + 0.08
    for (const [freq, gain, length] of [[3140, 0.3, 0.9], [4710, 0.2, 0.7], [6890, 0.13, 0.5], [9250, 0.07, 0.3]]) {
      tone('sine', freq, freq * 0.997, { at: ring, length, gain })
    }
    noise('highpass', 7000, 10000, { at: ring, length: 0.03, gain: 0.5 })
  },
  /** 亡霊の召喚。冷たい風の中から、低い声が立ち上がる */
  summon(at: number) {
    noise('bandpass', 350, 1500, { at, length: 0.6, gain: 0.22 })
    tone('sine', 98, 294, { at, length: 0.6, gain: 0.3 })
    tone('triangle', 147, 440, { at: at + 0.06, length: 0.55, gain: 0.12 })
    tone('sine', 880, 1175, { at: at + 0.22, length: 0.5, gain: 0.06 })
  },
  /** 破滅の即死。弔いの鐘が鳴り、魂が悲鳴を上げて吸い上げられる */
  reap(at: number) {
    for (const [freq, gain] of [[65, 0.5], [131, 0.3], [156, 0.2], [311, 0.12], [466, 0.08]]) {
      tone('sine', freq, freq * 0.97, { at, length: 1.3, gain })
    }
    noise('bandpass', 400, 4200, { at: at + 0.15, length: 0.7, gain: 0.28 })
    tone('sawtooth', 880, 185, { at: at + 0.08, length: 0.5, gain: 0.08 })
    tone('sine', 370, 1760, { at: at + 0.3, length: 0.6, gain: 0.14 })
  },
  /** 道化師の仕掛け。おどけた音階が跳ね上がり、紙吹雪が弾ける */
  trick(at: number) {
    ;[659, 988, 831, 1319].forEach((freq, i) => {
      tone('square', freq, freq * 1.02, { at: at + i * 0.055, length: 0.09, gain: 0.06 })
      tone('triangle', freq, freq * 1.02, { at: at + i * 0.055, length: 0.16, gain: 0.2 })
    })
    noise('highpass', 4200, 9000, { at: at + 0.18, length: 0.2, gain: 0.12 })
  },
  /** ハサミの「チョキンッ」と、紙の裂ける音 */
  snip(at: number) {
    ;[0, 0.09].forEach((after, i) => {
      noise('highpass', 6500, 9500, { at: at + after, length: 0.05, gain: 0.45 })
      tone('sine', 2900 + i * 900, 2700 + i * 900, { at: at + after, length: 0.22, gain: 0.16 })
    })
    noise('bandpass', 1500, 5200, { at: at + 0.12, length: 0.22, gain: 0.4 })
  },
  /** 遠くで何かが切れた、小さな「チョキン」 */
  nip(at: number) {
    noise('highpass', 7500, 10500, { at, length: 0.03, gain: 0.3 })
    noise('highpass', 6500, 9500, { at: at + 0.07, length: 0.04, gain: 0.4 })
    tone('sine', 4186, 4150, { at: at + 0.07, length: 0.3, gain: 0.09 })
  },
  /** 数字を切断する「チョキン！」。澄んだ刃の音が長く響き、大きく減るほど低い衝撃が重なる */
  slice(at: number, amount = 1) {
    // 刃の滑る音は、閉じきる少し前から
    const slide = Math.max(0, at - 0.09)
    noise('bandpass', 2600, 9000, { at: slide, length: 0.12, gain: 0.35 })
    noise('highpass', 7000, 10000, { at, length: 0.045, gain: 0.8 })
    tone('square', 3400, 1500, { at, length: 0.035, gain: 0.2 })
    for (const [freq, gain] of [[3136, 0.17], [4699, 0.1], [6272, 0.05]]) tone('sine', freq, freq * 0.995, { at: at + 0.01, length: 0.6, gain })
    if (amount < 10) return
    const power = Math.min(1, amount / 80)
    tone('sine', 170, 38, { at, length: 0.28 + power * 0.3, gain: 0.5 + power * 0.4 })
    noise('lowpass', 1800, 160, { at: at + 0.02, length: 0.25 + power * 0.25, gain: 0.3 + power * 0.4 })
  },
  /** 罠の「パチンッ！」。鋼の顎が噛み合う */
  snap(at: number) {
    noise('highpass', 2400, 5000, { at, length: 0.05, gain: 0.9 })
    tone('square', 1500, 240, { at, length: 0.07, gain: 0.3 })
    for (const [freq, gain] of [[1240, 0.26], [1870, 0.16], [2790, 0.09]]) tone('sine', freq, freq * 0.985, { at: at + 0.02, length: 0.4, gain })
    tone('sine', 150, 50, { at, length: 0.16, gain: 0.6 })
  },
  /** ヒーロー覚醒。「シャキーン」と鋼が鳴り、力強い和音が駆け上がる */
  awaken(at: number) {
    noise('highpass', 3500, 11000, { at, length: 0.16, gain: 0.6 })
    for (const [freq, gain] of [[2637, 0.2], [3951, 0.13], [5274, 0.07]]) tone('sine', freq, freq * 1.004, { at: at + 0.1, length: 0.9, gain })
    tone('sine', 120, 45, { at: at + 0.1, length: 0.4, gain: 0.7 })
    // タ・タ・ターン！
    ;[392, 523, 784].forEach((freq, i) => {
      const length = i === 2 ? 0.75 : 0.13
      for (const part of [1, 1.26, 1.5]) tone('sawtooth', freq * part, freq * part, { at: at + 0.14 + i * 0.12, length, gain: 0.07 })
      tone('triangle', freq, freq, { at: at + 0.14 + i * 0.12, length, gain: 0.2 })
    })
  },
  /** 超必殺技。閃光が3度走り、力が駆け上がって変身し、重い爆発で終わる。時刻は soul.css と SOUL_BURST_MS に合わせる */
  soul(at: number) {
    // 斜めの閃光
    for (const [lag, gain] of [[0.13, 0.7], [0.22, 0.5], [0.33, 0.55]]) {
      noise('highpass', 9000, 1800, { at: at + lag, length: 0.18, gain })
      tone('sawtooth', 2600, 180, { at: at + lag, length: 0.16, gain: gain * 0.16 })
    }
    // 変身。駆け上がって、和音が開く
    tone('sawtooth', 110, 1320, { at: at + 0.32, length: 0.5, gain: 0.1 })
    tone('triangle', 220, 2640, { at: at + 0.32, length: 0.5, gain: 0.2 })
    noise('bandpass', 400, 6000, { at: at + 0.32, length: 0.5, gain: 0.3 })
    for (const freq of [523, 784, 1047, 1319, 2093]) {
      tone('sawtooth', freq, freq, { at: at + 0.82, length: 0.8, gain: 0.05 })
      tone('sine', freq, freq, { at: at + 0.82, length: 1, gain: 0.1 })
    }
    noise('highpass', 5000, 12000, { at: at + 0.8, length: 0.3, gain: 0.5 })
    // 爆発。息を吸うような間のあとに、腹に響く低音
    noise('bandpass', 5000, 300, { at: at + 1.45, length: 0.2, gain: 0.25 })
    tone('sine', 150, 24, { at: at + 1.64, length: 1.2, gain: 1 })
    tone('triangle', 75, 26, { at: at + 1.66, length: 0.9, gain: 0.6 })
    noise('lowpass', 5200, 60, { at: at + 1.64, length: 1.3, gain: 1 })
    noise('lowpass', 900, 50, { at: at + 1.82, length: 1.3, gain: 0.6 })
  },
  /** ピエロの鼻のラッパ。「ぷっ・ぷぅ〜……ぷ」と、最後は息が切れる */
  honk() {
    horn(622, 600, 0, { length: 0.09, gain: 0.38 })
    horn(587, 330, 26, { at: 0.16, length: 0.5, gain: 0.3 })
    horn(350, 290, 0, { at: 0.74, length: 0.07, gain: 0.16 })
  },
  /** 不正解のブザー。「ブブーッ」 */
  buzzer() {
    for (const [at, length] of [[0, 0.14], [0.2, 0.62]]) {
      tone('square', 155, 148, { at, length, gain: 0.3 })
      tone('sawtooth', 110, 104, { at, length, gain: 0.3 })
    }
  },
  /** 探知機の電子音。near は0〜1で、近いほど高い */
  beep(near: number) {
    tone('square', 700 + near * 900, 700 + near * 900, { length: 0.06, gain: 0.14 })
  },
  /** わざとずれた間隔（秒）で鳴る、時計のチクタク */
  ticks(gap: number) {
    for (let i = 0; i * gap < 3; i++) tone('square', i % 2 ? 1300 : 1700, i % 2 ? 900 : 1200, { at: i * gap, length: 0.05, gain: 0.3 })
  },
  /** 黒猫。「ニャーオ」 */
  meow() {
    voice(520, 380, 0.75, [[0, 350, 2200], [0.25, 850, 1500], [0.7, 450, 900]])
  },
  /** 「い・ま・だ！」と聞こえる、偽の合図 */
  imada() {
    voice(300, 360, 0.6, [[0, 280, 2300], [0.13, 280, 2200], [0.18, 250, 900], [0.25, 820, 1250], [0.33, 820, 1250], [0.37, 260, 1700], [0.42, 860, 1300], [0.6, 800, 1200]])
  },
  /** 隠し役職の乱入。雷が3度落ち、うなりが高まって、ヒーローの登場音になる。時刻は secret.css に合わせる */
  intrude() {
    for (const [at, gain] of [[0, 0.7], [0.3, 0.5], [0.72, 0.8]]) {
      noise('highpass', 2500, 9000, { at, length: 0.1, gain })
      noise('lowpass', 2200, 90, { at: at + 0.03, length: 0.8, gain })
      tone('sawtooth', 1500, 60, { at, length: 0.16, gain: gain * 0.2 })
      tone('sine', 90, 30, { at: at + 0.03, length: 0.7, gain })
    }
    noise('bandpass', 250, 2600, { at: 0.8, length: 0.7, gain: 0.3 })
    sounds.awaken(1.5)
  },
  /** 攻撃を避けた風切り音と、煙 */
  miss(at: number) {
    noise('bandpass', 900, 4200, { at, length: 0.16, gain: 0.5 })
    noise('lowpass', 1600, 300, { at: at + 0.08, length: 0.5, gain: 0.35 })
  },
  debuff(at: number) {
    tone('sawtooth', 330, 120, { at, length: 0.25, gain: 0.14 })
  },
  /** 金貨。硬い高音を2つ続ける */
  coin(at: number) {
    ;[1976, 2637].forEach((freq, i) => {
      tone('square', freq, freq, { at: at + i * 0.07, length: 0.16, gain: 0.08 })
      tone('sine', freq, freq, { at: at + i * 0.07, length: 0.3, gain: 0.14 })
    })
  },
  /** 金貨の束を払う。高い音が細かく重なり、最後の1枚が長く響く */
  pay() {
    ;[2349, 2960, 2637, 3520].forEach((freq, i) => {
      tone('square', freq, freq, { at: i * 0.055, length: 0.09, gain: 0.05 })
      tone('sine', freq, freq, { at: i * 0.055, length: i === 3 ? 0.5 : 0.18, gain: 0.15 })
    })
    noise('highpass', 6000, 9000, { length: 0.12, gain: 0.08 })
  },
  /** 次の海域へ進む波 */
  wave() {
    noise('lowpass', 300, 1400, { length: 0.5, gain: 0.35 })
    noise('lowpass', 1500, 250, { at: 0.3, length: 0.8, gain: 0.3 })
  },
  /** 風に乗って次の階層へ登る */
  breeze() {
    noise('bandpass', 500, 2200, { length: 0.6, gain: 0.25 })
    ;[784, 988, 1175].forEach((freq, i) => tone('sine', freq, freq, { at: 0.1 + i * 0.09, length: 0.35, gain: 0.12 }))
  },
  /** 天空の神殿への転移。きらめきが駆け上がり、最後に澄んだ和音が開く */
  ascend() {
    noise('highpass', 1500, 9000, { length: 1.3, gain: 0.16 })
    tone('sine', 220, 1760, { length: 1.2, gain: 0.2 })
    ;[1047, 1319, 1568, 1976, 2093, 2637, 3136, 3951].forEach((freq, i) => {
      tone('sine', freq, freq, { at: i * 0.11, length: 0.45, gain: 0.13 })
      tone('triangle', freq * 2, freq * 2, { at: i * 0.11 + 0.05, length: 0.2, gain: 0.04 })
    })
    for (const freq of [523, 659, 784, 1047, 1568]) tone('sine', freq, freq, { at: 1, length: 1.6, gain: 0.13 })
    sounds.sparkle(1.15)
  },
  /** 荒野を渡る砂まじりの風と、遠くで軋む鉄骨 */
  gust() {
    noise('bandpass', 260, 1300, { length: 0.6, gain: 0.45 })
    noise('bandpass', 1300, 240, { at: 0.42, length: 0.9, gain: 0.4 })
    noise('highpass', 5200, 3400, { at: 0.1, length: 0.9, gain: 0.07 })
    tone('sawtooth', 96, 132, { at: 0.35, length: 0.5, gain: 0.05 })
  },
  /** 石畳を歩いて次の部屋へ進む足音 */
  steps() {
    ;[0, 0.24, 0.48, 0.72].forEach((at, i) => {
      noise('lowpass', 900 - i * 90, 160, { at, length: 0.12, gain: 0.5 - i * 0.07 })
      tone('sine', 120, 55, { at, length: 0.1, gain: 0.35 - i * 0.05 })
    })
  },
  /** 刃を研ぐ音 */
  hone() {
    ;[0, 0.18, 0.36].forEach((at) => noise('bandpass', 3500, 7500, { at, length: 0.15, gain: 0.5 }))
    tone('sine', 2093, 2093, { at: 0.52, length: 0.6, gain: 0.18 })
  },
  /** 宝箱。ガタガタ揺れ、openAt 秒後にきしんで開き、中身がきらめく */
  chest(openAt: number) {
    for (let at = 0; at < openAt - 0.1; at += 0.13) {
      tone('square', 130, 80, { at, length: 0.07, gain: 0.16 })
      noise('lowpass', 900, 300, { at, length: 0.07, gain: 0.4 })
    }
    tone('sawtooth', 95, 230, { at: openAt, length: 0.32, gain: 0.12 })
    noise('bandpass', 500, 1800, { at: openAt, length: 0.35, gain: 0.35 })
    sounds.sparkle(openAt + 0.2)
    sounds.coin(openAt + 0.35)
  },
  /** 木の扉。掛け金が外れ、蝶番がきしむ */
  door() {
    tone('square', 420, 180, { length: 0.05, gain: 0.18 })
    noise('bandpass', 1400, 700, { length: 0.06, gain: 0.4 })
    tone('sawtooth', 130, 210, { at: 0.12, length: 0.5, gain: 0.06 })
    noise('lowpass', 500, 220, { at: 0.12, length: 0.6, gain: 0.35 })
  },
  /** 異世界ゲート。渦がうなりながら高まる */
  warp() {
    tone('sine', 110, 880, { length: 1, gain: 0.3 })
    tone('triangle', 165, 1320, { at: 0.08, length: 0.9, gain: 0.14 })
    noise('bandpass', 300, 5200, { length: 1, gain: 0.35 })
    sounds.sparkle(0.6)
  },
  /** 敵を倒した瞬間の沈む音 */
  sink(at: number) {
    tone('sine', 120, 28, { at, length: 0.9, gain: 0.8 })
    noise('lowpass', 900, 80, { at, length: 0.8, gain: 0.4 })
  },
  fanfare(final: boolean) {
    const notes = final ? [294, 370, 440, 554, 494, 587, 740] : [370, 440, 494, 587]
    notes.forEach((freq, i) => {
      const last = i === notes.length - 1
      const shape = { at: i * 0.1, length: last ? 0.7 : 0.2, gain: 0.22 }
      tone('triangle', freq, freq, shape)
      tone('square', freq * 2, freq * 2, { ...shape, gain: 0.05 })
    })
    const chordAt = (notes.length - 1) * 0.1
    for (const freq of [147, 220, 370]) tone('triangle', freq, freq, { at: chordAt, length: 0.9, gain: 0.16 })
  },
  defeat() {
    ;[294, 262, 220, 147].forEach((freq, i) => {
      tone('triangle', freq, freq * 0.97, { at: i * 0.2, length: 0.45, gain: 0.25 })
    })
  },
  /** レアカードが現れたとき */
  sparkle(at: number) {
    ;[1175, 1480, 1760, 2217, 2637, 2960].forEach((freq, i) => {
      tone('sine', freq, freq, { at: at + i * 0.055, length: 0.4, gain: 0.13 })
    })
  },
}

/** ミュート中と、別のタブを見ている間は何も生成しない版。画面側はこれだけを使う。 */
export const sfx = Object.fromEntries(
  Object.entries(sounds).map(([name, play]) => [
    name,
    (...args: never[]) => {
      if (!muted && !document.hidden) (play as (...a: never[]) => void)(...args)
    },
  ]),
) as typeof sounds
