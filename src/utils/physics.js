/**
 * physics.js
 * Pure physics functions – no React, no canvas, no side-effects.
 * All functions mutate ball objects in-place for performance.
 *
 * ════════════════════════════════════════════════════════════════════════════
 * COORDINATE & SPIN CONVENTION  (very important – everything below depends on it)
 * ════════════════════════════════════════════════════════════════════════════
 *
 *   Screen axes:  +x → right,  +y ↓ down
 *   Treat z as the "out of plane" axis used only for angular velocity.
 *
 *   ─── Side English (spinX) ────────────────────────────────────────────────
 *   spinX > 0 means RIGHT English (player chích đầu cơ vào BÊN PHẢI bi cái
 *   while aiming forward). The right face of the cue ball is pushed forward,
 *   so the cue ball spins about the z-axis. Working it out:
 *
 *       Cue stick force ≈ F = (0, -F0, 0)  (aimed "up" the screen)
 *       Applied at r    = (+R, 0, 0)       (right face)
 *       Torque τ = r × F = (0, 0, -R·F0)   → ωz = -K·spinX  (K > 0)
 *
 *   So spinX > 0 ⇒ ωz < 0. The velocity of any point on the ball's surface at
 *   position r = (rx, ry) due to this spin is:
 *
 *       v_spin = ω × r,  with ω = (0, 0, ωz)
 *       v_spin.x = -ωz · ry
 *       v_spin.y = +ωz · rx
 *
 *   This is the single source of truth for all the side-spin effects below.
 *
 *   ─── Vertical spin (spinY) ──────────────────────────────────────────────
 *   In a 2D top-down model we can't simulate a true horizontal rotation axis,
 *   so spinY is treated as an abstract parameter:
 *       spinY < 0  →  TOP spin (cao)   →  follow shot (cue continues forward
 *                                         after object-ball collision)
 *       spinY > 0  →  BACK spin (thấp) →  draw shot   (cue retreats)
 *   This affects ball-to-ball collisions and slightly modifies cushion rebound.
 * ════════════════════════════════════════════════════════════════════════════
 */

import {
  TABLE,
  BALL_RADIUS as R,
  FRICTION,
  WALL_RESTITUTION,
  BALL_RESTITUTION,
  MIN_VELOCITY,
  SPIN_FRICTION,
  SPIN_BOUNCE_FACTOR,
  SPIN_VERTICAL_BOUNCE,
  SPIN_COLLISION_FOLLOW,
  SPIN_THROW,
  MAX_POWER,
  SPIN_ENERGY_LOSS_MAX,
} from '../constants.js';

/**
 * Integrate velocity into position, apply rolling friction, decay spin.
 * Clamps velocity to zero below MIN_VELOCITY.
 */
export function integrate(ball) {
  ball.x  += ball.vx;
  ball.y  += ball.vy;
  ball.vx *= FRICTION;
  ball.vy *= FRICTION;

  // Spin decays slower than translational velocity
  if (ball.spinX) ball.spinX *= SPIN_FRICTION;
  if (ball.spinY) ball.spinY *= SPIN_FRICTION;

  if (Math.abs(ball.vx) < MIN_VELOCITY) ball.vx = 0;
  if (Math.abs(ball.vy) < MIN_VELOCITY) ball.vy = 0;

  if (ball.vx === 0 && ball.vy === 0) {
    ball.spinX = 0;
    ball.spinY = 0;
  }
}

/**
 * Reflect ball off table cushions.  Returns true if a bounce occurred.
 *
 * ─── Side spin → tangential kick at the cushion ─────────────────────────────
 * Plug r_contact (the ball's point of contact with the cushion) into
 * v_spin = ω × r and you get the velocity of that surface point.
 * Friction with the cushion acts OPPOSITE to that surface velocity, and that
 * friction force is what kicks the ball's CoM tangentially after rebound.
 *
 * With our convention (spinX > 0 ⇒ ωz < 0), for RIGHT English:
 *
 *   • LEFT cushion:   r = (-R, 0)
 *                     v_spin = (0, -ωz·R) = (0, +) = DOWN
 *                     friction on ball = UP  ⇒  vy -= sideKick
 *   • RIGHT cushion:  r = (+R, 0)
 *                     v_spin = (0, +ωz·R) = (0, -) = UP
 *                     friction on ball = DOWN ⇒  vy += sideKick
 *   • TOP cushion:    r = (0, -R)
 *                     v_spin = (+ωz·R, 0) = (-, 0) = LEFT
 *                     friction on ball = RIGHT⇒  vx += sideKick
 *   • BOTTOM cushion: r = (0, +R)
 *                     v_spin = (-ωz·R, 0) = (+, 0) = RIGHT
 *                     friction on ball = LEFT ⇒  vx -= sideKick
 *
 * Equivalently in billiards parlance: right English curves the ball to the
 * RIGHT of its travel direction after a cushion bounce ("running English").
 */
