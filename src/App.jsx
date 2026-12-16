/**
 * App.jsx  –  Root component.
 * Shooting is now button-driven: player picks a contact point on a target ball,
 * adjusts the power slider + effe, and clicks "Thục Bi" to fire.  Direction is
 * computed automatically from the contact point (ghost-ball aiming).
 */

import { useState, useCallback, useRef } from 'react'
import GameCanvas             from './components/GameCanvas'
import Scoreboard             from './components/Scoreboard'
import StatusBar              from './components/StatusBar'
import Controls               from './components/Controls'
import Legend                 from './components/Legend'
import ThreeBallAngle         from './components/ThreeBallAngle'
import ToggleSwitch           from './components/ToggleSwitch'
import EffeSelector           from './components/EffeSelector'
import PowerSelector          from './components/PowerSelector'
import TargetContactSelector  from './components/TargetContactSelector'
import ShootButton            from './components/ShootButton'
import { DRAW_PROFILES }      from './utils/cueTip.js'

const IDLE_MSG    = '🎯 Chọn điểm chạm trên bi mục tiêu, chỉnh lực + effe, rồi nhấn "Thục Bi"'
const ROLLING_MSG = '🎱 Đang chạy…'
const EDIT_MSG    = '✏️ Kéo bi để sắp thế. Chọn bi trong ô Điểm chạm để xem góc.'
const UNDO_MSG    = '↶ Đã hoàn tác cú đánh gần nhất'
const NO_TARGET   = '⚠️ Chọn điểm chạm trên bi đỏ hoặc bi vàng trước khi thục'

const MAX_UNDO = 10
const exitAngleFormat = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 2 })

const cardClass = `
  rounded-xl px-4 py-3
  bg-gradient-to-br from-board-bg-a to-board-bg-b
  border border-wood-border
  shadow-[0_4px_20px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,200,100,0.1)]
`

