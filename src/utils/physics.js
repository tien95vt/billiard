/**
 * physics.js
 * Physics functions shared by live shots and the preview.
 * The simulation step updates ball objects in place.
 *
 * ════════════════════════════════════════════════════════════════════════════
 * COORDINATE & SPIN CONVENTION  (very important – everything below depends on it)
 * ════════════════════════════════════════════════════════════════════════════
 *
 *   Screen axes:  +x → right,  +y ↓ down
 *   Treat z as the "out of plane" axis used only for angular velocity.
 *
 *   ─── Side English (spinX) ────────────────────────────────────────────────
 *   spinX > 0 means RIGHT English (the tip strikes the right side of the
 *   cue ball while aiming forward). The right face of the cue ball is pushed forward,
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
  CLOTH_DECELERATION,
  WALL_RESTITUTION,
  BALL_RESTITUTION,
  SPIN_FRICTION,
  SPIN_VERTICAL_BOUNCE,
  SPIN_COLLISION_FOLLOW,
  SPIN_THROW,
  MAX_POWER,
  SPIN_ENERGY_LOSS_MAX,
} from '../constants.js';
import { CUE_TIP_HEIGHTS, DRAW_PROFILES } from './cueTip.js';
import { centerDirection } from './shotGeometry.js';

const BALL_DIAMETER = 2 * R;
const MAX_IMPACTS_PER_FRAME = 16;
const MAX_SWEEP_TIME = 0.25;
const TIME_TOLERANCE = 1e-9;
// Solid sphere: I/(mR²) = 2/5 and Rω/v = (5/2) times the normalized tip offset.
const SPIN_ENERGY_RATIO = 5 / 2;
const CUSHION_SIDE_RETENTION = 0.7;
const CUSHION_VERTICAL_RETENTION = 0.85;
const IMPACT_SIDE_RETENTION = 0.85;
const IMPACT_VERTICAL_RETENTION = 0.3;
const DRAW_ANGLE_STEP = Math.PI / 8;
const MAX_CALIBRATED_MISS = 0.5;
const CONTACT_TOLERANCE = 1e-9;
const FIRST_FOLLOW_OFFSET = CUE_TIP_HEIGHTS.find(({ level }) => level === -1).offset;
const EXIT_CURVE_SEGMENTS = 12;
const CUSHIONS = [
  { axis: 'x', velocity: 'vx', limit: TABLE.left + R, outward: -1 },
  { axis: 'x', velocity: 'vx', limit: TABLE.right - R, outward: 1 },
  { axis: 'y', velocity: 'vy', limit: TABLE.top + R, outward: -1 },
  { axis: 'y', velocity: 'vy', limit: TABLE.bottom - R, outward: 1 },
];

function speedSquared(ball) {
  return ball.vx ** 2 + ball.vy ** 2;
}

function limitSpeedSquared(ball, limit) {
  const actual = speedSquared(ball);
  if (actual > limit) {
    const scale = Math.sqrt(limit / actual);
    ball.vx *= scale;
    ball.vy *= scale;
  }
}

function releasedSpinEnergy(incomingSpeedSquared, spin, retention) {
  return incomingSpeedSquared * SPIN_ENERGY_RATIO * spin ** 2 * (1 - retention ** 2);
}

function stopBall(ball) {
  ball.vx = 0;
  ball.vy = 0;
  ball.spinX = 0;
  ball.spinY = 0;
  if (ball.drawCalibration) ball.drawCalibration = null;
  if (ball.followCalibration) ball.followCalibration = null;
  if (ball.exitCurve) ball.exitCurve = null;
}

/** Reflect the normal velocity and adjust the along-rail velocity for spin at contact. */
function bounceOffCushion(ball, { axis, velocity, limit, outward }) {
  if (ball.drawCalibration) ball.drawCalibration = null;
  if (ball.followCalibration) ball.followCalibration = null;
  if (ball.exitCurve) ball.exitCurve = null;
  ball[axis] = limit;

  const tangent = axis === 'x' ? 'vy' : 'vx';
  const sideSign = axis === 'x' ? outward : -outward;
  const verticalFactor = 1 - ball.spinY * SPIN_VERTICAL_BOUNCE;
  const speedRetention = WALL_RESTITUTION * verticalFactor;
  const incomingEnergy = speedSquared(ball);

  // With zero spin, both components lose the same fraction of speed.
  ball[velocity] *= -speedRetention;
  // Follow lengthens the rebound along the rail and draw shortens it.
  ball[tangent] *= speedRetention * verticalFactor;
  // Each side-spin level shifts the signed rebound slope by a quarter.
  // The adjustment tends to zero as the normal speed tends to zero.
  ball[tangent] += sideSign * ball.spinX * Math.abs(ball[velocity]);

  if (ball.spinX || ball.spinY) {
    const availableEnergy = incomingEnergy * WALL_RESTITUTION ** 2
      + releasedSpinEnergy(incomingEnergy, ball.spinX, CUSHION_SIDE_RETENTION)
      + releasedSpinEnergy(incomingEnergy, ball.spinY, CUSHION_VERTICAL_RETENTION);
    limitSpeedSquared(ball, availableEnergy);
  }
  ball.spinX *= CUSHION_SIDE_RETENTION;
  ball.spinY *= CUSHION_VERTICAL_RETENTION;
}