export function wallBounce(ball) {
  const e = WALL_RESTITUTION;
  let hit = null;

  if (ball.x - R < TABLE.left)   { ball.x = TABLE.left   + R; ball.vx =  Math.abs(ball.vx) * e; hit = 'left';   }
  if (ball.x + R > TABLE.right)  { ball.x = TABLE.right  - R; ball.vx = -Math.abs(ball.vx) * e; hit = 'right';  }
  if (ball.y - R < TABLE.top)    { ball.y = TABLE.top    + R; ball.vy =  Math.abs(ball.vy) * e; hit = 'top';    }
  if (ball.y + R > TABLE.bottom) { ball.y = TABLE.bottom - R; ball.vy = -Math.abs(ball.vy) * e; hit = 'bottom'; }

  if (!hit) return false;

  // ─── Side spin tangential kick ────────────────────────────────────────────
  if (ball.spinX !== 0) {
    const speed    = Math.hypot(ball.vx, ball.vy);
    const sideKick = ball.spinX * speed * SPIN_BOUNCE_FACTOR;

    if (hit === 'left')   ball.vy -= sideKick;
    if (hit === 'right')  ball.vy += sideKick;
    if (hit === 'top')    ball.vx += sideKick;
    if (hit === 'bottom') ball.vx -= sideKick;

    ball.spinX *= 0.7;  // partially absorbed by cushion friction
  }

  // ─── Top/back spin → small perpendicular-energy modifier ──────────────────
  // Top spin "grips" the cushion → ball comes off slightly faster.
  // Back spin "skids" → ball comes off slightly slower.
  if (ball.spinY !== 0) {
    const vMod = 1 - ball.spinY * SPIN_VERTICAL_BOUNCE;
    if (hit === 'left' || hit === 'right')  ball.vx *= vMod;
    if (hit === 'top'  || hit === 'bottom') ball.vy *= vMod;
    ball.spinY *= 0.85;
  }

  return true;
}

/**
 * Resolve elastic collision between two equal-mass balls + spin effects.
 * Returns true if a collision happened.
 *
 * Effects on the CUE ball (only when it's one of the two):
 *
 *   1. FOLLOW / DRAW (vertical spin spinY):
 *      Top spin keeps the cue moving in its original direction after the hit;
 *      back spin pushes the cue backward against its original direction.
 *
 *   2. THROW on the OBJECT ball (side spin spinX):
 *      The cue's surface at the contact point is moving tangentially due to
 *      its spin. Friction between the two balls drags the object ball in the
 *      direction of that surface motion. From v_spin = ω × r:
 *
 *          v_contact = (-ωz·n.y, ωz·n.x)        // n = collision normal
 *                    = (spinX·n.y, -spinX·n.x)  // since ωz = -K·spinX
 *
 *      So the object-ball throw kick vector is
 *
 *          (tx, ty) = (n.y, -n.x)               // n rotated 90° CW on screen
 *          obj.v += spinX · preSpeed · SPIN_THROW · (tx, ty)
 *
 *      Sanity check: cue with right English (spinX > 0) hitting an object
 *      directly EAST of it (n = (1,0)) gives (tx,ty) = (0,-1), so the object
 *      is thrown UP the screen. The cue's east face really does move UP
 *      (clockwise spin viewed from above), so the friction it exerts on the
 *      object also points UP. ✓
 */
