import { BALL_CONFIGS } from '../constants'
import {
  CONTACT_EDGE_STEP, CONTACT_OFFSET_TOLERANCE, MAX_CONTACT_OFFSET,
  contactOffsetAtStep, describeBallHit, nearestContactStep,
} from '../utils/targetContact.js'

const PREVIEW_BALL_DIAMETER = 60

function ballGradient({ hi, main, shadow }) {
  return `radial-gradient(circle at 35% 35%, ${hi} 0%, ${main} 55%, ${shadow} 100%)`
}

export default function TargetContactSelector({ contactPoint, onChange }) {
  return (
    <div className="flex flex-col items-center gap-1.5">
      <div className="text-[10px] tracking-[1.5px] uppercase font-semibold text-gold-muted">
        Điểm Chạm
      </div>

      <div className="contact-ball-row flex gap-2">
        <BallWidget targetId="red"    contactPoint={contactPoint} onChange={onChange} />
        <BallWidget targetId="yellow" contactPoint={contactPoint} onChange={onChange} />
      </div>

      {contactPoint && <ContactOverlapPreview contactPoint={contactPoint} />}

      <div className="text-[11px] text-gold-light text-center min-h-[14px]">
        {describeContact(contactPoint)}
      </div>

      {contactPoint && <ContactStepControls contactPoint={contactPoint} onChange={onChange} />}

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

function ContactStepControls({ contactPoint, onChange }) {
  const step = nearestContactStep(contactPoint.offset)
  const selectStep = (value) => onChange({
    targetId: contactPoint.targetId,
    mode: 'cut',
    offset: contactOffsetAtStep(value),
  })
  const buttonClass = 'contact-step-button rounded-md border border-wood-border bg-wood-dark text-gold-light disabled:opacity-40'

  return (
    <div className="contact-step-controls">
      <button type="button" className={buttonClass} aria-label="Dịch điểm chạm sang trái"
        disabled={step === -CONTACT_EDGE_STEP} onClick={() => selectStep(step - 1)}>◀</button>
      <button type="button" className={buttonClass} aria-label="Dịch điểm chạm sang phải"
        disabled={step === CONTACT_EDGE_STEP} onClick={() => selectStep(step + 1)}>▶</button>
    </div>
  )
}

function ContactOverlapPreview({ contactPoint: { targetId, offset } }) {
  const target = BALL_CONFIGS[targetId]
  const centerShift = offset * PREVIEW_BALL_DIAMETER / 2
  const positionClass = 'absolute left-1/2 -translate-x-1/2 motion-safe:transition-[margin-left] motion-safe:duration-100'
  const discClass = 'absolute top-1/2 size-[var(--preview-ball-diameter)] -translate-y-1/2 rounded-full'

  return (
    <div
      role="img"
      aria-label={`Minh họa ${describeBallHit(offset)} trên ${target.label.toLowerCase()}`}
      className="relative mt-1 h-[82px] w-[160px] max-w-full overflow-hidden rounded-md bg-[#1a4626]"
      style={{ '--preview-ball-diameter': `${PREVIEW_BALL_DIAMETER}px` }}
    >
      <div
        className={`${positionClass} ${discClass} shadow-[inset_0_0_0_1px_rgba(255,255,255,0.12)]`}
        style={{ marginLeft: -centerShift, background: ballGradient(target) }}
      />
      <div
        className={`${positionClass} inset-y-0 w-[var(--preview-ball-diameter)]`}
        style={{ marginLeft: centerShift }}
      >
        <div className={`${discClass} bg-[radial-gradient(circle_at_35%_28%,#ffffffe0,#f5f5eb99_55%,#c3d3cb60)] ring-1 ring-inset ring-white/40`} />
        <div className="absolute inset-y-0 left-1/2 w-[3px] -translate-x-1/2 bg-gradient-to-b from-[#fff3cf] to-[#b47d35] opacity-85" />
        <div className="absolute left-1/2 top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#d83227] ring-1 ring-white/55" />
      </div>
    </div>
  )
}

function BallWidget({ targetId, contactPoint, onChange }) {
  const cfg = BALL_CONFIGS[targetId]
  const isActive = contactPoint?.targetId === targetId
  const offset = isActive ? contactPoint.offset : 0
  const value = nearestContactStep(offset)
  const showMarker = isActive && Math.abs(offset) <= MAX_CONTACT_OFFSET + CONTACT_OFFSET_TOLERANCE
  const fraction = describeBallHit(offset)
  const accessibleValue = offset === 0
    ? `${fraction}, thẳng tâm`
    : `${fraction}, cắt ${offset < 0 ? 'trái' : 'phải'}`

  const select = (event) => {
    const selectedOffset = contactOffsetAtStep(event.currentTarget.valueAsNumber)
    if (isActive && contactPoint.mode === 'cut' && offset === selectedOffset) return
    onChange({ targetId, mode: 'cut', offset: selectedOffset })
  }

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="contact-ball-widget relative size-[78px]">
        <div
          className={`absolute inset-1 rounded-full transition-opacity ${
            isActive ? 'ring-2 ring-amber-200/60' : 'opacity-75 hover:opacity-100'
          }`}
          style={{
            background: ballGradient(cfg),
            boxShadow:  'inset -3px -3px 8px rgba(0,0,0,0.45), inset 2px 2px 4px rgba(255,255,255,0.35), 0 2px 8px rgba(0,0,0,0.5)',
          }}
        >
          <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 bg-black/50 shadow-[0_1px_0_rgba(255,255,255,0.2)]" />
          <input
            type="range"
            min={-CONTACT_EDGE_STEP}
            max={CONTACT_EDGE_STEP}
            step={1}
            value={value}
            data-active={showMarker ? '' : undefined}
            aria-label={`Điểm chạm ${cfg.label.toLowerCase()}`}
            aria-valuetext={accessibleValue}
            className="target-contact-range absolute left-1/2 top-1/2 h-11 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize rounded-full"
            onChange={select}
            onClick={select}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault()
                select(event)
              }
            }}
          />
        </div>
      </div>
      <span className="text-[9px] uppercase tracking-wide text-gold-soft">
        {targetId === 'red' ? 'Đỏ' : 'Vàng'}
      </span>
    </div>
  )
}

function describeContact(cp) {
  if (!cp) return 'Chọn trên đường ngang'
  return `${BALL_CONFIGS[cp.targetId].label} · ${describeBallHit(cp.offset)}`
}