function buildDrawCurve(cue, target, entryX, entryY, exitX, exitY, rightAngleMiss, speed) {
  const turn = exitX * entryY - exitY * entryX;
  const toTargetX = target.x - cue.x;
  const toTargetY = target.y - cue.y;
  const intersection = (exitX * toTargetY - exitY * toTargetX) / turn;
  const targetAlongExit = toTargetX * exitX + toTargetY * exitY;
  const distanceAlongExit = (entryX * exitX + entryY * exitY) * intersection - targetAlongExit;

  // Join the target-centered ray when the entry tangent reaches it in a short arc.
  const joinsTargetLine = intersection > CONTACT_TOLERANCE
    && intersection <= 2 * BALL_DIAMETER && distanceAlongExit >= 0;
  const lead = joinsTargetLine ? intersection : R;
  const tail = Math.max(R, lead / 2);
  let endX = cue.x + entryX * lead + exitX * tail;
  let endY = cue.y + entryY * lead + exitY * tail;
  // These control distances reproduce the original quadratic as a cubic.
  let entryControlDistance = 2 * lead / 3;
  let exitControlDistance = 2 * tail / 3;

  if (rightAngleMiss !== null && !joinsTargetLine) {
    // A fuller cut needs more room to move sideways with a gentler heading change.
    const nominalRun = BALL_DIAMETER * (3 + 2 * (MAX_CALIBRATED_MISS - rightAngleMiss));
    const runout = speed ** 2 / (2 * CLOTH_DECELERATION);
    const sidewaysTravel = Math.abs(toTargetX * exitY - toTargetY * exitX);
    // Preserve the existing curve through a three-quarter-ball hit. For thicker
    // hits, blend toward a shorter transition as the remaining runout decreases.
    const fullerCutWeight = Math.max(0, Math.min(1, (0.25 - rightAngleMiss) / 0.125));
    const shorterRun = Math.min(nominalRun, Math.max(sidewaysTravel, 0.68 * runout));
    const run = nominalRun + fullerCutWeight * (shorterRun - nominalRun);
    const rayDistance = run - targetAlongExit;
    endX = target.x + exitX * rayDistance;
    endY = target.y + exitY * rayDistance;
    entryControlDistance = run / 3;
    exitControlDistance = run / 3;
  }

  const first = { x: cue.x + entryX * entryControlDistance, y: cue.y + entryY * entryControlDistance };
  const second = { x: endX - exitX * exitControlDistance, y: endY - exitY * exitControlDistance };
  return sampleExitCurve(cue, first, second, { x: endX, y: endY }, exitX, exitY);
}

