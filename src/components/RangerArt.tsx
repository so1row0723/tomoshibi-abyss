import { Glow, Ink, Limb, Swing, Tone } from './artParts'

/**
 * ヤサグレ元戦隊グリーン。色あせたヒーロースーツに、よれよれの上着を引っかけている。
 * 猫背とジト目で、後ろの手にひびの入ったヘルメットをぶら下げ、前の手で気だるそうに手刀を構える。
 * 左を向いているので、戦闘では HeroArt が左右を反転する
 */
export function RangerArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 220" className={className} aria-hidden>
      <Tone id="rg-suit" c={['#a5cc9d', '#6b9a6e', '#36573f']} tilt />
      <Tone id="rg-coat" c={['#9a8a6c', '#685a45', '#382f27']} tilt />
      <Tone id="rg-in" c={['#5b4c3c', '#2a221d']} />
      <Tone id="rg-white" c={['#f4f1e6', '#c9c6b8', '#85867f']} tilt />
      <Tone id="rg-skin" c={['#efc39c', '#bd8159']} />
      <Tone id="rg-hair" c={['#5a6446', '#2b3326', '#151a14']} tilt />
      <Tone id="rg-visor" c={['#4a5a68', '#141b24', '#05080c']} tilt />
      <Tone id="rg-gold" c={['#eadb9c', '#a98d48']} />
      <Glow id="rg-light" color="#6dff8e" x={60} y={112} r={42} opacity={0.4} />

      {/* 後ろの手にぶら下げた、ひびの入ったヘルメット */}
      <Limb d="M146 102C168 110 180 124 181 142" w={18} c="#5c4f3d" />
      <g className="art-cloth" style={{ transformOrigin: '182px 142px' }}>
        <g transform="translate(184 166) rotate(12)">
          <Ink>
            <path d="M-4-27 3-38l10 11z" fill="url(#rg-gold)" />
            <path d="M-25 7C-27-16-13-28 4-28 22-28 31-14 29 6 28 20 16 26 2 26-14 26-24 20-25 7z" fill="url(#rg-suit)" />
            <path d="M-22 11c9 4 21 4 31 0l-4 11c-8 4-18 3-23-2z" fill="url(#rg-white)" />
            <path d="M-27-1C-17-9 4-9 13-3L9 10C-4 14-17 14-25 9z" fill="url(#rg-visor)" />
          </Ink>
          <path d="M-19 2c7-4 14-4 20-3" fill="none" stroke="#b9d6df" strokeWidth="2.500" strokeLinecap="round" />
          <path d="M12-25 8-15l7 4-4 9M8-15l-7-2" fill="none" stroke="#16241a" strokeWidth="2" strokeLinejoin="round" />
        </g>
      </g>
      <Ink>
        <path d="M172 136c7-6 19-3 19 5 0 9-13 12-19 6z" fill="url(#rg-white)" />
      </Ink>

      {/* だらしなく垂れた上着のすそ */}
      <g className="art-cloth" style={{ transformOrigin: '122px 134px' }}>
        <Ink>
          <path d="M90 130C82 150 82 164 77 180l14-5 8 9 14-8 12 9 13-10 20 7C163 162 162 146 156 128z" fill="url(#rg-in)" />
        </Ink>
      </g>

      {/* スーツの脚と、すり減ったブーツ */}
      <Limb d="M110 150C98 164 101 180 93 196" w={19} c="#6b9a6e" />
      <Limb d="M137 150C149 164 143 180 147 196" w={19} c="#7daa7c" />
      <Ink>
        <path d="M90 164l17 1 1 13-19 1z" fill="url(#rg-white)" />
        <path d="M135 164l18 0 1 13-19 1z" fill="url(#rg-white)" />
        <path d="M81 187h27l2 23H62c-2-11 6-14 16-16z" fill="url(#rg-white)" />
        <path d="M134 187h28l2 23h-47c-2-11 5-14 14-16z" fill="url(#rg-white)" />
      </Ink>
      <path d="M66 204h42M121 204h41M94 191l6 5M146 192l7 4" stroke="#6b6c64" strokeWidth="2.500" strokeLinecap="round" />

      {/* 色あせたスーツの胴。胸のV字と、曲がったベルト */}
      <Ink>
        <path d="M96 86C88 108 90 134 97 155c15 6 36 6 50 0 5-26 2-52-12-71z" fill="url(#rg-suit)" />
      </Ink>
      <path d="M95 100l19 23 19-27" fill="none" stroke="#0a0e16" strokeWidth="11" strokeLinejoin="round" />
      <path d="M95 100l19 23 19-27" fill="none" stroke="#dedbcb" strokeWidth="6" strokeLinejoin="round" />
      <path d="M92 146c17 7 38 8 55 0" fill="none" stroke="#0a0e16" strokeWidth="13" />
      <path d="M92 146c17 7 38 8 55 0" fill="none" stroke="#d3cfbe" strokeWidth="7" />
      <Ink w={2.5}>
        <path d="M107 142l17 2-1 15-17-2z" fill="url(#rg-gold)" />
      </Ink>
      <path d="M115 146l2 4 4 0-3 3 1 4-4-2-4 1 1-4-2-3 4-0z" fill="#4c7a50" />

      {/* 肩のずり落ちそうな、よれよれの上着。猫背で、背中が丸い */}
      <Ink>
        <path d="M114 80C142 64 176 88 170 130c-1 13-4 23-9 33l-28-4c6-26 5-48-19-79z" fill="url(#rg-coat)" />
        <path d="M102 80C86 90 79 110 80 131c0 12 1 20 3 28l15 3C93 134 95 112 107 90z" fill="url(#rg-coat)" />
        <path d="M139 136l16 1-1 13-15-2z" fill="#8f7550" />
      </Ink>
      <path d="M142 133l1 5M149 134l0 5M154 139l4 1M153 146l4 1M141 146l-1 5M147 148l0 5" stroke="#e6d9b2" strokeWidth="2" strokeLinecap="round" />
      <path d="M154 90c7 10 9 21 7 33M140 90c5 8 7 16 8 26M88 104c-2 12-2 24 0 38" fill="none" stroke="#c9b993" strokeWidth="2.500" strokeLinecap="round" opacity=".55" />

      {/* 首に巻いた、ほつれたマフラー */}
      <g className="art-cloth" style={{ transformOrigin: '134px 86px' }}>
        <Ink>
          <path d="M130 80c18 2 32-4 48 6-6 2-2 6 1 10-6-1-6 5-4 9-15-1-31-4-46-13z" fill="#7f8f62" />
        </Ink>
        <path d="M142 88c10 3 18 3 26 4" fill="none" stroke="#c4d09c" strokeWidth="2.500" strokeLinecap="round" opacity=".7" />
      </g>
      <Ink>
        <path d="M84 76c14 10 38 10 52-3l4 14c-15 13-42 14-58 4z" fill="#92a371" />
      </Ink>
      <path d="M92 86c12 5 26 4 38-3" fill="none" stroke="#d2dcae" strokeWidth="2.500" strokeLinecap="round" opacity=".7" />

      {/* 前へ突き出した頭。無精ひげと、くまのあるジト目 */}
      <g transform="translate(-11 9) rotate(-5 104 80)">
      <Ink>
        <path d="M82 38c-3 8-4 14-11 22-2 3 0 5 5 6 0 13 8 20 22 20 19 0 30-12 31-28 0-12-5-20-12-24z" fill="url(#rg-skin)" />
        <path d="M121 53c6-5 13-1 11 6-1 6-7 9-12 6z" fill="#d99e74" />
      </Ink>
      <path d="M81 70c1 9 8 14 17 14 10 0 18-4 23-11-8 3-13 2-18-1-7-3-14-4-22-2z" fill="#4c4a38" opacity=".38" />
      <path d="M94 54h18c0 11-15 12-18 0zM77 54h11c0 10-9 10-11 0z" fill="#fff" />
      <circle cx="100" cy="57" r="3.600" fill="#2f5b39" />
      <circle cx="81" cy="57" r="3" fill="#2f5b39" />
      <path d="M94 54h18l-1-6H93zM77 54h11l0-5H78z" fill="#d79f76" />
      <path d="M91 54h23M75 54h14" stroke="#0a0e16" strokeWidth="3.500" strokeLinecap="round" />
      <path d="M95 66q7 3 14-1M79 65q4 2 8 0" fill="none" stroke="#9b6a5a" strokeWidth="2" strokeLinecap="round" />
      <path d="M92 44l20 3M76 45l11-2" stroke="#232a1e" strokeWidth="4.500" strokeLinecap="round" />
      <path d="M82 78q8-5 17 0" fill="none" stroke="#5a2f24" strokeWidth="3" strokeLinecap="round" />
      {/* くわえた草 */}
      <path d="M85 77C76 78 68 74 60 67" fill="none" stroke="#8fbf6a" strokeWidth="2.500" strokeLinecap="round" />
      <path d="M61 68c-8 1-11-4-11-10 7 0 11 4 11 10z" fill="#9fd077" stroke="#0a0e16" strokeWidth="1.500" />

      {/* 寝ぐせのままの髪 */}
      <Ink>
        <path d="M78 44C74 28 86 14 102 15c3-6 10-9 17-8-3 4-2 7 1 9 6-2 12 0 15 4-4 0-6 3-5 6 8 5 11 14 8 22 2 6 0 12-4 16-2-6-5-10-11-12-5 0-8-4-9-10-5 3-9 1-11-3-3 5-9 6-13 2-2 4-7 6-12 3z" fill="url(#rg-hair)" />
      </Ink>
      <path d="M92 24c6-4 12-4 18-1M116 22c7 3 11 8 12 15" fill="none" stroke="#9cab7c" strokeWidth="2.500" strokeLinecap="round" opacity=".7" />
      </g>

      {/* 気だるげな手刀。手首に、電池切れかけの変身ブレス */}
      <Swing at="98px 100px" turn={-58} push={-30}>
        <Limb d="M100 100C92 118 82 126 68 122" w={18} c="#75674f" hi="#e0d3b0" />
        <Ink>
          <path d="M52 124c-10-3-20-14-25-26 1-6 7-6 10-1l6 8c-2-6-1-11 3-11 4 0 5 5 8 9l10 10z" fill="url(#rg-white)" />
          <path d="M53 107l17 4-4 21-18-5z" fill="url(#rg-suit)" />
        </Ink>
        <path d="M57 113l9 2-2 10-9-2z" fill="#101a14" stroke="#eadb9c" strokeWidth="2" strokeLinejoin="round" />
        <circle className="art-glow" cx="60.500" cy="119" r="2.800" fill="#ff5a4a" />
      </Swing>

      {/* 残りわずかの電池のしるし */}
      <g className="art-glow" fill="none" stroke="#ff7a66" strokeWidth="2.500" strokeLinejoin="round">
        <path d="M20 72h22v12H20zM42 76h3v4h-3z" />
        <path d="M23 75h4v6h-4z" fill="#ff7a66" stroke="none" />
      </g>
    </svg>
  )
}
