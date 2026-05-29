/**
 * PowerSelector.jsx
 * Slider + quick-set buttons that cap the maximum drag-power.
 *
 *   power = drag_power, but never above (powerCap / 100) × MAX_POWER
 *
 *   100%  → full freedom, drag controls everything (default)
 *    70%  → "Vừa"  – medium stroke
 *    40%  → "Nhẹ"  – soft stroke, useful for positional play
 */

/**
 * @param {{ value: number, onChange: (v: number) => void }} props
 * value is 0..100 (percentage of MAX_POWER)
 */
export default function PowerSelector({ value, onChange }) {

  const presets = [
    { label: 'Nhẹ',  v: 40  },
    { label: 'Vừa',  v: 70  },
    { label: 'Mạnh', v: 100 },
  ]

  // Color of the slider fill matches the existing aim-guide power colors
  const fillColor =
    value > 70 ? '#FF4444' :
    value > 40 ? '#FFCC00' :
                 '#44FF88'

  return (
    <div className="flex flex-col items-center gap-2 min-w-[200px]">
      <div className="text-[10px] tracking-[1.5px] uppercase font-semibold text-gold-muted">
        Lực Tối Đa
      </div>

      {/* Big numeric readout */}
      <div className="font-black text-3xl tabular-nums leading-none" style={{ color: fillColor }}>
        {value}%
      </div>

      {/* Slider */}
      <input
        type="range"
        min={10}
        max={100}
        step={5}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full appearance-none h-2 rounded-full cursor-pointer outline-none"
        style={{
          background: `linear-gradient(to right, ${fillColor} 0%, ${fillColor} ${value}%, #3a2010 ${value}%, #3a2010 100%)`,
        }}
      />

      {/* Presets */}
      <div className="flex gap-1.5">
        {presets.map(p => {
          const active = value === p.v
          return (
            <button
              key={p.v}
              onClick={() => onChange(p.v)}
              className={`
                text-[10px] tracking-wide px-2.5 py-1 rounded-md transition-colors cursor-pointer border
                ${active
                  ? 'bg-gradient-to-br from-btn-a to-btn-b text-btn-text border-btn-a'
                  : 'bg-wood-dark/70 text-gold-dim border-wood-divider hover:bg-wood-dark hover:text-gold-light'}
              `}
            >
              {p.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}
