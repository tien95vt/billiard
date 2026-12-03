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
import {
  drawTable,
  drawBall,
  drawCueSpinMarker,
  drawAimHelper,
  drawShotPreview,
  drawEditHandle,
  drawScoreFlash,
  drawFoulFlash,
} from '../utils/draw';
import {
  integrate,
  wallBounce,
  resolveCollision,
  distance,
  allStopped,
} from '../utils/physics';
import {
  CANVAS_W,
  CANVAS_H,
  TABLE,
  BALL_RADIUS as R,
  MAX_POWER,
  SPIN_ENERGY_LOSS_MAX,
  getInitialBalls,
} from '../constants';

const SCORE_FLASH_FRAMES = 55;
const FOUL_FLASH_FRAMES  = 45;

/**
 * @param {object} props
 * @param {number}  props.resetKey
 * @param {boolean} props.editMode
 * @param {number}  props.undoKey
 * @param {{current: Array}} props.undoBallsRef
 * @param {number}  props.shootKey            – bump to fire the shot
 * @param {Function} props.onShot             – called with snapshot[] when a shot fires
 * @param {Function} props.onShotEnd          – called with { scored } when balls stop
 * @param {{x,y}}   props.effe                – cue-ball spin offset
 * @param {number}  props.power               – 0..100 (percentage of MAX_POWER)
 * @param {null | {targetId,x,y}} props.contactPoint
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
  effe,
  power,
  contactPoint,
  onContactPointChange,
}) {
  const canvasRef = useRef(null);

  const G = useRef(buildInitialState());

  // Live refs for latest prop values (so tick/render see fresh data)
  const effeRef         = useRef(effe);
  const powerRef        = useRef(power);
  const contactPointRef = useRef(contactPoint);
  effeRef.current         = effe;
  powerRef.current        = power;
  contactPointRef.current = contactPoint;

  function buildInitialState() {
    return {
      balls:      getInitialBalls(),
      phase:      'aim',
      touched:    new Set(),
      scoreFlash: 0,
      foulFlash:  0,
      editTarget: null,
      editOffset: { x: 0, y: 0 },
    };
  }

  // Reset full game state
  useEffect(() => {
    G.current = buildInitialState();
  }, [resetKey]);

  // Enter/leave edit phase
  useEffect(() => {
    const g = G.current;
    if (editMode) {
      if (g.phase === 'aim') {
        g.phase      = 'edit';
        g.editTarget = null;
        onContactPointChange?.(null);
      }
    } else {
      if (g.phase === 'edit') {
        g.balls.forEach(b => resolveOverlap(b, g.balls));
        g.editTarget = null;
        g.phase      = 'aim';
      }
    }
  }, [editMode]);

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
    onContactPointChange?.(null);
  }, [undoKey, undoBallsRef]);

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

    // Ghost cue position = target + 2R along the contact direction
    const ghostX = target.x + cp.x * 2 * R;
    const ghostY = target.y + cp.y * 2 * R;

    // Shot direction: cue → ghost
    const dx = ghostX - cue.x;
    const dy = ghostY - cue.y;
    const dist = Math.hypot(dx, dy);
    if (dist < R) return;            // cue basically already at ghost — nothing to do

    const dirX = dx / dist;
    const dirY = dy / dist;

    // Snapshot for undo
    const snapshot = g.balls.map(b => ({ id: b.id, x: b.x, y: b.y }));

    // Apply effe & power
    const off = effeRef.current ?? { x: 0, y: 0 };
    const offMag = Math.hypot(off.x, off.y);
    const energyFactor = 1 - offMag * SPIN_ENERGY_LOSS_MAX;
    const rawPower = (powerRef.current / 100) * MAX_POWER;
    const speed    = rawPower * energyFactor;

    cue.vx    = dirX * speed;
    cue.vy    = dirY * speed;
    cue.spinX = off.x;
    cue.spinY = off.y;

    g.phase   = 'rolling';
    g.touched = new Set();
    onContactPointChange?.(null);

    onShot(snapshot);
  }, [shootKey]);

  // ── Render ────────────────────────────────────────────────────────────
  const render = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const g   = G.current;

    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
    drawTable(ctx);

    g.balls.forEach(b => drawBall(ctx, b));

    // Aim helper + shot preview
    const cp = contactPointRef.current;
    if (g.phase === 'aim' && cp) {
      const target = g.balls.find(b => b.id === cp.targetId);
      if (target) {
        const absCP = { x: target.x + cp.x * R, y: target.y + cp.y * R };
        drawAimHelper(ctx, g.balls[0], target, absCP);

        // Compute direction cue→ghost for the stick + power arc
        const ghostX = target.x + cp.x * 2 * R;
        const ghostY = target.y + cp.y * 2 * R;
        const cue = g.balls[0];
        const dx = ghostX - cue.x;
        const dy = ghostY - cue.y;
        const d  = Math.hypot(dx, dy);
        if (d > 0.5) {
          const rawPower = (powerRef.current / 100) * MAX_POWER;
          drawShotPreview(ctx, cue, dx / d, dy / d, rawPower);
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
  }, []);

  // ── Physics tick ─────────────────────────────────────────────────────
  const tick = useCallback(() => {
    const g = G.current;
    if (g.phase !== 'rolling') return;

    const balls = g.balls;

    balls.forEach(b => {
      integrate(b);
      wallBounce(b);
    });

    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < balls.length; i++) {
        for (let j = i + 1; j < balls.length; j++) {
          const hit = resolveCollision(balls[i], balls[j]);
          if (hit) {
            if (balls[i].id === 'cue') g.touched.add(balls[j].id);
            if (balls[j].id === 'cue') g.touched.add(balls[i].id);
          }
        }
      }
    }

    if (allStopped(balls)) {
      const scored = g.touched.has('red') && g.touched.has('yellow');
      g.touched = new Set();
      g.phase   = 'aim';

      balls.forEach(b => { b.spinX = 0; b.spinY = 0; });

      if (scored) g.scoreFlash = SCORE_FLASH_FRAMES;
      else        g.foulFlash  = FOUL_FLASH_FRAMES;

      onShotEnd({ scored });
    }
  }, [onShotEnd]);

  useGameLoop(() => {
    tick();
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
        onContactPointChange?.({ targetId: ball.id, x: nx, y: ny });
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
    target.x = clamp(pos.x + g.editOffset.x, TABLE.left + R, TABLE.right - R);
    target.y = clamp(pos.y + g.editOffset.y, TABLE.top  + R, TABLE.bottom - R);
    resolveOverlap(target, g.balls);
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
