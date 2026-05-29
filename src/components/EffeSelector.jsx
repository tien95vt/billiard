/**
 * EffeSelector.jsx
 * Lets the player choose the contact point on the cue ball.
 *
 * Output:  offset = { x, y } in [-1, 1]
 *   y < 0  → top spin   (follow / "đẩy")
 *   y > 0  → back spin  (draw  / "rút")
 *   x < 0  → left English
 *   x > 0  → right English
 *
 * The contact point is clamped to MAX_SPIN_OFFSET to mimic the miscue
 * limit in real billiards (hitting too far off-center makes the cue slip).
 */

import { useRef, useCallback } from 'react'
import { MAX_SPIN_OFFSET } from '../constants'

const OUTER       = 110           // overall component size
const BALL_INSET  = 6             // matches Tailwind `inset-1.5`
const BALL_SIZE   = OUTER - 2 * BALL_INSET   // 98
const BALL_R      = BALL_SIZE / 2            // ball radius in its own coord system (49)
const UNIT_R      = BALL_R - 8               // "1.0" offset maps to this radius (41 px)
const DOT_SIZE    = 12

export default function EffeSelector({ offset, onChange }) {
  const ref = useRef(null)
  const dragging = useRef(false)

  const setFromEvent = useCallback((e) => {
    const rect = ref.current.getBoundingClientRect()
    const src  = e.touches ? e.touches[0] : e
    const cx = rect.width  / 2
    const cy = rect.height / 2
    const px = (src.clientX - rect.left - cx) / UNIT_R
    const py = (src.clientY - rect.top  - cy) / UNIT_R
    const mag = Math.hypot(px, py)
    let x = px, y = py
    if (mag > MAX_SPIN_OFFSET) {
      x = (px / mag) * MAX_SPIN_OFFSET
      y = (py / mag) * MAX_SPIN_OFFSET
    }
    onChange({ x, y })
  }, [onChange])

  const handleDown = (e) => { e.preventDefault(); dragging.current = true;  setFromEvent(e) }
  const handleMove = (e) => { if (dragging.current) { e.preventDefault(); setFromEvent(e) } }
  const handleUp   = ()  => { dragging.current = false }

  // ── Dot position, in ball-div coords ──────────────────────────────────────
  const dotX = BALL_R + offset.x * UNIT_R
  const dotY = BALL_R + offset.y * UNIT_R

  return (
    <div className="flex flex-col items-center gap-1.5">
      <div className="text-[10px] tracking-[1.5px] uppercase font-semibold text-gold-muted">
        Effe
      </div>

      <div className="relative" style={{ width: OUTER, height: OUTER }}>
        {/* Cardinal labels around the ball */}
        <span className="absolute left-1/2 -translate-x-1/2 -top-0.5  text-[9px] uppercase tracking-wide text-gold-soft pointer-events-none">Cao</span>
        <span className="absolute left-1/2 -translate-x-1/2 -bottom-0.5 text-[9px] uppercase tracking-wide text-gold-soft pointer-events-none">Thấp</span>
        <span className="absolute top-1/2 -translate-y-1/2 -left-1   text-[9px] uppercase tracking-wide text-gold-soft pointer-events-none">T</span>
        <span className="absolute top-1/2 -translate-y-1/2 -right-1  text-[9px] uppercase tracking-wide text-gold-soft pointer-events-none">P</span>

        {/* Ball */}
        <div
          ref={ref}
          onMouseDown={handleDown}
          onMouseMove={handleMove}
          onMouseUp={handleUp}
          onMouseLeave={handleUp}
          onTouchStart={handleDown}
          onTouchMove={handleMove}
          onTouchEnd={handleUp}
          className="
            absolute inset-1.5 rounded-full cursor-crosshair select-none
            bg-[radial-gradient(circle_at_35%_35%,_#ffffff_0%,_#e8e8e8_55%,_#a8a8a8_100%)]
            shadow-[inset_-3px_-3px_8px_rgba(0,0,0,0.25),inset_2px_2px_4px_rgba(255,255,255,0.7),0_2px_8px_rgba(0,0,0,0.5)]
          "
        >
          {/* Crosshair */}
          <span className="absolute left-1/2 top-0 bottom-0 w-px bg-black/15 -translate-x-px pointer-events-none" />
          <span className="absolute top-1/2 left-0 right-0 h-px bg-black/15 -translate-y-px pointer-events-none" />

          {/* Contact dot */}
          <span
            className="absolute rounded-full bg-red-600 pointer-events-none shadow-[0_0_6px_rgba(255,0,0,0.6)]"
            style={{
              width:  `${DOT_SIZE}px`,
              height: `${DOT_SIZE}px`,
              left:   `${dotX - DOT_SIZE / 2}px`,
              top:    `${dotY - DOT_SIZE / 2}px`,
              transition: dragging.current ? 'none' : 'left 0.12s, top 0.12s',
            }}
          />
        </div>
      </div>

      {/* Description */}
      <div className="text-[11px] text-gold-light text-center min-h-[14px] tabular-nums">
        {describeOffset(offset)}
      </div>

      <button
        onClick={() => onChange({ x: 0, y: 0 })}
        className="
          text-[10px] tracking-wide px-2.5 py-1 rounded-md
          bg-wood-dark/70 text-gold-dim border border-wood-divider
          hover:bg-wood-dark hover:text-gold-light transition-colors cursor-pointer
        "
      >
        ⊙ Tâm
      </button>
    </div>
  )
}

/** Human-readable description of the current spin selection */
function describeOffset({ x, y }) {
  const mag = Math.hypot(x, y)
  if (mag < 0.08) return 'Tâm — không xoáy'

  const v = y < -0.18 ? 'Cao'  : y > 0.18 ? 'Thấp' : ''
  const h = x < -0.18 ? 'Trái' : x > 0.18 ? 'Phải' : ''
  const parts = [v, h].filter(Boolean).join(' · ')
  const pct = Math.round(mag * 100)
  return parts ? `${parts} (${pct}%)` : `Lệch ${pct}%`
}
