/**
 * GameCanvas.jsx
 * Owns all mutable game state (balls, aim, phase) inside a ref so the physics
 * loop never triggers React re-renders.  Fires prop callbacks when game events
 * happen (shot taken, carom scored, foul, reset requested).
 *
 * Effe (English / spin) and power-cap are passed in as props; they're read
 * via a ref so changes don't restart the game loop.
 *
 * Phases:
 *   'aim'     – default, drag-from-cue to shoot
 *   'rolling' – physics simulating after a shot
 *   'edit'    – manual ball-placement mode (drag any ball anywhere on the felt)
 */

import { useRef, useEffect, useCallback } from 'react';
import { useGameLoop }  from '../hooks/useGameLoop';
import {
  drawTable,
  drawBall,
  drawAimGuide,
  drawCueSpinMarker,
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
  POWER_SCALE,
  SPIN_ENERGY_LOSS_MAX,
  getInitialBalls,
} from '../constants';

// Flash durations (frames)
const SCORE_FLASH_FRAMES = 55;
const FOUL_FLASH_FRAMES  = 45;

/**
 * @param {object}   props
 * @param {number}   props.resetKey      – increment to reset the game
 * @param {boolean}  props.editMode      – true to enter manual ball-placement mode
 * @param {Function} props.onShot        – called when a shot is fired
 * @param {Function} props.onShotEnd     – called with { scored: bool } when balls stop
 * @param {{x:number,y:number}} props.effe – contact-point offset on the cue ball
 * @param {number}   props.powerCap      – 0..100, percentage of MAX_POWER allowed
 */
export default function GameCanvas({ resetKey, editMode, onShot, onShotEnd, effe, powerCap }) {
  const canvasRef = useRef(null);

  // ── Mutable game state (in ref → no re-renders from physics) ──────────────
  const G = useRef(buildInitialState());

  // Refs for live prop values
  const effeRef     = useRef(effe);
  const powerCapRef = useRef(powerCap);
  effeRef.current     = effe;
  powerCapRef.current = powerCap;

  function buildInitialState() {
    return {
      balls:      getInitialBalls(),
      phase:      'aim',
      aiming:     false,
      mx:         0,
      my:         0,
      power:      0,
      touched:    new Set(),
      scoreFlash: 0,
      foulFlash:  0,
      editTarget: null,                 // ball currently being dragged in edit mode
      editOffset: { x: 0, y: 0 },
    };
  }

  // Reset entire game state when parent increments resetKey
  useEffect(() => {
    G.current = buildInitialState();
  }, [resetKey]);

  // Enter/leave edit phase based on editMode prop
  useEffect(() => {
    const g = G.current;
    if (editMode) {
      // Can only enter edit mode from 'aim' phase
      if (g.phase === 'aim') {
        g.phase      = 'edit';
        g.aiming     = false;
        g.editTarget = null;
      }
    } else {
      // Leaving edit mode: return to aim, ensure no overlaps remain
      if (g.phase === 'edit') {
        g.balls.forEach(b => resolveOverlap(b, g.balls));
        g.editTarget = null;
        g.phase      = 'aim';
      }
    }
  }, [editMode]);

  // ── Render (called every frame) ───────────────────────────────────────────
  const render = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const g   = G.current;

    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
    drawTable(ctx);

    if (g.phase === 'aim' && g.aiming) {
      drawAimGuide(ctx, g.balls[0], g.mx, g.my, g.power);
    }

    g.balls.forEach(b => drawBall(ctx, b));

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

  // ── Physics tick ─────────────────────────────────────────────────────────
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

  // ── Coordinate mapping ────────────────────────────────────────────────────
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

  // ── Pointer handlers ─────────────────────────────────────────────────────
  const handlePointerDown = (e) => {
    e.preventDefault();
    const g = G.current;

    if (g.phase === 'edit') {
      const pos = toCanvasPos(e);
      // Pick the first ball whose center is within R of the click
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

    if (distance(pos, cue) < R * 3.5) {
      g.aiming = true;
      g.mx     = pos.x;
      g.my     = pos.y;
      g.power  = 0;
    }
  };

  const handlePointerMove = (e) => {
    e.preventDefault();
    const g = G.current;

    if (g.phase === 'edit') {
      if (!g.editTarget) return;
      const pos = toCanvasPos(e);
      const target = g.editTarget;
      // Move with the offset captured at drag-start so the ball doesn't snap
      target.x = clamp(pos.x + g.editOffset.x, TABLE.left + R, TABLE.right - R);
      target.y = clamp(pos.y + g.editOffset.y, TABLE.top  + R, TABLE.bottom - R);
      // Push apart from the other balls so we don't overlap mid-drag
      resolveOverlap(target, g.balls);
      return;
    }

    if (!g.aiming) return;

    const pos = toCanvasPos(e);
    g.mx = pos.x;
    g.my = pos.y;

    const dragPower = Math.min(distance(pos, g.balls[0]) / POWER_SCALE, MAX_POWER);
    const cap       = (powerCapRef.current / 100) * MAX_POWER;
    g.power         = Math.min(dragPower, cap);
  };

  const handlePointerUp = (e) => {
    e.preventDefault();
    const g = G.current;

    if (g.phase === 'edit') {
      g.editTarget = null;
      return;
    }

    if (!g.aiming) return;
    g.aiming = false;

    if (g.power < 0.8) return;

    const cue  = g.balls[0];
    const dx   = cue.x - g.mx;
    const dy   = cue.y - g.my;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < 4) return;

    // Apply effe & power
    const off    = effeRef.current ?? { x: 0, y: 0 };
    const offMag = Math.hypot(off.x, off.y);
    const energyFactor = 1 - offMag * SPIN_ENERGY_LOSS_MAX;

    const dirX  = dx / dist;
    const dirY  = dy / dist;
    const speed = g.power * energyFactor;

    cue.vx    = dirX * speed;
    cue.vy    = dirY * speed;
    cue.spinX = off.x;
    cue.spinY = off.y;

    g.phase   = 'rolling';
    g.touched = new Set();
    g.power   = 0;

    onShot();
  };

  const handlePointerLeave = () => {
    const g = G.current;
    g.aiming = false;
    g.editTarget = null;
  };

  // Cursor: grab in edit mode, crosshair in aim mode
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

/**
 * Iteratively push `target` away from any ball it overlaps, while keeping it
 * inside the table.  Converges in 1–2 passes for our 3-ball case.
 */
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
          // Exactly overlapping — push to the right by minDist
          target.x = other.x + minDist;
        } else {
          target.x = other.x + (dx / d) * minDist;
          target.y = other.y + (dy / d) * minDist;
        }
        moved = true;
      }
    }
    // Re-clamp to table after pushing
    target.x = clamp(target.x, TABLE.left + R, TABLE.right - R);
    target.y = clamp(target.y, TABLE.top  + R, TABLE.bottom - R);
    if (!moved) break;
  }
}
