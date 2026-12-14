import { useEffect } from 'react'
import { MAX_SPIN_OFFSET } from '../constants'
import {
  CUE_SIDE_SPIN_LEVELS, CUE_TIP_HEIGHTS, DRAW_PROFILES, isValidCueTip, nearestCueTip,
} from '../utils/cueTip'

const GUIDE_POINT = 'pointer-events-none absolute size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#73695d]'
const SELECT_ROW = 'grid grid-cols-[55px_minmax(0,1fr)] items-center gap-2 text-[11px] text-gold-light'
const SELECT_CONTROL = 'min-h-7 w-full cursor-pointer rounded-md border border-wood-border bg-wood-dark text-gold-light focus-visible:outline focus-visible:outline-gold-light'

export default function EffeSelector({ offset, onChange, drawProfile, onDrawProfileChange }) {
  const tip = nearestCueTip(offset.x, offset.y)
  const { x, y } = tip
  const height = CUE_TIP_HEIGHTS.find(option => option.offset === y).level
  const side = CUE_SIDE_SPIN_LEVELS.find(option => option.offset === x).level
  const selection = [height && heightName(height), side && sideSpinName(side)].filter(Boolean)

  useEffect(() => {
    if (x !== offset.x || y !== offset.y) onChange(tip)
  }, [offset, onChange, tip, x, y])

  return (
    <div className="flex w-full flex-col items-center gap-2">
      <div className="text-[10px] tracking-[1.5px] uppercase font-semibold text-gold-muted">
        Ép phê
      </div>

      <CueTipDiagram tip={tip} onChange={onChange} />

      <div className="flex w-full flex-col gap-1.5">
        <label className={SELECT_ROW}>
          <span>Kiểu tay</span>
          <select
            value={drawProfile}
            onChange={event => onDrawProfileChange(event.target.value)}
            className={SELECT_CONTROL}
          >
            <option value={DRAW_PROFILES.STRONG}>Tay gân</option>
            <option value={DRAW_PROFILES.SOFT}>Tay cu lê</option>
          </select>
        </label>
        <TipLevelSelect
          label="Mũi cơ"
          levels={CUE_TIP_HEIGHTS}
          value={y}
          otherOffset={x}
          describe={heightName}
          onChange={nextY => onChange({ x, y: nextY })}
        />
        <TipLevelSelect
          label="Phê ngang"
          levels={CUE_SIDE_SPIN_LEVELS}
          value={x}
          otherOffset={y}
          describe={sideSpinName}
          onChange={nextX => onChange({ x: nextX, y })}
        />
      </div>

      <div className="text-center text-[11px] text-gold-light" aria-live="polite">
        {selection.join(' · ') || 'Tâm'}
      </div>

      <button
        type="button"
        onClick={() => onChange({ x: 0, y: 0 })}
        className="cursor-pointer rounded-md border border-wood-divider bg-wood-dark/70 px-2.5 py-1 text-[10px] tracking-wide text-gold-dim transition-colors hover:text-gold-light"
      >
        ⊙ Tâm
      </button>
    </div>
  )
}

function CueTipDiagram({ tip, onChange }) {
  function selectFromPointer(event) {
    const bounds = event.currentTarget.getBoundingClientRect()
    const x = 2 * (event.clientX - bounds.left) / bounds.width - 1
    const y = 2 * (event.clientY - bounds.top) / bounds.height - 1
    onChange(nearestCueTip(x, y))
  }

  return (
    <div className="flex flex-col items-center gap-0.5">
      <span className="text-[9px] font-medium uppercase tracking-wide text-gold-dim">Cu lê</span>
      <div
        role="img"
        aria-label="Vị trí đầu cơ trên bi trắng"
        className="relative size-36 cursor-crosshair touch-none select-none rounded-full bg-[radial-gradient(circle_at_35%_30%,#fff_0%,#eaeae4_58%,#aeaea8_100%)] shadow-[0_2px_8px_rgba(0,0,0,0.4),inset_0_0_0_1px_rgba(255,255,255,0.45)]"
        onPointerDown={event => {
          if (!event.isPrimary || event.button !== 0) return
          event.currentTarget.setPointerCapture(event.pointerId)
          selectFromPointer(event)
        }}
        onPointerMove={event => {
          if (event.isPrimary && event.currentTarget.hasPointerCapture(event.pointerId)) selectFromPointer(event)
        }}
      >
        <span
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-[#81786b]/50"
          style={{ width: `${MAX_SPIN_OFFSET * 100}%`, height: `${MAX_SPIN_OFFSET * 100}%` }}
        />
        <span className="pointer-events-none absolute inset-x-[8%] top-1/2 h-px bg-[#81786b]/45" />
        <span className="pointer-events-none absolute inset-y-[8%] left-1/2 w-px bg-[#81786b]/45" />
        {CUE_TIP_HEIGHTS.map(({ offset: y }) => (
          <span key={y} className={GUIDE_POINT} style={pointStyle(0, y)} />
        ))}
        {CUE_SIDE_SPIN_LEVELS.filter(({ offset: x }) => x !== 0).map(({ offset: x }) => (
          <span key={x} className={GUIDE_POINT} style={pointStyle(x, 0)} />
        ))}
        <span
          className="pointer-events-none absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#c92424] ring-2 ring-white/90"
          style={pointStyle(tip.x, tip.y)}
        />
      </div>
      <span className="text-[9px] font-medium uppercase tracking-wide text-gold-dim">Trô</span>
    </div>
  )
}

function TipLevelSelect({ label, levels, value, otherOffset, describe, onChange }) {
  return (
    <label className={SELECT_ROW}>
      <span>{label}</span>
      <select
        value={value}
        onChange={event => onChange(Number(event.target.value))}
        className={SELECT_CONTROL}
      >
        {levels.map(({ level, offset }) => (
          <option key={level} value={offset} disabled={!isValidCueTip(offset, otherOffset)}>
            {describe(level)}
          </option>
        ))}
      </select>
    </label>
  )
}

function pointStyle(x, y) {
  return { left: `${50 + x * 50}%`, top: `${50 + y * 50}%` }
}

function heightName(level) {
  if (level === 0) return 'Ngang tâm'
  return `${level < 0 ? 'Cu lê' : 'Trô'} mũi ${Math.abs(level)}`
}

function sideSpinName(level) {
  if (level === 0) return 'Không phê ngang'
  const magnitude = String(Math.abs(level)).replace('.', ',')
  return `Phê ${level < 0 ? 'trái' : 'phải'} ${magnitude}`
}
