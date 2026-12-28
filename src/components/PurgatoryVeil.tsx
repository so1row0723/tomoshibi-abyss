const EMBERS = Array.from({ length: 16 }, (_, i) => i)

/** 舞い上がる火の粉。煉獄を進む間の画面と、煉獄を制したあとのタイトルで共用する */
export function Embers() {
  return EMBERS.map((i) => (
    <i
      key={i}
      className="ember"
      style={{
        left: `${(i * 41 + 7) % 100}%`,
        width: 3 + ((i * 5) % 5),
        animationDuration: `${6 + ((i * 7) % 6)}s`,
        animationDelay: `${-((i * 11) % 12)}s`,
      }}
    />
  ))
}

/** 煉獄にいる間、画面の縁を赤黒く染める。操作の邪魔はしない */
export const PurgatoryVeil = () => (
  <div aria-hidden className="purgatory-veil">
    <Embers />
  </div>
)