export function resolveCollision(a, b) {
  const dx    = b.x - a.x;
  const dy    = b.y - a.y;
  const dist2 = dx * dx + dy * dy;
  const minD  = R * 2;

  if (dist2 >= minD * minD || dist2 === 0) return false;

  const dist = Math.sqrt(dist2);
  const nx   = dx / dist;
  const ny   = dy / dist;

  // Push apart so they no longer overlap
  const overlap = (minD - dist) * 0.5;
  a.x -= overlap * nx;
  a.y -= overlap * ny;
  b.x += overlap * nx;
  b.y += overlap * ny;

  const dvx = a.vx - b.vx;
  const dvy = a.vy - b.vy;
  const dot = dvx * nx + dvy * ny;
  if (dot <= 0) return false; // already separating

  // Save cue's pre-collision velocity for spin effects
  const cue = a.id === 'cue' ? a : (b.id === 'cue' ? b : null);
  const obj = cue ? (cue === a ? b : a) : null;
  let preDirX = 0, preDirY = 0, preSpeed = 0;
  if (cue) {
    preSpeed = Math.hypot(cue.vx, cue.vy);
    if (preSpeed > 0.01) {
      preDirX = cue.vx / preSpeed;
      preDirY = cue.vy / preSpeed;
    }
  }

  // ─── Elastic collision impulse ───────────────────────────────────────────
  const imp = (1 + BALL_RESTITUTION) * dot * 0.5;
  a.vx -= imp * nx;
  a.vy -= imp * ny;
  b.vx += imp * nx;
  b.vy += imp * ny;

  // ─── Spin effects on cue ──────────────────────────────────────────────────
  if (cue && preSpeed > 0.1) {
    // Follow / draw
    if (cue.spinY !== 0) {
      const followKick = -cue.spinY * preSpeed * SPIN_COLLISION_FOLLOW;
      cue.vx += preDirX * followKick;
      cue.vy += preDirY * followKick;
      cue.spinY *= 0.3;
    }

    // Throw on object ball – tangent is n rotated 90° CW on screen
    if (cue.spinX !== 0 && obj) {
      const tx =  ny;
      const ty = -nx;
      const throwKick = cue.spinX * preSpeed * SPIN_THROW;
      obj.vx += tx * throwKick;
      obj.vy += ty * throwKick;
      cue.spinX *= 0.85;
    }
  }

  return true;
}

/** Euclidean distance between two {x,y} objects */
export function distance(a, b) {
  return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
}

/** Returns true if all balls have zero velocity */
export function allStopped(balls) {
  return balls.every(b => b.vx === 0 && b.vy === 0);
}

/** Advance the balls one frame and record the cue ball's contacts in order. */
export function stepBalls(balls, touched) {
  for (const ball of balls) {
    integrate(ball);
    wallBounce(ball);
  }

  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < balls.length; i++) {
      for (let j = i + 1; j < balls.length; j++) {
        const a = balls[i];
        const b = balls[j];
        if (resolveCollision(a, b)) {
          if (a.id === 'cue') touched.add(b.id);
          if (b.id === 'cue') touched.add(a.id);
        }
      }
    }
  }
}

/** Build the initial stroke from the ghost-ball position and cue tip offset. */
export function createShot(cue, target, contactPoint, power, effe) {
  const ghost = {
    x: target.x + contactPoint.x * 2 * R,
    y: target.y + contactPoint.y * 2 * R,
  };
  const dx = ghost.x - cue.x;
  const dy = ghost.y - cue.y;
  const dist = Math.hypot(dx, dy);
  if (dist < R) return null;

  const { x: spinX, y: spinY } = effe ?? { x: 0, y: 0 };
  const energyFactor = 1 - Math.hypot(spinX, spinY) * SPIN_ENERGY_LOSS_MAX;
  const rawPower = power / 100 * MAX_POWER;
  const speed = rawPower * energyFactor;
  const dirX = dx / dist;
  const dirY = dy / dist;

  return {
    ghost, dirX, dirY, rawPower,
    motion: { vx: dirX * speed, vy: dirY * speed, spinX, spinY },
  };
}

/** Read the cue's outgoing motion from the same frame the live game would draw. */
export function predictCueExit(balls, shot, targetId) {
  const simulated = balls.map(ball => ({ ...ball }));
  const cue = simulated.find(ball => ball.id === 'cue');
  Object.assign(cue, shot.motion);
  const touched = new Set();

  while (!allStopped(simulated)) {
    stepBalls(simulated, touched);
    if (touched.size === 0) continue;

    const [firstContact] = touched;
    if (firstContact !== targetId) return null;
    if (Math.abs(cue.vx) < MIN_VELOCITY && Math.abs(cue.vy) < MIN_VELOCITY) return null;

    return { x: cue.x, y: cue.y, vx: cue.vx, vy: cue.vy };
  }

  return null;
}
