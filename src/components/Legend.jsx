/**
 * Legend.jsx  –  Compact ball colour key + brief tips for the sidebar.
 */

import { BALL_CONFIGS } from '../constants'

export default function Legend() {
  return (
    <div className="flex flex-col gap-2">

      <div className="text-[10px] tracking-[1.5px] uppercase font-semibold text-gold-muted">
        Cách Chơi
      </div>

      {/* Ball colour key */}
      <div className="flex flex-col gap-1 text-[11px] text-gold-soft">
        {Object.entries(BALL_CONFIGS).map(([id, cfg]) => (
          <span key={id} className="flex items-center gap-2">
            <span
              className="w-3 h-3 rounded-full flex-shrink-0 inline-block shadow-[inset_-2px_-2px_4px_rgba(0,0,0,0.3),inset_1px_1px_3px_rgba(255,255,255,0.5)]"
              style={{ background: cfg.dotStyle }}
            />
            {cfg.label}
          </span>
        ))}
      </div>

      {/* How to play */}
      <ol className="text-[10px] leading-snug text-gold-deep list-decimal pl-4 flex flex-col gap-0.5">
        <li>Chạm hoặc nhấp <strong className="text-gold-warm">bi đỏ</strong> hoặc <strong className="text-gold-warm">bi vàng</strong> để chọn điểm chạm</li>
        <li>Chỉnh <strong className="text-gold-warm">Lực</strong> + <strong className="text-gold-warm">Effe</strong> theo ý</li>
        <li>Nhấn <strong className="text-gold-warm">🎯 THỤC BI</strong> để đánh</li>
      </ol>

      <p className="text-[10px] leading-snug text-gold-deep">
        💡 Muốn ghi điểm: bi trắng phải chạm <strong className="text-gold-warm">cả 2 bi mục tiêu</strong>.
      </p>

    </div>
  )
}