function sampleExitCurve(start, first, second, end, exitX, exitY) {
  const points = [];

  for (let i = 1; i <= EXIT_CURVE_SEGMENTS; i++) {
    const t = i / EXIT_CURVE_SEGMENTS;
    const s = 1 - t;
    points.push({
      x: s ** 3 * start.x + 3 * s * s * t * first.x + 3 * s * t * t * second.x + t ** 3 * end.x,
      y: s ** 3 * start.y + 3 * s * s * t * first.y + 3 * s * t * t * second.y + t ** 3 * end.y,
    });
  }

  return { points, index: 0, exitX, exitY };
}

function setExitCurveVelocity(ball, speed) {
  const curve = ball.exitCurve;
  const point = curve.points[curve.index];
  if (!point) {
    ball.vx = curve.exitX * speed;
    ball.vy = curve.exitY * speed;
    ball.exitCurve = null;
    return;
  }

  const dx = point.x - ball.x;
  const dy = point.y - ball.y;
  const length = Math.hypot(dx, dy);
  ball.vx = dx / length * speed;
  ball.vy = dy / length * speed;
}

function drawReferenceAngle(level, miss) {
  return (4 - level + miss * 8) * DRAW_ANGLE_STEP;
}

function applyDrawExit(cue, target, draw, tangentX, tangentY, signedMiss) {
  const miss = Math.abs(signedMiss);
  if (miss > MAX_CALIBRATED_MISS + CONTACT_TOLERANCE) return;

  const calibratedMiss = Math.min(miss, MAX_CALIBRATED_MISS);
  const angle = drawReferenceAngle(draw.level, calibratedMiss);
  const isRightAngle = Math.abs(angle - Math.PI / 2) <= CONTACT_TOLERANCE;
  const side = miss > CONTACT_TOLERANCE ? Math.sign(signedMiss) : Math.sign(cue.spinX) || 1;
  const speed = Math.hypot(cue.vx, cue.vy);
  const along = isRightAngle ? 0 : -Math.cos(angle);
  const across = isRightAngle ? side : side * Math.sin(angle);
  const exitX = draw.axisX * along - draw.axisY * across;
  const exitY = draw.axisY * along + draw.axisX * across;
  const tangentSpeed = Math.hypot(tangentX, tangentY);

  if (miss <= CONTACT_TOLERANCE || tangentSpeed <= CONTACT_TOLERANCE || speed === 0) {
    cue.vx = exitX * speed;
    cue.vy = exitY * speed;
    return;
  }

  const rightAngleMiss = isRightAngle ? calibratedMiss : null;
  cue.exitCurve = buildDrawCurve(cue, target, tangentX / tangentSpeed, tangentY / tangentSpeed, exitX, exitY, rightAngleMiss, speed);
  setExitCurveVelocity(cue, speed);
}

function applyFollowExit(cue, target, follow, signedMiss) {
  const miss = Math.abs(signedMiss);
  if (miss > MAX_CALIBRATED_MISS + CONTACT_TOLERANCE) return;
  const centeredStrong = follow.centered && !follow.softStroke;
  if (centeredStrong && miss <= CONTACT_TOLERANCE) return;

  const calibratedMiss = Math.min(miss, MAX_CALIBRATED_MISS);
  const halfBallDeflection = follow.softStroke ? Math.PI / 4 : Math.PI / 8;
  const deflection = centeredStrong
    ? Math.PI - (drawReferenceAngle(1, calibratedMiss) + DRAW_ANGLE_STEP / 2)
    : calibratedMiss / MAX_CALIBRATED_MISS * halfBallDeflection;
  const angle = Math.sign(signedMiss) * deflection;
  const along = Math.cos(angle);
  const across = Math.sin(angle);
  const speed = Math.hypot(cue.vx, cue.vy);
  const exitX = follow.axisX * along - follow.axisY * across;
  const exitY = follow.axisY * along + follow.axisX * across;

  if (!centeredStrong && miss > CONTACT_TOLERANCE && speed > 0) {
    // Ease from the collision position onto the ray through the target at impact.
    const offsetX = cue.x - target.x;
    const offsetY = cue.y - target.y;
    const lateralDistance = Math.abs(exitX * offsetY - exitY * offsetX);
    const forwardRun = 6 * R * calibratedMiss;
    const run = forwardRun + lateralDistance;
    const rayDistance = offsetX * exitX + offsetY * exitY + run;
    const end = { x: target.x + exitX * rayDistance, y: target.y + exitY * rayDistance };
    const control = run / 3;
    const first = { x: cue.x + cue.vx / speed * control, y: cue.y + cue.vy / speed * control };
    const second = { x: end.x - exitX * control, y: end.y - exitY * control };
    cue.exitCurve = sampleExitCurve(cue, first, second, end, exitX, exitY);
    setExitCurveVelocity(cue, speed);
    return;
  }

  cue.vx = exitX * speed;
  cue.vy = exitY * speed;
}