export default function App() {
  const [score,        setScore]        = useState(0)
  const [shots,        setShots]        = useState(0)
  const [hiScore,      setHiScore]      = useState(0)
  const [status,       setStatus]       = useState(IDLE_MSG)
  const [rolling,      setRolling]      = useState(false)
  const [editMode,     setEditMode]     = useState(false)
  const [resetKey,     setResetKey]     = useState(0)

  const [effe,         setEffe]         = useState({ x: 0, y: 0 })
  const [drawProfile,  setDrawProfile]  = useState(DRAW_PROFILES.STRONG)
  const [power,        setPower]        = useState(70)          // % of MAX_POWER
  const [contactPoint, setContactPoint] = useState(null)
  const [ballCenters,  setBallCenters]  = useState([])
  const [showThreeBallAngle, setShowThreeBallAngle] = useState(true)
  const [showCueExit,  setShowCueExit]  = useState(true)
  const [cueExitReading, setCueExitReading] = useState(null)

  const [shootKey,     setShootKey]     = useState(0)

  // Undo
  const undoStack       = useRef([])
  const restoreBallsRef = useRef(null)
  const [undoCount, setUndoCount] = useState(0)
  const [undoKey,   setUndoKey]   = useState(0)

  const handleShot = useCallback((ballsSnapshot, shotContact) => {
    undoStack.current.push({
      balls:   ballsSnapshot,
      contactPoint: { ...shotContact },
      score,
      shots,
      hiScore,
    })
    if (undoStack.current.length > MAX_UNDO) undoStack.current.shift()
    setUndoCount(undoStack.current.length)

    setShots(s => s + 1)
    setStatus(ROLLING_MSG)
    setRolling(true)
  }, [score, shots, hiScore])

  const handleShotEnd = useCallback(({ scored }) => {
    setRolling(false)
    if (scored) {
      setScore(s => {
        const next = s + 1
        setHiScore(h => Math.max(h, next))
        return next
      })
      setStatus('🎯 Carom! Xuất sắc!')
    } else {
      setStatus('😅 Chưa chạm đủ 2 bi – thử lại!')
    }
  }, [])

  const handleNewGame = useCallback(() => {
    undoStack.current      = []
    restoreBallsRef.current = null
    setUndoCount(0)
    setScore(0)
    setShots(0)
    setRolling(false)
    setEditMode(false)
    setStatus(IDLE_MSG)
    setResetKey(k => k + 1)
    setEffe({ x: 0, y: 0 })
    setPower(70)
    setContactPoint(null)
  }, [])

  const handleToggleEdit = useCallback(() => {
    setEditMode(prev => {
      const next = !prev
      setStatus(next ? EDIT_MSG : IDLE_MSG)
      return next
    })
  }, [])

  const handleUndo = useCallback(() => {
    const snap = undoStack.current.pop()
    if (!snap) return
    setUndoCount(undoStack.current.length)
    setScore(snap.score)
    setShots(snap.shots)
    setHiScore(snap.hiScore)
    setStatus(UNDO_MSG)
    restoreBallsRef.current = snap.balls
    setContactPoint(snap.contactPoint)
    setUndoKey(k => k + 1)
  }, [])

  const handleShoot = useCallback(() => {
    if (!contactPoint) {
      setStatus(NO_TARGET)
      return
    }
    setShootKey(k => k + 1)
  }, [contactPoint])

  const activeTargetId = rolling ? null : contactPoint?.targetId
  const canUndo  = undoCount > 0 && !rolling && !editMode
  const canShoot = !!activeTargetId && !editMode
  const exitAngle = cueExitReading?.contactPoint === contactPoint
    && cueExitReading.power === power && cueExitReading.effe === effe
    && cueExitReading.drawProfile === drawProfile ? cueExitReading.angle : null
  // Remove floating-point noise before rounding an angle for display.
  const formattedExitAngle = exitAngle === null ? null : exitAngleFormat.format(Number(exitAngle.toFixed(9)))

  return (
    <div className="min-h-screen flex items-start justify-center p-3 select-none">
      <div className="flex flex-col gap-2.5 max-w-[1320px] w-full">

        {/* TOP: Title + Scoreboard */}
        <div className="flex items-center justify-between gap-6 flex-wrap">
          <header className="text-left">
            <h1 className="text-2xl font-black tracking-[3px] m-0 text-gold-light drop-shadow-[0_2px_12px_var(--color-title-glow)]">
              🎱 BIDA PHĂNG
            </h1>
            <p className="text-[10px] tracking-[4px] uppercase mt-0.5 text-gold-dim">
              Carom Libre · Tự Do
            </p>
          </header>
          <Scoreboard score={score} shots={shots} hiScore={hiScore} />
        </div>

        {/* MIDDLE: 3 columns */}
        <div className="flex gap-3 items-start justify-center flex-wrap">

          {/* Left sidebar: utility buttons + legend */}
          <div className="flex flex-col gap-2.5 w-[210px] shrink-0">
            <div className={cardClass}>
              <Controls
                onNewGame={handleNewGame}
                onToggleEdit={handleToggleEdit}
                onUndo={handleUndo}
                editMode={editMode}
                canUndo={canUndo}
                undoCount={undoCount}
                disabled={rolling}
              />
            </div>
            <div className={cardClass}>
              <Legend />
            </div>
            <div className={cardClass}>
              <ThreeBallAngle
                balls={ballCenters}
                targetId={activeTargetId}
                enabled={showThreeBallAngle}
                onToggle={() => setShowThreeBallAngle(value => !value)}
              />
            </div>
            <div className={cardClass}>
              <section aria-labelledby="cue-exit-title" className="px-3! py-2!">
                <div className="flex items-center justify-between gap-2">
                  <h2 id="cue-exit-title" className="text-[10px] tracking-[1.5px] uppercase font-semibold text-gold">
                    Hướng bi chủ
                  </h2>
                  <ToggleSwitch
                    label="Hiển thị hướng bi chủ sau va chạm"
                    checked={showCueExit}
                    onClick={() => setShowCueExit(value => !value)}
                  />
                </div>
                {showCueExit && activeTargetId && (
                  <div aria-live="polite" className="flex flex-col gap-1">
                    <p className="text-3xl leading-none font-black tabular-nums text-gold-light">
                      {formattedExitAngle === null
                        ? <span aria-label="Chưa có góc ra">—</span>
                        : `${formattedExitAngle}°`}
                    </p>
                    <p className="text-[11px] text-gold">
                      Trắng – {activeTargetId === 'red' ? 'Đỏ' : 'Vàng'} – Hướng ra
                    </p>
                  </div>
                )}
              </section>
            </div>
          </div>

          {/* Canvas */}
          <div className="rounded-xl overflow-hidden shadow-[0_8px_40px_rgba(0,0,0,0.7),0_0_0_2px_#5a3010,0_0_0_4px_#2a1508] shrink-0">
            <GameCanvas
              resetKey={resetKey}
              editMode={editMode}
              undoKey={undoKey}
              undoBallsRef={restoreBallsRef}
              shootKey={shootKey}
              onShot={handleShot}
              onShotEnd={handleShotEnd}
              onLayoutChange={setBallCenters}
              effe={effe}
              drawProfile={drawProfile}
              power={power}
              showThreeBallAngle={showThreeBallAngle}
              showCueExit={showCueExit}
              onCueExitReading={setCueExitReading}
              contactPoint={contactPoint}
              onContactPointChange={setContactPoint}
            />
          </div>

          {/* Right sidebar: setup widgets → shoot button */}
          <div className="flex flex-col gap-2.5 w-[210px] shrink-0">
            <div className={cardClass}>
              <PowerSelector value={power} onChange={setPower} />
            </div>
            <div className={cardClass}>
              <EffeSelector
                offset={effe}
                onChange={setEffe}
                drawProfile={drawProfile}
                onDrawProfileChange={setDrawProfile}
              />
            </div>
            <div className={cardClass}>
              <TargetContactSelector contactPoint={contactPoint} onChange={setContactPoint} />
            </div>
            <ShootButton onShoot={handleShoot} canShoot={canShoot} />
          </div>
        </div>

        {/* BOTTOM: Status */}
        <StatusBar message={status} />

      </div>
    </div>
  )
}
