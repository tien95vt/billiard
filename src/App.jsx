/**
 * App.jsx  –  Root component.
 * Owns all React state (score, shots, hi-score, status, resetKey, effe,
 * powerCap, editMode).  Passes callbacks + settings to GameCanvas.
 */

import { useState, useCallback } from 'react'
import GameCanvas     from './components/GameCanvas'
import Scoreboard     from './components/Scoreboard'
import StatusBar      from './components/StatusBar'
import Controls       from './components/Controls'
import Legend         from './components/Legend'
import EffeSelector   from './components/EffeSelector'
import PowerSelector  from './components/PowerSelector'

const IDLE_MSG    = '🎱 Nhấn & kéo chuột từ bi trắng để nhắm – thả để đánh!'
const ROLLING_MSG = '🎱 Đang chạy…'
const EDIT_MSG    = '✏️ Đang sắp bi – kéo các bi đến vị trí mong muốn, xong nhấn "Xong"'

export default function App() {
  const [score,    setScore]    = useState(0)
  const [shots,    setShots]    = useState(0)
  const [hiScore,  setHiScore]  = useState(0)
  const [status,   setStatus]   = useState(IDLE_MSG)
  const [rolling,  setRolling]  = useState(false)
  const [editMode, setEditMode] = useState(false)
  const [resetKey, setResetKey] = useState(0)

  // Effe & power-cap
  const [effe,     setEffe]     = useState({ x: 0, y: 0 })
  const [powerCap, setPowerCap] = useState(100)

  const handleShot = useCallback(() => {
    setShots(s => s + 1)
    setStatus(ROLLING_MSG)
    setRolling(true)
  }, [])

  const handleShotEnd = useCallback(({ scored }) => {
    setRolling(false)
    if (scored) {
      setScore(s => {
        const next = s + 1
        setHiScore(h => Math.max(h, next))
        return next
      })
      setStatus('🎯 Carom! Xuất sắc! Tiếp tục nào…')
    } else {
      setStatus('😅 Bi trắng chưa chạm đủ 2 bi mục tiêu – thử lại!')
    }
  }, [])

  const handleNewGame = useCallback(() => {
    setScore(0)
    setShots(0)
    setRolling(false)
    setEditMode(false)
    setStatus(IDLE_MSG)
    setResetKey(k => k + 1)
    setEffe({ x: 0, y: 0 })
    setPowerCap(100)
  }, [])

  const handleToggleEdit = useCallback(() => {
    setEditMode(prev => {
      const next = !prev
      setStatus(next ? EDIT_MSG : IDLE_MSG)
      return next
    })
  }, [])

  return (
    <div className="min-h-screen flex justify-center">
      <div className="flex flex-col items-center gap-3.5 px-5 py-6 select-none">

        {/* Title */}
        <header className="text-center">
          <h1 className="text-3xl font-black tracking-[4px] m-0 text-gold-light drop-shadow-[0_2px_12px_var(--color-title-glow)]">
            🎱 BIDA PHĂNG
          </h1>
          <p className="text-[11px] tracking-[5px] uppercase mt-1 text-gold-dim">
            Carom Libre · Tự Do
          </p>
        </header>

        {/* Scoreboard */}
        <Scoreboard score={score} shots={shots} hiScore={hiScore} />

        {/* Game canvas */}
        <div className="rounded-xl overflow-hidden shadow-[0_8px_40px_rgba(0,0,0,0.7),0_0_0_2px_#5a3010,0_0_0_4px_#2a1508]">
          <GameCanvas
            resetKey={resetKey}
            editMode={editMode}
            onShot={handleShot}
            onShotEnd={handleShotEnd}
            effe={effe}
            powerCap={powerCap}
          />
        </div>

        {/* Status */}
        <StatusBar message={status} />

        {/* Power + Effe panel */}
        <div
          className="
            flex flex-row items-stretch gap-6 px-6 py-4 rounded-xl
            bg-gradient-to-br from-board-bg-a to-board-bg-b
            border border-wood-border
            shadow-[0_4px_20px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,200,100,0.1)]
          "
        >
          <PowerSelector value={powerCap} onChange={setPowerCap} />
          <div className="w-px bg-wood-divider" />
          <EffeSelector  offset={effe}    onChange={setEffe} />
        </div>

        {/* Buttons */}
        <Controls
          onNewGame={handleNewGame}
          onToggleEdit={handleToggleEdit}
          editMode={editMode}
          disabled={rolling}
        />

        {/* Legend */}
        <Legend />

      </div>
    </div>
  )
}
