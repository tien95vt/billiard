/**
 * Scoreboard.jsx  –  Pure presentational component.
 * Displays score, shots taken, accuracy, and hi-score.
 */

/** @param {{ score: number, shots: number, hiScore: number }} props */
export default function Scoreboard({ score, shots, hiScore }) {
  const accuracy = shots > 0 ? Math.round((score / shots) * 100) : null

  return (
    <div
      className="
        game-scoreboard flex rounded-xl overflow-hidden
        bg-gradient-to-br from-board-bg-a to-board-bg-b
        border border-wood-border
        shadow-[0_4px_20px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,200,100,0.1)]
      "
    >
      <Cell label="Điểm"    value={score}                                color="text-score"     />
      <Cell label="Cú Đánh" value={shots}                                color="text-shots"     />
      <Cell label="Tỷ Lệ"   value={accuracy !== null ? `${accuracy}%` : '—'} color="text-accuracy" small />
      <Cell label="Kỷ Lục"  value={hiScore}                              color="text-gold"      />
    </div>
  )
}

function Cell({ label, value, color, small }) {
  return (
    <div className="game-score-cell flex flex-col items-center px-5 py-2.5 border-r border-wood-divider last:border-r-0">
      <span className="text-[10px] tracking-[1.5px] uppercase font-semibold text-gold-muted">
        {label}
      </span>
      <span className={`font-black leading-tight mt-0.5 ${color} ${small ? 'text-xl' : 'text-3xl'}`}>
        {value}
      </span>
    </div>
  )
}
