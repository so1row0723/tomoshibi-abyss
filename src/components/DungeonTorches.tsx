function Torch({ side }: { side: 'left' | 'right' }) {
  return (
    <div className={`torch torch-${side}`}>
      <span className="torch-light" />
      <svg viewBox="0 0 60 130" className="relative w-full">
        <path d="M22 62h16l-4 60h-8z" fill="#5a3a22" />
        <path d="M14 54h32l-5 16H19z" fill="#3a3634" stroke="#7a716a" strokeWidth="3" />
        <path d="M30 92h-18v22" fill="none" stroke="#4a4541" strokeWidth="6" />
        <path className="flame flame-slow" d="M16 56C6 36 22 28 22 6c12 10 12 20 16 26 2-6 4-8 6-12 2 14 10 24 0 36z" fill="#f2541f" />
        <path className="flame" d="M21 56c-6-14 6-18 8-32 8 10 16 20 10 32z" fill="#ffab38" />
        <path className="flame flame-fast" d="M26 56c-3-8 3-10 4-18 5 6 8 12 4 18z" fill="#fff0ad" />
      </svg>
    </div>
  )
}

/** ダンジョンの壁に掛かった松明。広い画面でだけ、操作の邪魔にならない両端に出る */
export function DungeonTorches() {
  return (
    <div aria-hidden>
      <Torch side="left" />
      <Torch side="right" />
    </div>
  )
}
