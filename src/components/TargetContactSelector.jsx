/**
 * TargetContactSelector.jsx
 * Two small ball widgets (red + yellow) for selecting the contact point on
 * a target ball.  Click anywhere inside a ball to snap the contact dot to
 * the surface in that direction.
 *
 * Output:  contactPoint = null  OR  { targetId: 'red' | 'yellow', x, y }
 *   where (x, y) is a UNIT vector — point on the ball's surface in normalized
 *   coordinates (x² + y² = 1).
 */

import { useRef } from 'react'
import { BALL_CONFIGS } from '../constants'

const SIZE       = 78
const BALL_INSET = 4
const BALL_SIZE  = SIZE - 2 * BALL_INSET     // 70
const BALL_R     = BALL_SIZE / 2             // 35
const DOT_SIZE   = 10
const DOT_INSET  = 4                         // keep dot a bit inside visible edge

export default function TargetContactSelector({ contactPoint, onChange }) {
  return (
    <div className="flex flex-col items-center gap-1.5">
      <div className="text-[10px] tracking-[1.5px] uppercase font-semibold text-gold-muted">
        Điểm Chạm
      </div>

      <div className="flex gap-2">
        <BallWidget targetId="red"    contactPoint={contactPoint} onChange={onChange} />
        <BallWidget targetId="yellow" contactPoint={contactPoint} onChange={onChange} />
      </div>

      <div className="text-[11px] text-gold-light text-center min-h-[14px]">
        {describeContact(contactPoint)}
      </div>

      <button
        onClick={() => onChange(null)}
        disabled={!contactPoint}
        title="Bỏ chọn điểm chạm"
        className="
          text-[10px] tracking-wide px-2.5 py-1 rounded-md
          bg-wood-dark/70 text-gold-dim border border-wood-divider
          hover:bg-wood-dark hover:text-gold-light transition-colors cursor-pointer
          disabled:opacity-40 disabled:cursor-not-allowed
        "
      >
        ⊙ Bỏ
      </button>
    </div>
  )
}

function BallWidget({ targetId, contactPoint, onChange }) {
  const ref      = useRef(null)
  const cfg      = BALL_CONFIGS[targetId]
  const isActive = contactPoint?.targetId === targetId

  const setFromEvent = (e) => {
    e.preventDefault()
    const rect = ref.current.getBoundingClientRect()
    const src  = e.touches ? e.touches[0] : e
    const cx   = rect.width  / 2
    const cy   = rect.height / 2
    const dx   = src.clientX - rect.left - cx
    const dy   = src.clientY - rect.top  - cy
    const d    = Math.hypot(dx, dy)
    // Snap to surface (unit circle); default to top if exact center
    const nx = d < 0.5 ? 0  : dx / d
    const ny = d < 0.5 ? -1 : dy / d
    onChange({ targetId, x: nx, y: ny })
  }

  // Position of the contact dot (in widget coordinates)
  const dotR = BALL_R - DOT_INSET
  const dotX = isActive ? BALL_R + contactPoint.x * dotR : BALL_R
  const dotY = isActive ? BALL_R + contactPoint.y * dotR : BALL_R

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative" style={{ width: SIZE, height: SIZE }}>
        <div
          ref={ref}
          onMouseDown={setFromEvent}
          onTouchStart={setFromEvent}
          className={`absolute inset-1 rounded-full cursor-crosshair select-none transition-all ${
            isActive ? 'ring-2 ring-amber-200/60' : 'opacity-75 hover:opacity-100'
          }`}
          style={{
            background: `radial-gradient(circle at 35% 35%, ${cfg.hi} 0%, ${cfg.main} 55%, ${cfg.shadow} 100%)`,
            boxShadow:  'inset -3px -3px 8px rgba(0,0,0,0.45), inset 2px 2px 4px rgba(255,255,255,0.35), 0 2px 8px rgba(0,0,0,0.5)',
          }}
        >
          {/* Crosshair */}
          <span className="absolute left-1/2 top-1 bottom-1 w-px bg-black/15 -translate-x-px pointer-events-none" />
          <span className="absolute top-1/2 left-1 right-1 h-px bg-black/15 -translate-y-px pointer-events-none" />

          {/* Contact dot */}
          {isActive && (
            <span
              className="absolute rounded-full bg-red-600 pointer-events-none shadow-[0_0_6px_rgba(255,0,0,0.9)]"
              style={{
                width:  `${DOT_SIZE}px`,
                height: `${DOT_SIZE}px`,
                left:   `${dotX - DOT_SIZE / 2}px`,
                top:    `${dotY - DOT_SIZE / 2}px`,
              }}
            />
          )}
        </div>
      </div>
      <span className="text-[9px] uppercase tracking-wide text-gold-soft">
        {targetId === 'red' ? 'Đỏ' : 'Vàng'}
      </span>
    </div>
  )
}

function describeContact(cp) {
  if (!cp) return 'Click vào bi để chọn'
  const ball = cp.targetId === 'red' ? 'Đỏ' : 'Vàng'
  const v    = cp.y < -0.3 ? 'trên'  : cp.y > 0.3 ? 'dưới' : ''
  const h    = cp.x < -0.3 ? 'trái'  : cp.x > 0.3 ? 'phải' : ''
  const dir  = [v, h].filter(Boolean).join(' ') || 'tâm'
  return `Bi ${ball} · ${dir}`
}
