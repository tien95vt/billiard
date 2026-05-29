/**
 * Legend.jsx  –  Ball colour key and play instructions.
 */

import { BALL_CONFIGS } from '../constants'

export default function Legend() {
  return (
    <div className="flex flex-col items-center gap-1.5 max-w-[640px]">

      {/* Ball colour key */}
      <div className="flex gap-5 items-center text-[11px] text-gold-soft">
        {Object.entries(BALL_CONFIGS).map(([id, cfg]) => (
          <span key={id} className="flex items-center gap-1.5">
            <span
              className="w-3 h-3 rounded-full flex-shrink-0 inline-block shadow-[inset_-2px_-2px_4px_rgba(0,0,0,0.3),inset_1px_1px_3px_rgba(255,255,255,0.5)]"
              style={{ background: cfg.dotStyle }}
            />
            {cfg.label}
          </span>
        ))}
      </div>

      {/* Instructions */}
      <p className="text-[11px] text-center leading-relaxed text-gold-deep">
        💡 Nhấn chuột gần{' '}
        <strong className="text-gold-warm">bi trắng</strong>
        {' '}→ kéo để nhắm & tích lực → thả để đánh.
        Bi trắng phải chạm{' '}
        <strong className="text-gold-warm">cả bi đỏ lẫn bi vàng</strong>
        {' '}trong một cú mới tính điểm.
      </p>

      {/* Effe / power hints */}
      <p className="text-[11px] text-center leading-relaxed text-gold-deep">
        🎯 <strong className="text-gold-warm">Effe</strong>: chọn điểm chạm trên bi trắng –{' '}
        <em>Cao</em> = đẩy theo (follow), <em>Thấp</em> = rút lại (draw),{' '}
        <em>Trái/Phải</em> = xoáy lệch sau khi chạm băng.
        <br />
        <strong className="text-gold-warm">Lực</strong>: giới hạn lực tối đa khi kéo chuột.
      </p>

    </div>
  )
}
