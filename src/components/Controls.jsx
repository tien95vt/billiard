/**
 * Controls.jsx  –  Game action buttons.
 */

/**
 * @param {{
 *   onNewGame:   () => void,
 *   onToggleEdit: () => void,
 *   editMode:    boolean,
 *   disabled?:   boolean,
 * }} props
 */
export default function Controls({ onNewGame, onToggleEdit, editMode, disabled }) {
  return (
    <div className="flex gap-2.5">
      <button
        onClick={onNewGame}
        disabled={disabled || editMode}
        title="Bắt đầu ván mới"
        className="
          font-bold tracking-wide rounded-lg px-6 py-2.5 text-sm
          transition-all duration-150 cursor-pointer
          bg-gradient-to-br from-btn-a to-btn-b text-btn-text
          shadow-[0_3px_10px_rgba(0,0,0,0.3),inset_0_1px_0_rgba(255,220,120,0.3)]
          hover:-translate-y-px active:translate-y-0
          disabled:opacity-50 disabled:cursor-not-allowed disabled:translate-y-0
        "
      >
        🔄 Ván Mới
      </button>

      <button
        onClick={onToggleEdit}
        disabled={disabled}
        title={editMode ? 'Hoàn tất sắp xếp' : 'Kéo bi đến vị trí mong muốn'}
        style={{
          background: editMode
            ? 'linear-gradient(135deg, #3a8a3a, #1f5c1f)'
            : 'linear-gradient(135deg, #6a4820, #3a2010)',
          color: editMode ? '#fff8e8' : '#f5e0c0',
        }}
        className="
          font-bold tracking-wide rounded-lg px-6 py-2.5 text-sm
          transition-all duration-150 cursor-pointer
          shadow-[0_3px_10px_rgba(0,0,0,0.3),inset_0_1px_0_rgba(255,220,120,0.3)]
          hover:-translate-y-px active:translate-y-0
          disabled:opacity-50 disabled:cursor-not-allowed disabled:translate-y-0
        "
      >
        {editMode ? '✓ Xong' : '✏️ Sắp Bi'}
      </button>
    </div>
  )
}
