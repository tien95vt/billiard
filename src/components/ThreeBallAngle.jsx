import { measureThreeBallAngle } from '../utils/shotGeometry.js'
import ToggleSwitch from './ToggleSwitch'

const angleFormat = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 })
const ballOrder = {
  red: 'Trắng – Đỏ – Vàng',
  yellow: 'Trắng – Vàng – Đỏ',
}

export default function ThreeBallAngle({ balls, targetId, enabled, onToggle }) {
  const angle = enabled ? measureThreeBallAngle(balls, targetId) : null

  return (
    <section aria-labelledby="three-ball-angle-title" className="px-3! py-2!">
      <div className="flex items-center justify-between gap-2">
        <h2 id="three-ball-angle-title" className="text-[10px] tracking-[1.5px] uppercase font-semibold text-gold">
          Góc thế bi
        </h2>
        <ToggleSwitch
          label="Hiển thị góc thế bi"
          checked={enabled}
          onClick={onToggle}
        />
      </div>
      {enabled && (
        <div aria-live="polite" className="flex flex-col gap-1">
          {angle === null ? (
            <p className="text-[11px] text-gold">
              {targetId ? 'Chưa xác định được góc' : 'Chọn bi mục tiêu để xem góc'}
            </p>
          ) : (
            <>
              <p className="text-3xl leading-none font-black tabular-nums text-gold-light">
                {angleFormat.format(angle)}°
              </p>
              <p className="text-[11px] text-gold">{ballOrder[targetId]}</p>
            </>
          )}
        </div>
      )}
    </section>
  )
}
