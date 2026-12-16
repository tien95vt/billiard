/**
 * GameCanvas.jsx
 * Button-fired shot flow:
 *   1. Player picks a contact point on a target ball (click canvas OR widget).
 *   2. Player adjusts power slider + effe.
 *   3. Player presses the "Thục Bi" button in the sidebar → App bumps shootKey.
 *   4. This component's useEffect fires the cue at the ghost position implied
 *      by the contact point.
 *
 * Phases:
 *   'aim'     – waiting for input; can pick target contact + fire the shot
 *   'rolling' – physics running
 *   'edit'    – manual ball-placement mode
 */

import { useRef, useEffect, useCallback } from 'react';
import { useGameLoop }  from '../hooks/useGameLoop';
import { DRAW_PROFILES } from '../utils/cueTip.js';
import { getThreeBallAngleGeometry, measureCueExitAngle } from '../utils/shotGeometry.js';
import {
  drawTable,
  drawBall,
  drawCueSpinMarker,
  drawAimHelper,
  drawThreeBallAngleGuide,
  drawCueExitArrow,
  drawShotPreview,
  drawEditHandle,
  drawScoreFlash,
  drawFoulFlash,
} from '../utils/draw';
import {
  distance,
  allStopped,
  stepBalls,
  createShot,
  predictCueExit,
  projectContactOffset,
} from '../utils/physics';
import {
  CANVAS_W,
  CANVAS_H,
  TABLE,
  BALL_RADIUS as R,
  getInitialBalls,
} from '../constants';

const SCORE_FLASH_FRAMES = 55;
const FOUL_FLASH_FRAMES  = 45;

function snapshotBallCenters(balls) {
  return balls.map(({ id, x, y }) => ({ id, x, y }));
}

/**
 * @param {object} props
 * @param {number}  props.resetKey
 * @param {boolean} props.editMode
 * @param {number}  props.undoKey
 * @param {{current: Array}} props.undoBallsRef
 * @param {number}  props.shootKey            – bump to fire the shot
 * @param {Function} props.onShot             – called with the pre-shot ball centers and selected contact
 * @param {Function} props.onShotEnd          – called with { scored } when balls stop
 * @param {Function} props.onLayoutChange     – called with the current ball centers outside a shot
 * @param {{x,y}}   props.effe                – cue-ball spin offset
 * @param {string}   props.drawProfile         – selected draw stroke profile
 * @param {number}  props.power               – 0..100 (percentage of MAX_POWER)
 * @param {boolean} props.showThreeBallAngle  – whether to show the layout angle guide
 * @param {boolean} props.showCueExit         – whether to show the green exit guide
 * @param {Function} props.onCueExitReading   – called when the guide is recalculated
 * @param {null | {targetId, mode: 'cut', offset} | {targetId, x, y, offset}} props.contactPoint
 * @param {Function} props.onContactPointChange
 */
