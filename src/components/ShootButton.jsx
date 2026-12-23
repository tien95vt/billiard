/**
 * ShootButton.jsx  –  Primary "Thục Bi" (shoot) button, styled as a big red
 * hero action.  Placed in the right sidebar right after all the shot-setup
 * widgets (Power → Effe → Target Contact → SHOOT).
 */

/** @param {{ onShoot: () => void, canShoot: boolean, compactLabels?: boolean }} props */
export default function ShootButton({ onShoot, canShoot, compactLabels = false }) {
  return (
    <button
      onClick={onShoot}
      disabled={!canShoot}
      title={canShoot ? 'Thục bi trắng theo hướng đã ngắm' : 'Chọn điểm chạm trên bi mục tiêu trước'}
      style={{
        background: 'linear-gradient(135deg, #e04040, #a01818)',
        color:      '#fff8e8',
      }}
      className="
        w-full font-black tracking-widest rounded-xl px-4 py-4 text-lg
        transition-all duration-150 cursor-pointer
        shadow-[0_5px_18px_rgba(200,40,40,0.55),inset_0_1px_0_rgba(255,220,220,0.4)]
        hover:-translate-y-0.5 active:translate-y-0
        disabled:opacity-40 disabled:cursor-not-allowed disabled:translate-y-0
        disabled:shadow-[0_2px_8px_rgba(0,0,0,0.3)]
      "
    >
      {compactLabels ? 'THỤC BI' : '🎯 THỤC BI'}
    </button>
  )
}
