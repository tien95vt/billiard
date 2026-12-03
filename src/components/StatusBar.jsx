/**
 * StatusBar.jsx  –  Game status / hint message.
 * Color changes based on message type (scored / foul / idle).
 */

/** @param {{ message: string }} props */
export default function StatusBar({ message }) {
  const colorClass =
    message.startsWith('🎯') ? 'text-score'        :
    message.startsWith('😅') ? 'text-foul'         :
    message.startsWith('✏️') ? 'text-accuracy'     :
    message.startsWith('↶')  ? 'text-gold'         :
                               'text-status-idle'

  return (
    <div
      className={`
        w-full min-h-9 flex items-center justify-center text-center
        text-sm rounded-lg px-5 py-2 transition-colors duration-300
        bg-black/35 border border-wood-divider
        ${colorClass}
      `}
    >
      {message}
    </div>
  )
}