/**
 * Resolve a nearly elastic collision between equal-mass balls and apply spin effects.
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
 *      The throw uses a fraction of the normal impulse and applies the
 *      opposite impulse to the cue ball.
 *
 *      Sanity check: cue with right English (spinX > 0) hitting an object
 *      directly EAST of it (n = (1,0)) gives (tx,ty) = (0,-1), so the object
 *      is thrown UP the screen. The cue's east face really does move UP
 *      (clockwise spin viewed from above), so the friction it exerts on the
 *      object also points UP. ✓
 */
function resolveCollision(a, b) {
  const dx    = b.x - a.x;
  const dy    = b.y - a.y;
  const dist  = Math.hypot(dx, dy);
  if (dist === 0) return false;
  const nx   = dx / dist;
  const ny   = dy / dist;

  const dvx = a.vx - b.vx;
  const dvy = a.vy - b.vy;
  const dot = dvx * nx + dvy * ny;
  if (dot <= 0) return false; // already separating

  // Separate any overlap left by manual placement or floating-point error.
  const overlap = Math.max(0, BALL_DIAMETER - dist) / 2;
  a.x -= overlap * nx;
  a.y -= overlap * ny;
  b.x += overlap * nx;
  b.y += overlap * ny;

  // Save cue's pre-collision velocity for spin effects
  const cue = a.id === 'cue' ? a : (b.id === 'cue' ? b : null);
  const obj = cue ? (cue === a ? b : a) : null;
  const draw = cue?.drawCalibration;
  const follow = cue?.followCalibration;
  const calibration = draw ?? follow;
  const isCalibrated = calibration && calibration.targetId === obj.id && obj.vx === 0 && obj.vy === 0;
  if (draw) cue.drawCalibration = null;
  if (follow) cue.followCalibration = null;
  if (cue?.exitCurve) cue.exitCurve = null;

  let preDirX = 0, preDirY = 0, preSpeed = 0;
  if (cue) {
    preSpeed = Math.hypot(cue.vx, cue.vy);
    if (preSpeed > 0.01) {
      preDirX = cue.vx / preSpeed;
      preDirY = cue.vy / preSpeed;
    }
  }

  // ─── Normal collision impulse ────────────────────────────────────────────
  const imp = (1 + BALL_RESTITUTION) * dot * 0.5;
  a.vx -= imp * nx;
  a.vy -= imp * ny;
  b.vx += imp * nx;
  b.vy += imp * ny;

  // ─── Spin effects on cue ──────────────────────────────────────────────────
  if (cue && preSpeed > 0.1) {
    const cueNormalSpeed = cue.vx * nx + cue.vy * ny;
    const tangentX = cue.vx - cueNormalSpeed * nx;
    const tangentY = cue.vy - cueNormalSpeed * ny;
    const translationalEnergy = speedSquared(cue) + speedSquared(obj);
    // The cue-to-target normal points away from the cue ball's cutting side.
    const signedMiss = (cue === a ? 1 : -1) * (preDirY * nx - preDirX * ny);
    const centeredSoftFollow = isCalibrated && follow?.centered && follow.softStroke
      && Math.abs(signedMiss) <= MAX_CALIBRATED_MISS + CONTACT_TOLERANCE;
    const collisionSpinY = centeredSoftFollow ? FIRST_FOLLOW_OFFSET : cue.spinY;
    const collisionSpinX = cue.spinX;
    if (collisionSpinY !== 0) {
      const followKick = -collisionSpinY * preSpeed * SPIN_COLLISION_FOLLOW;
      cue.vx += preDirX * followKick;
      cue.vy += preDirY * followKick;
      cue.spinY *= IMPACT_VERTICAL_RETENTION;
    }

    if (collisionSpinX !== 0) {
      const throwKick = collisionSpinX * imp * SPIN_THROW * (cue === a ? 1 : -1);
      obj.vx += ny * throwKick;
      obj.vy -= nx * throwKick;
      cue.vx -= ny * throwKick;
      cue.vy += nx * throwKick;
      cue.spinX *= IMPACT_SIDE_RETENTION;
    }

    if (collisionSpinX || collisionSpinY) {
      const availableEnergy = translationalEnergy
        + releasedSpinEnergy(preSpeed ** 2, collisionSpinX, IMPACT_SIDE_RETENTION)
        + releasedSpinEnergy(preSpeed ** 2, collisionSpinY, IMPACT_VERTICAL_RETENTION);
      limitSpeedSquared(obj, availableEnergy);
      limitSpeedSquared(cue, Math.max(0, availableEnergy - speedSquared(obj)));
    }

    if (isCalibrated) {
      if (draw) applyDrawExit(cue, obj, draw, tangentX, tangentY, signedMiss);
      else applyFollowExit(cue, obj, follow, signedMiss);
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

/** Find the first approaching contact along the relative motion of a ball pair. */
function ballImpactTime(a, b) {
  const dx = b.ball.x - a.ball.x;
  const dy = b.ball.y - a.ball.y;
  const dvx = b.vx - a.vx;
  const dvy = b.vy - a.vy;
  const approach = dx * dvx + dy * dvy;
  if (approach >= 0) return Infinity;

  const separation = dx * dx + dy * dy - BALL_DIAMETER ** 2;
  if (separation <= 0) return 0;

  const speedSquared = dvx * dvx + dvy * dvy;
  const discriminant = approach ** 2 - speedSquared * separation;
  if (discriminant <= speedSquared * CONTACT_TOLERANCE) return Infinity;

  return separation / (Math.sqrt(discriminant) - approach);
}

function nextImpact(motions, remaining) {
  let next = null;
  for (const motion of motions) {
    const { ball } = motion;
    for (const cushion of CUSHIONS) {
      const velocity = motion[cushion.velocity];
      if (velocity * cushion.outward <= 0) continue;
      const time = Math.max(0, (cushion.limit - ball[cushion.axis]) / velocity);
      if (time <= remaining && (!next || time < next.time)) {
        next = { time, ball, cushion };
      }
    }
  }

  for (let i = 0; i < motions.length; i++) {
    for (let j = i + 1; j < motions.length; j++) {
      const a = motions[i];
      const b = motions[j];
      const time = ballImpactTime(a, b);
      if (time <= remaining && (!next || time < next.time)) {
        next = { time, a: a.ball, b: b.ball };
      }
    }
  }

  for (const { ball, vx, vy } of motions) {
    const curve = ball.exitCurve;
    if (!curve) continue;
    const waypoint = curve.points[curve.index];
    const time = distance(ball, waypoint) / Math.hypot(vx, vy);
    if (time <= remaining && (!next || time < next.time)) {
      next = { time, ball, waypoint };
    }
  }
  return next;
}

/** Advance one fixed tick in impact order, recording the cue ball's contacts. */
export function stepBalls(balls, touched, observeCueEvent) {
  let remaining = 1;
  let impacts = 0;
  while (remaining > TIME_TOLERANCE && impacts < MAX_IMPACTS_PER_FRAME) {
    let duration = Math.min(remaining, MAX_SWEEP_TIME);
    const motions = balls.map(ball => {
      const speed = Math.hypot(ball.vx, ball.vy);
      if (speed > 0) duration = Math.min(duration, speed / CLOTH_DECELERATION);
      return { ball, speed, vx: 0, vy: 0 };
    });
    // The sweep uses the mean speed over this short slice. Ending the slice
    // at the earliest stop makes unobstructed travel integrate exactly.
    for (const motion of motions) {
      if (motion.speed === 0) continue;
      const scale = 1 - CLOTH_DECELERATION * duration / (2 * motion.speed);
      motion.vx = motion.ball.vx * scale;
      motion.vy = motion.ball.vy * scale;
    }

    const impact = nextImpact(motions, duration);
    const sweepTime = impact?.time ?? duration;
    const moving = motions.filter(({ speed }) => speed > 0);
    let travel = sweepTime;
    if (impact && moving.length === 1) {
      // The sweep finds the exact contact distance against stationary objects.
      // Convert that distance to the arrival time under rolling deceleration.
      const { speed, vx, vy } = moving[0];
      const distanceToImpact = sweepTime * Math.hypot(vx, vy);
      const impactSpeed = Math.sqrt(Math.max(0, speed ** 2 - 2 * CLOTH_DECELERATION * distanceToImpact));
      travel = 2 * distanceToImpact / (speed + impactSpeed);
    }
    for (const { ball, speed, vx, vy } of motions) {
      if (speed === 0) continue;
      ball.x += vx * sweepTime;
      ball.y += vy * sweepTime;
      const speedAfterTravel = speed - CLOTH_DECELERATION * travel;
      if (speedAfterTravel <= CLOTH_DECELERATION * TIME_TOLERANCE) {
        stopBall(ball);
      } else {
        ball.vx *= speedAfterTravel / speed;
        ball.vy *= speedAfterTravel / speed;
      }
    }
    remaining -= travel;
    if (!impact) continue;
    impacts++;

    if (impact.cushion) {
      bounceOffCushion(impact.ball, impact.cushion);
      if (impact.ball.id === 'cue') observeCueEvent?.(impact.ball, 'cushion');
    } else if (impact.waypoint) {
      const { ball, waypoint } = impact;
      if (!ball.exitCurve) continue;
      const speed = Math.hypot(ball.vx, ball.vy);
      ball.x = waypoint.x;
      ball.y = waypoint.y;
      ball.exitCurve.index++;
      setExitCurveVelocity(ball, speed);
      observeCueEvent?.(ball, 'waypoint');
    } else {
      const { a, b } = impact;
      if (resolveCollision(a, b)) {
        const cue = a.id === 'cue' ? a : (b.id === 'cue' ? b : null);
        if (cue) {
          const targetId = cue === a ? b.id : a.id;
          touched.add(targetId);
          observeCueEvent?.(cue, 'ball', targetId);
        }
      }
    }
  }

  for (const ball of balls) {
    ball.spinX *= SPIN_FRICTION;
    ball.spinY *= SPIN_FRICTION;
  }
}

function aimAtSurface(cue, target, contactPoint) {
  const ghost = {
    x: target.x + contactPoint.x * 2 * R,
    y: target.y + contactPoint.y * 2 * R,
  };
  const dx = ghost.x - cue.x;
  const dy = ghost.y - cue.y;
  const dist = Math.hypot(dx, dy);
  if (dist < R) return null;

  return { ghost, dirX: dx / dist, dirY: dy / dist };
}

function aimAtCutOffset(cue, target, offset) {
  const dx = target.x - cue.x;
  const dy = target.y - cue.y;
  const dist = Math.hypot(dx, dy);
  if (dist === 0) return null;

  const diameter = 2 * R;
  const forwardX = dx / dist;
  const forwardY = dy / dist;

  // The signed miss distance varies from a full hit to one ball diameter.
  const missDistance = offset * Math.min(dist, diameter);
  const sin = missDistance / dist;
  const cos = Math.sqrt(1 - sin * sin);
  const dirX = forwardX * cos - forwardY * sin;
  const dirY = forwardY * cos + forwardX * sin;

  // Take the near intersection with the target's collision circle.
  const travel = dist * cos - Math.sqrt(diameter ** 2 - missDistance ** 2);
  const ghost = { x: cue.x + dirX * travel, y: cue.y + dirY * travel };
  return { ghost, dirX, dirY };
}

/** Project a direct table selection onto the horizontal contact control. */
export function projectContactOffset(cue, target, contactPoint) {
  const aim = aimAtSurface(cue, target, contactPoint);
  if (!aim) return 0;

  const dx = target.x - cue.x;
  const dy = target.y - cue.y;
  const offset = (dx * aim.dirY - dy * aim.dirX) / (2 * R);
  return Math.max(-1, Math.min(1, offset));
}

/** Build the initial stroke from the selected aim and cue tip offset. */
export function createShot(cue, target, contactPoint, power, effe, drawProfile = DRAW_PROFILES.STRONG) {
  const aim = contactPoint.mode === 'cut'
    ? aimAtCutOffset(cue, target, contactPoint.offset)
    : aimAtSurface(cue, target, contactPoint);
  if (!aim) return null;

  const { ghost, dirX, dirY } = aim;
  const contact = { x: (target.x + ghost.x) / 2, y: (target.y + ghost.y) / 2 };
  const { x: spinX, y: selectedSpinY } = effe ?? { x: 0, y: 0 };
  const selectedHeight = CUE_TIP_HEIGHTS.find(height => height.offset === selectedSpinY);
  const isSoftStroke = drawProfile === DRAW_PROFILES.SOFT;
  const effectiveLevel = isSoftStroke && selectedHeight?.level > 0
    ? Math.max(0, selectedHeight.level - 2)
    : selectedHeight?.level;
  const spinY = CUE_TIP_HEIGHTS.find(height => height.level === effectiveLevel)?.offset ?? selectedSpinY;
  const isFollow = selectedHeight?.level < 0;
  const isCentered = selectedHeight?.level === 0;
  const axis = effectiveLevel > 0 || isFollow || isCentered ? centerDirection(cue, target) : null;
  const calibration = axis && {
    targetId: target.id,
    axisX: axis.x,
    axisY: axis.y,
  };
  const drawCalibration = calibration && effectiveLevel > 0 ? { ...calibration, level: effectiveLevel } : null;
  const followCalibration = calibration && (isFollow || isCentered) ? {
    ...calibration,
    centered: isCentered,
    softStroke: isSoftStroke,
  } : null;
  const speedFactor = 1 - Math.hypot(spinX, spinY) * SPIN_ENERGY_LOSS_MAX;
  const rawPower = power / 100 * MAX_POWER;
  const speed = rawPower * speedFactor;

  return {
    ghost, contact, dirX, dirY, rawPower,
    motion: { vx: dirX * speed, vy: dirY * speed, spinX, spinY, drawCalibration, followCalibration, exitCurve: null },
  };
}

/** Preview the cue ball using the same collision and motion steps as play. */
export function predictCueExit(balls, shot, targetId) {
  const simulated = balls.map(ball => ({ ...ball }));
  const cue = simulated.find(ball => ball.id === 'cue');
  Object.assign(cue, shot.motion);
  const touched = new Set();
  let exit = null;
  let path = null;
  let pathEnded = false;

  function appendPosition(ball) {
    if (distance(path.at(-1), ball) > CONTACT_TOLERANCE) {
      path.push({ x: ball.x, y: ball.y });
    }
  }

  function observe(ball, event, otherId) {
    if (path) {
      if (!pathEnded) {
        appendPosition(ball);
        pathEnded = event !== 'waypoint';
      }
    } else if (event === 'ball' && otherId === targetId && touched.size === 1 && ball.exitCurve) {
      path = [{ x: ball.x, y: ball.y }];
    }
  }

  while (!allStopped(simulated)) {
    stepBalls(simulated, touched, observe);
    const stopped = cue.vx === 0 && cue.vy === 0;

    if (!exit && touched.size > 0) {
      const [firstContact] = touched;
      if (firstContact !== targetId) return null;
      exit = { x: cue.x, y: cue.y, vx: cue.vx, vy: cue.vy };
      if (!path) return stopped ? null : exit;
    }
    if (path && (pathEnded || stopped)) {
      if (!pathEnded) appendPosition(cue);
      return path.length > 1 ? { ...exit, path } : null;
    }
  }

  return null;
}
