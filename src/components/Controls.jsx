/**
 * Controls.jsx  –  Utility buttons (New Game, Undo, Edit) for the left sidebar.
 * The main "Thục Bi" (shoot) button lives in the right sidebar; see ShootButton.
 */

const baseBtn = `
  w-full font-bold tracking-wide rounded-lg px-3 py-2 text-sm
  transition-all duration-150 cursor-pointer
  shadow-[0_3px_10px_rgba(0,0,0,0.3),inset_0_1px_0_rgba(255,220,120,0.3)]
  hover:-translate-y-px active:translate-y-0
  disabled:opacity-50 disabled:cursor-not-allowed disabled:translate-y-0
`

export default function Controls({
  onNewGame,
  onToggleEdit,
  onUndo,
  editMode,
  canUndo,
  undoCount,
  disabled,
}) {
  return (
    <div className="flex flex-col gap-2">
      {/* New Game */}
      <button
        onClick={onNewGame}
        disabled={disabled || editMode}
        title="Bắt đầu ván mới"
        className={`${baseBtn} bg-gradient-to-br from-btn-a to-btn-b text-btn-text`}
      >
        🔄 Ván Mới
      </button>

      {/* Undo */}
      <button
        onClick={onUndo}
        disabled={!canUndo}
        title={canUndo ? `Hoàn tác cú đánh gần nhất (còn ${undoCount} bước)` : 'Không có gì để hoàn tác'}
        style={{
          background: 'linear-gradient(135deg, #4a5a78, #2a3550)',
          color:      '#e0e8f0',
        }}
        className={baseBtn}
      >
        ↶ Hoàn Tác
        {canUndo && undoCount > 1 && (
          <span
            className="ml-1.5 inline-flex items-center justify-center text-[10px] px-1.5 py-0.5 rounded-full align-middle"
            style={{ background: 'rgba(0,0,0,0.3)', color: '#c8d4e8' }}
          >
            {undoCount}
          </span>
        )}
      </button>

      {/* Edit / Done */}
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
        className={baseBtn}
      >
        {editMode ? '✓ Xong' : '✏️ Sắp Bi'}
      </button>
    </div>
  )
}