export default function GameCanvas({
  resetKey,
  editMode,
  undoKey,
  undoBallsRef,
  shootKey,
  onShot,
  onShotEnd,
  onLayoutChange,
  effe,
  drawProfile,
  power,
  showThreeBallAngle,
  showCueExit = true,
  onCueExitReading,
  contactPoint,
  onContactPointChange,
}) {
  const canvasRef = useRef(null);

  const G = useRef(buildInitialState());

  // Live refs for latest prop values (so tick/render see fresh data)
  const effeRef         = useRef(effe);
  const drawProfileRef  = useRef(drawProfile);
  const powerRef        = useRef(power);
  const showCueExitRef  = useRef(showCueExit);
  const contactPointRef = useRef(contactPoint);
  effeRef.current         = effe;
  drawProfileRef.current  = drawProfile;
  powerRef.current        = power;
  showCueExitRef.current  = showCueExit;
  contactPointRef.current = contactPoint;

  function buildInitialState() {
    return {
      balls:      getInitialBalls(),
      phase:      'aim',
      touched:    new Set(),
      aimPreview: null,
      scoreFlash: 0,
      foulFlash:  0,
      editTarget: null,
      editOffset: { x: 0, y: 0 },
    };
  }

  // Reset full game state
  useEffect(() => {
    G.current = buildInitialState();
    onLayoutChange?.(snapshotBallCenters(G.current.balls));
  }, [resetKey, onLayoutChange]);

  // Enter/leave edit phase
  useEffect(() => {
    const g = G.current;
    if (editMode) {
      if (g.phase === 'aim') {
        g.phase      = 'edit';
        g.editTarget = null;
        g.aimPreview = null;
        const cp = contactPointRef.current;
        if (cp && cp.mode !== 'cut') {
          // Keep the chosen cut relative to the current line of centers as balls move.
          onContactPointChange?.({ targetId: cp.targetId, mode: 'cut', offset: cp.offset });
        }
      }
    } else {
      if (g.phase === 'edit') {
        g.balls.forEach(b => resolveOverlap(b, g.balls));
        g.editTarget = null;
        g.phase      = 'aim';
        g.aimPreview = null;
        onLayoutChange?.(snapshotBallCenters(g.balls));
      }
    }
  }, [editMode, onLayoutChange, onContactPointChange]);

  // Undo: restore snapshot
  useEffect(() => {
    if (!undoKey) return;
    const snap = undoBallsRef?.current;
    if (!snap) return;
    const g = G.current;
    for (const ball of g.balls) {
      const s = snap.find(x => x.id === ball.id);
      if (s) {
        ball.x = s.x;
        ball.y = s.y;
        ball.vx = 0; ball.vy = 0;
        ball.spinX = 0; ball.spinY = 0;
      }
    }
    g.scoreFlash = 0;
    g.foulFlash  = 0;
    g.touched    = new Set();
    g.phase      = 'aim';
    g.aimPreview = null;
    onLayoutChange?.(snapshotBallCenters(g.balls));
  }, [undoKey, undoBallsRef, onLayoutChange]);

  // ── Fire the shot when shootKey changes ────────────────────────────────
  useEffect(() => {
    if (!shootKey) return;           // ignore initial mount
    const g = G.current;
    if (g.phase !== 'aim') return;

    const cp = contactPointRef.current;
    if (!cp) return;                 // nothing to aim at

    const target = g.balls.find(b => b.id === cp.targetId);
    if (!target) return;

    const cue = g.balls[0];
    const shot = createShot(cue, target, cp, powerRef.current, effeRef.current, drawProfileRef.current);
    if (!shot) return;

    // Snapshot for undo
    const snapshot = snapshotBallCenters(g.balls);

    Object.assign(cue, shot.motion);
    g.phase      = 'rolling';
    g.touched    = new Set();
    g.aimPreview = null;
    onContactPointChange?.(null);

    onShot(snapshot, cp);
  }, [shootKey]);

  // ── Render ────────────────────────────────────────────────────────────
  const render = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const g   = G.current;

    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
    drawTable(ctx);

    const cp = g.phase === 'rolling' ? null : contactPointRef.current;
    if (showThreeBallAngle && cp) {
      drawThreeBallAngleGuide(ctx, getThreeBallAngleGeometry(g.balls, cp.targetId));
    }
    g.balls.forEach(b => drawBall(ctx, b));

    // Aim helper + shot preview
    if (cp) {
      const target = g.balls.find(b => b.id === cp.targetId);
      if (target) {
        const cue = g.balls[0];
        const power = powerRef.current;
        const effe = effeRef.current;
        const drawProfile = drawProfileRef.current;
        const showCueExit = showCueExitRef.current;
        const previous = g.aimPreview;
        if (!previous || previous.cp !== cp || previous.power !== power || previous.effe !== effe
          || previous.drawProfile !== drawProfile || previous.showCueExit !== showCueExit) {
          const shot = createShot(cue, target, cp, power, effe, drawProfile);
          const exit = showCueExit && shot ? predictCueExit(g.balls, shot, target.id) : null;
          g.aimPreview = { cp, power, effe, drawProfile, showCueExit, shot, exit };
          onCueExitReading?.(exit ? {
            contactPoint: cp, power, effe, drawProfile,
            angle: measureCueExitAngle(cue, target, exit),
          } : null);
        }

        const { shot, exit } = g.aimPreview;
        const arrowOrigin = drawProfile === DRAW_PROFILES.SOFT ? target : null;
        if (shot && g.phase === 'aim') {
          drawAimHelper(ctx, cue, shot.ghost, shot.contact);
          drawCueExitArrow(ctx, exit, arrowOrigin);
          drawShotPreview(ctx, cue, shot.dirX, shot.dirY, shot.rawPower);
        } else {
          drawCueExitArrow(ctx, exit, arrowOrigin);
        }
      }
    }

    if (g.phase === 'aim') {
      drawCueSpinMarker(ctx, g.balls[0], effeRef.current);
    }

    if (g.phase === 'edit') {
      g.balls.forEach(b => drawEditHandle(ctx, b));
    }

    if (g.scoreFlash > 0) {
      drawScoreFlash(ctx, Math.min(g.scoreFlash / 30, 1));
      g.scoreFlash--;
    }
    if (g.foulFlash > 0) {
      drawFoulFlash(ctx, Math.min(g.foulFlash / 25, 1));
      g.foulFlash--;
    }
  }, [onCueExitReading, showThreeBallAngle]);

  // ── Physics tick ─────────────────────────────────────────────────────
  const tick = useCallback(() => {
    const g = G.current;
    if (g.phase !== 'rolling') return;

    const balls = g.balls;

    stepBalls(balls, g.touched);

    if (allStopped(balls)) {
      const scored = g.touched.has('red') && g.touched.has('yellow');
      g.touched = new Set();
      g.phase   = 'aim';

      balls.forEach(b => { b.spinX = 0; b.spinY = 0; });

      if (scored) g.scoreFlash = SCORE_FLASH_FRAMES;
      else        g.foulFlash  = FOUL_FLASH_FRAMES;

      onLayoutChange?.(snapshotBallCenters(balls));
      onShotEnd({ scored });
    }
  }, [onShotEnd, onLayoutChange]);

  useGameLoop((ticks) => {
    for (let index = 0; index < ticks; index++) tick();
    render();
  });

  // ── Coordinate mapping ────────────────────────────────────────────────
  const toCanvasPos = (e) => {
    const rect   = canvasRef.current.getBoundingClientRect();
    const scaleX = CANVAS_W / rect.width;
    const scaleY = CANVAS_H / rect.height;
    const src    = e.touches ? e.touches[0] : e;
    return {
      x: (src.clientX - rect.left) * scaleX,
      y: (src.clientY - rect.top)  * scaleY,
    };
  };

  // ── Pointer handlers ─────────────────────────────────────────────────
  //  aim phase → click a target ball to set contact point
  //  edit phase → drag any ball
  const handlePointerDown = (e) => {
    e.preventDefault();
    const g = G.current;

    if (g.phase === 'edit') {
      const pos = toCanvasPos(e);
      for (const ball of g.balls) {
        if (distance(pos, ball) <= R) {
          g.editTarget = ball;
          g.editOffset = { x: ball.x - pos.x, y: ball.y - pos.y };
          return;
        }
      }
      return;
    }

    if (g.phase !== 'aim') return;

    const pos = toCanvasPos(e);
    const cue = g.balls[0];

    // Click on a TARGET ball → set the contact point
    for (let i = 1; i < g.balls.length; i++) {
      const ball = g.balls[i];
      if (distance(pos, ball) <= R) {
        const dx = pos.x - ball.x;
        const dy = pos.y - ball.y;
        const d  = Math.hypot(dx, dy);
        let nx, ny;
        if (d < 0.01) {
          const ux = cue.x - ball.x;
          const uy = cue.y - ball.y;
          const ud = Math.hypot(ux, uy) || 1;
          nx = ux / ud;
          ny = uy / ud;
        } else {
          nx = dx / d;
          ny = dy / d;
        }
        const contact = { x: nx, y: ny };
        onContactPointChange?.({
          targetId: ball.id,
          ...contact,
          offset: projectContactOffset(cue, ball, contact),
        });
        return;
      }
    }
    // Clicking anywhere else in aim phase does nothing (button drives shots)
  };

  const handlePointerMove = (e) => {
    const g = G.current;
    if (g.phase !== 'edit') return;
    if (!g.editTarget) return;

    e.preventDefault();
    const pos = toCanvasPos(e);
    const target = g.editTarget;
    const { x: previousX, y: previousY } = target;
    target.x = clamp(pos.x + g.editOffset.x, TABLE.left + R, TABLE.right - R);
    target.y = clamp(pos.y + g.editOffset.y, TABLE.top  + R, TABLE.bottom - R);
    resolveOverlap(target, g.balls);
    if (target.x !== previousX || target.y !== previousY) {
      g.aimPreview = null;
      onLayoutChange?.(snapshotBallCenters(g.balls));
    }
  };

  const handlePointerUp = (e) => {
    const g = G.current;
    if (g.phase !== 'edit') return;
    e.preventDefault();
    g.editTarget = null;
  };

  const handlePointerLeave = () => {
    G.current.editTarget = null;
  };

  const cursor = editMode ? 'grab' : 'crosshair';

  return (
    <canvas
      ref={canvasRef}
      width={CANVAS_W}
      height={CANVAS_H}
      style={{ maxWidth: '100%', height: 'auto', display: 'block', cursor }}
      onMouseDown={handlePointerDown}
      onMouseMove={handlePointerMove}
      onMouseUp={handlePointerUp}
      onMouseLeave={handlePointerLeave}
      onTouchStart={handlePointerDown}
      onTouchMove={handlePointerMove}
      onTouchEnd={handlePointerUp}
    />
  );
}

// ─── Helpers (edit-mode geometry) ────────────────────────────────────────────

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function resolveOverlap(target, balls, maxIter = 6) {
  const minDist = 2 * R;
  for (let iter = 0; iter < maxIter; iter++) {
    let moved = false;
    for (const other of balls) {
      if (other === target) continue;
      const dx = target.x - other.x;
      const dy = target.y - other.y;
      const d  = Math.hypot(dx, dy);
      if (d < minDist) {
        if (d < 0.001) {
          target.x = other.x + minDist;
        } else {
          target.x = other.x + (dx / d) * minDist;
          target.y = other.y + (dy / d) * minDist;
        }
        moved = true;
      }
    }
    target.x = clamp(target.x, TABLE.left + R, TABLE.right - R);
    target.y = clamp(target.y, TABLE.top  + R, TABLE.bottom - R);
    if (!moved) break;
  }
}
