import assert from 'node:assert/strict';
import test from 'node:test';
import {
  BALL_RADIUS, BALL_RESTITUTION, CLOTH_DECELERATION, MAX_POWER, SPIN_ENERGY_LOSS_MAX,
  SPIN_THROW, TABLE_W,
  SPIN_FRICTION, SPIN_VERTICAL_BOUNCE, TABLE, WALL_RESTITUTION, getInitialBalls,
} from '../constants.js';
import { CUE_SIDE_SPIN_LEVELS, CUE_TIP_HEIGHTS, DRAW_PROFILES } from './cueTip.js';
import { allStopped, createShot, predictCueExit, projectContactOffset, stepBalls } from './physics.js';
import { centerDirection, cueExitDirection, measureCueExitAngle, measureThreeBallAngle } from './shotGeometry.js';
import { CONTACT_EDGE_STEP, contactOffsetAtStep } from './targetContact.js';

function ball(id, x, y) {
  return { id, x, y, vx: 0, vy: 0, spinX: 0, spinY: 0 };
}

function assertNear(actual, expected) {
  assert.ok(Math.abs(actual - expected) < 1e-9, `Expected ${actual} to be close to ${expected}`);
}

function drawExitAngle(axis, exit) {
  const along = axis.dirX * exit.vx + axis.dirY * exit.vy;
  const across = axis.dirX * exit.vy - axis.dirY * exit.vx;
  return Math.atan2(Math.abs(across), -along) * 180 / Math.PI;
}

function traceShot(balls, shot) {
  const liveBalls = structuredClone(balls);
  const cue = liveBalls.find(ball => ball.id === 'cue');
  Object.assign(cue, shot.motion);
  const touched = new Set();
  const events = [];

  for (let frame = 0; frame < 600 && !allStopped(liveBalls); frame++) {
    stepBalls(liveBalls, touched, (movingCue, type, targetId) => {
      const { x, y, exitCurve } = movingCue;
      events.push({ type, targetId, position: { x, y }, curving: Boolean(exitCurve) });
    });
  }
  assert.ok(allStopped(liveBalls), 'Expected the shot to finish within 600 frames');

  return { cue, events, touched };
}

test('doubling launch speed quadruples free roll distance and stopping occurs before unreachable contact', () => {
  const cue = ball('cue', 200, 250);
  const farTarget = ball('red', 420, 250);
  const cut = { mode: 'cut', offset: 0 };
  const shots = [10, 20].map(power => createShot(cue, farTarget, cut, power, { x: 0, y: 0 }));
  const [slow, fast] = shots.map(shot => traceShot([cue, farTarget], shot));
  const freeDistance = slow.cue.x - cue.x;
  assert.equal(slow.touched.size + fast.touched.size, 0);
  assertNear(freeDistance, shots[0].motion.vx ** 2 / (2 * CLOTH_DECELERATION));
  assertNear(fast.cue.x - cue.x, 4 * freeDistance);
  const full = createShot(cue, farTarget, cut, 100);
  assertNear(full.motion.vx ** 2 / (2 * CLOTH_DECELERATION), 5 * TABLE_W);

  const almostStopped = { ...cue, vx: CLOTH_DECELERATION / 4 };
  const closeTarget = ball('red', cue.x + 2 * BALL_RADIUS + 0.01, cue.y);
  const touched = new Set();
  stepBalls([almostStopped, closeTarget], touched);
  assert.equal(touched.size, 0);
  assert.equal(almostStopped.vx, 0);
  assertNear(almostStopped.x, cue.x + CLOTH_DECELERATION / 32);
});

test('the same power transfers less speed to a farther stationary target', () => {
  const cue = ball('cue', 220, 250);
  const releasedSpeeds = [];
  for (const distance of [55, 160]) {
    const target = ball('red', cue.x + distance, cue.y);
    const shot = createShot(cue, target, { mode: 'cut', offset: 0 }, 50);
    const liveBalls = [{ ...cue, ...shot.motion }, target];
    const touched = new Set();
    while (touched.size === 0 && !allStopped(liveBalls)) {
      stepBalls(liveBalls, touched, (movingCue, type) => {
        if (type !== 'ball') return;
        const impactSpeed = Math.sqrt(shot.motion.vx ** 2 - 2 * CLOTH_DECELERATION * (distance - 2 * BALL_RADIUS));
        assertNear(movingCue.vx, 0.01 * impactSpeed);
        assertNear(target.vx, 0.99 * impactSpeed);
        releasedSpeeds.push(target.vx);
      });
    }
  }
  assert.equal(releasedSpeeds.length, 2);
  assert.ok(releasedSpeeds[0] > releasedSpeeds[1]);
});

test('thick and thin hits split speed and free runout between the balls by the actual contact', () => {
  const cases = [];
  for (const miss of [0.25, 0.5, 0.875]) {
    const cue = { ...ball('cue', 400, 230), vx: 4 };
    const projection = Math.sqrt(1 - miss ** 2);
    const red = ball('red', cue.x + 2 * BALL_RADIUS * projection, cue.y + 2 * BALL_RADIUS * miss);
    const starts = [cue, red].map(({ x, y }) => ({ x, y }));
    const touched = new Set();
    let cueSpeed;
    let redSpeed;
    do {
      stepBalls([cue, red], touched, (movingCue, type) => {
        if (type !== 'ball') return;
        cueSpeed = Math.hypot(movingCue.vx, movingCue.vy);
        redSpeed = Math.hypot(red.vx, red.vy);
      });
    } while (!allStopped([cue, red]));

    assert.deepEqual([...touched], ['red']);
    assertNear(cueSpeed, 4 * Math.hypot(miss, 0.01 * projection));
    assertNear(redSpeed, 4 * 0.99 * projection);
    const travel = [cue, red].map(({ x, y }, index) => Math.hypot(x - starts[index].x, y - starts[index].y));
    assertNear(travel[0], cueSpeed ** 2 / (2 * CLOTH_DECELERATION));
    assertNear(travel[1], redSpeed ** 2 / (2 * CLOTH_DECELERATION));
    cases.push(travel);
  }
  assert.ok(cases[0][0] < cases[1][0] && cases[1][0] < cases[2][0]);
  assert.ok(cases[0][1] > cases[1][1] && cases[1][1] > cases[2][1]);
});

test('two moving balls conserve normal momentum and separate at 98 percent of approach speed', () => {
  const cue = { ...ball('cue', 400, 230), vx: 7 };
  const red = { ...ball('red', cue.x + 2 * BALL_RADIUS, cue.y), vx: -3 };
  let collisions = 0;
  stepBalls([red, cue], new Set(), (movingCue, type) => {
    assert.equal(type, 'ball');
    assertNear(movingCue.vx + red.vx, 4);
    assertNear(red.vx - movingCue.vx, 9.8);
    assert.ok(movingCue.vx ** 2 + red.vx ** 2 < 7 ** 2 + 3 ** 2);
    collisions++;
  });
  assert.equal(collisions, 1);
});

test('side-spin throw uses a paired impulse limited by the normal hit', () => {
  const cue = { ...ball('cue', 400, 230), vx: 5, spinX: 0.5 };
  const red = ball('red', cue.x + 2 * BALL_RADIUS, cue.y);
  let collisions = 0;
  stepBalls([cue, red], new Set(), (movingCue, type) => {
    assert.equal(type, 'ball');
    assertNear(red.vy, -5 * 0.99 * 0.5 * SPIN_THROW);
    assertNear(movingCue.vy + red.vy, 0);
    collisions++;
  });
  assert.equal(collisions, 1);
});

test('a zero-spin cushion preserves 85 percent of speed and 72.25 percent of free runout', () => {
  const boundary = TABLE.right - BALL_RADIUS;
  const cue = { ...ball('cue', boundary, 230), vx: 5 };
  let reboundSpeed;
  while (!allStopped([cue])) {
    stepBalls([cue], new Set(), ({ vx }, type) => {
      assert.equal(type, 'cushion');
      assert.equal(reboundSpeed, undefined);
      reboundSpeed = -vx;
    });
  }
  assertNear(reboundSpeed / 5, 0.85);
  const runoutWithoutBounce = 5 ** 2 / (2 * CLOTH_DECELERATION);
  assertNear((boundary - cue.x) / runoutWithoutBounce, 0.7225);
});

test('a stun cut retains its tangent and a small forward component at impact', () => {
  const cue = ball('cue', 200, 250);
  const yellow = ball('yellow', 400, 250);
  const balls = [cue, yellow];
  const cp = { x: -Math.sqrt(1 - 0.65 ** 2), y: 0.65 };
  const shot = createShot(cue, yellow, cp, 70, { x: 0, y: 0 }, DRAW_PROFILES.SOFT);
  const exit = predictCueExit(balls, shot, 'yellow');

  assert.ok(exit);
  assert.ok(exit.vx > 0 && exit.vy > 0);
  const nx = (yellow.x - shot.ghost.x) / (2 * BALL_RADIUS);
  const ny = (yellow.y - shot.ghost.y) / (2 * BALL_RADIUS);
  const normal = exit.vx * nx + exit.vy * ny;
  const tangent = exit.vy * nx - exit.vx * ny;
  const incomingNormal = shot.dirX * nx + shot.dirY * ny;
  const incomingTangent = shot.dirY * nx - shot.dirX * ny;
  assertNear(normal / tangent, (1 - BALL_RESTITUTION) / 2 * incomingNormal / incomingTangent);
});

test('fractional stun exits match the first-touch geometry at different powers', () => {
  const cue = ball('cue', 200, 250);
  const red = ball('red', 400, 250);

  for (const fraction of [1 / 2, 9 / 16, 5 / 8, 11 / 16, 3 / 4, 13 / 16, 7 / 8, 15 / 16]) {
    for (const side of [-1, 1]) {
      for (const power of [40, 70, 100]) {
        const offset = side * (1 - fraction);
        const shot = createShot(cue, red, { mode: 'cut', offset }, power, { x: 0, y: 0 }, DRAW_PROFILES.SOFT);
        const ordinary = { ...shot, motion: { ...shot.motion, followCalibration: null } };
        const exit = predictCueExit([cue, red], ordinary, 'red');
        assert.ok(exit, `Expected an exit for ${fraction} at ${power}% power`);

        const nominalFraction = 1 - Math.abs(shot.dirY * (red.x - cue.x)) / (2 * BALL_RADIUS);
        assertNear(nominalFraction, fraction);

        const cross = shot.dirX * exit.vy - shot.dirY * exit.vx;
        const dot = shot.dirX * exit.vx + shot.dirY * exit.vy;
        const cutAngle = Math.asin(1 - fraction);
        const forward = Math.cos(cutAngle) * (1 - BALL_RESTITUTION) / 2;
        const turn = Math.atan2(Math.sin(cutAngle), forward) - cutAngle;
        assertNear(Math.atan2(cross, dot), side * turn);
        const aimOffset = Math.asin(2 * BALL_RADIUS * (1 - fraction) / (red.x - cue.x));
        const expectedAngle = 180 - (turn + aimOffset) * 180 / Math.PI;
        assertNear(measureCueExitAngle(cue, red, exit), expectedAngle);
      }
    }
  }
});

test('follow and draw point in opposite directions on a straight hit', () => {
  const cue = ball('cue', 200, 250);
  const yellow = ball('yellow', 400, 250);
  const balls = [cue, yellow];
  const cp = { x: -1, y: 0 };
  const preview = spinY => predictCueExit(
    balls, createShot(cue, yellow, cp, 70, { x: 0, y: spinY }), 'yellow',
  );

  assert.ok(preview(-0.85).vx > 0);
  assert.ok(preview(0.85).vx < 0);
  assert.ok(preview(0).vx > 0 && preview(0).vx < 0.15);
});

test('the Cu lê table matches preview and play at every tip height on both cut sides', () => {
  const cue = ball('cue', 200, 250);
  const red = ball('red', 296, 178);
  const exitAngles = [
    [1, 180, 180],
    [15 / 16, 174.375, 177.1875],
    [7 / 8, 168.75, 174.375],
    [13 / 16, 163.125, 171.5625],
    [3 / 4, 157.5, 168.75],
    [11 / 16, 151.875, 165.9375],
    [5 / 8, 146.25, 163.125],
    [9 / 16, 140.625, 160.3125],
    [1 / 2, 135, 157.5],
    [0.8, 162, 171],
  ];

  for (const [overlap, softAngle, strongAngle] of exitAngles) {
    for (const [profile, expectedAngle] of [[DRAW_PROFILES.SOFT, softAngle], [DRAW_PROFILES.STRONG, strongAngle]]) {
      const tips = CUE_TIP_HEIGHTS.filter(({ level }) => level < 0 || (level === 0 && profile === DRAW_PROFILES.SOFT));
      for (const { offset: spinY } of tips) {
        for (const side of [-1, 1]) {
          for (const power of [60, 80, 100]) {
            const shot = createShot(cue, red, { mode: 'cut', offset: side * (1 - overlap) }, power, { x: 0, y: spinY }, profile);
            const balls = [{ ...red }, { ...cue }];
            const exit = predictCueExit(balls, shot, red.id);
            assert.ok(exit);
            assertNear(measureCueExitAngle(cue, red, exit), expectedAngle);
            const direction = cueExitDirection(exit);
            const across = 0.8 * direction.y + 0.6 * direction.x;
            if (overlap === 1) assertNear(across, 0);
            else {
              assert.equal(Math.sign(across), side);
              const { x, y } = exit.path.at(-1);
              assertNear((x - red.x) * direction.y - (y - red.y) * direction.x, 0);
            }

            const movingCue = balls[1];
            Object.assign(movingCue, shot.motion);
            const touched = new Set();
            while (touched.size === 0 && !allStopped(balls)) stepBalls(balls, touched);
            assert.deepEqual([...touched], [red.id]);
            const { x, y, vx, vy } = movingCue;
            const { path, ...collisionFrame } = exit;
            assert.deepEqual(collisionFrame, { x, y, vx, vy });
            assert.equal(Boolean(path), overlap < 1);
          }
        }
      }
    }
  }
});

test('centered half-ball hits use the approved heading for each hand in preview and play', () => {
  const layouts = [
    [ball('cue', 239, 250), ball('red', 606, 250)],
    [ball('cue', 200, 250), ball('yellow', 380, 325)],
  ];

  for (const [cue, target] of layouts) {
    const axis = centerDirection(cue, target);
    for (const [profile, expected] of [[DRAW_PROFILES.SOFT, 135], [DRAW_PROFILES.STRONG, 168.75]]) {
      for (const side of [-1, 1]) {
        for (const power of [40, 70, 100]) {
          const cut = { mode: 'cut', offset: side * 0.5 };
          const shot = createShot(cue, target, cut, power, { x: 0, y: 0 }, profile);
          const balls = [{ ...target }, { ...cue, ...shot.motion }];
          const exit = predictCueExit([cue, target], shot, target.id);
          assertNear(measureCueExitAngle(cue, target, exit), expected);
          assert.equal(shot.motion.spinY, 0);
          const direction = cueExitDirection(exit);
          assert.equal(Math.sign(axis.x * direction.y - axis.y * direction.x), side);

          const touched = new Set();
          let rollingExit = null;
          while (!rollingExit && !allStopped(balls)) {
            stepBalls(balls, touched, (movingCue, event) => {
              if (!rollingExit && !movingCue.exitCurve && event !== 'cushion') {
                rollingExit = { vx: movingCue.vx, vy: movingCue.vy };
              }
            });
          }
          assert.deepEqual([...touched], [target.id]);
          assertNear(measureCueExitAngle(cue, target, rollingExit), expected);
          if (profile === DRAW_PROFILES.SOFT) {
            const follow = createShot(cue, target, cut, power, { x: 0, y: -0.1875 }, profile);
            const followExit = predictCueExit([cue, target], follow, target.id);
            assertNear(measureCueExitAngle(cue, target, followExit), expected);
          }
        }
      }
    }
  }
});

test('all Tay cu lê tips settle on the same line for long 9/16 and 15/16 cuts', () => {
  const cue = ball('cue', 239, 250);
  const red = ball('red', 606, 250);
  const yellow = ball('yellow', 695, 336.5);
  const layouts = [
    { balls: [cue, red, yellow], offset: 7 / 16, angle: 140.625 },
    { balls: getInitialBalls(), offset: 1 / 16, angle: 174.375 },
  ];

  for (const { balls, offset, angle } of layouts) {
    const [white, target] = balls;
    const cut = { mode: 'cut', offset };
    for (const { offset: spinY } of CUE_TIP_HEIGHTS.filter(({ level }) => level <= 0)) {
      const shot = createShot(white, target, cut, 70, { x: 0, y: spinY }, DRAW_PROFILES.SOFT);
      const exit = predictCueExit(balls, shot, target.id);
      assertNear(measureCueExitAngle(white, target, exit), angle);
    }
  }
});

test('the centered Tay gân table matches preview and live exit on both cut sides', () => {
  const cue = ball('cue', 200, 250);
  const target = ball('yellow', 380, 325);
  const axis = centerDirection(cue, target);
  const angles = [
    [1 / 2, 168.75],
    [17 / 32, 163.125],
    [9 / 16, 157.5],
    [5 / 8, 146.25],
    [11 / 16, 135],
    [3 / 4, 123.75],
    [13 / 16, 112.5],
    [7 / 8, 101.25],
    [15 / 16, 90],
    [31 / 32, 84.375],
  ];

  for (const [overlap, expectedAngle] of angles) {
    for (const side of [-1, 1]) {
      const cut = { mode: 'cut', offset: side * (1 - overlap) };
      const shot = createShot(cue, target, cut, 70, { x: 0, y: 0 }, DRAW_PROFILES.STRONG);
      const exit = predictCueExit([cue, target], shot, target.id);
      assertNear(measureCueExitAngle(cue, target, exit), expectedAngle);
      assert.equal(Math.sign(axis.x * exit.vy - axis.y * exit.vx), side);

      const movingCue = { ...cue, ...shot.motion };
      const balls = [{ ...target }, movingCue];
      const touched = new Set();
      while (touched.size === 0 && !allStopped(balls)) stepBalls(balls, touched);
      assert.deepEqual([...touched], [target.id]);
      const { x, y, vx, vy } = movingCue;
      assert.deepEqual(exit, { x, y, vx, vy });
    }
  }

  const full = createShot(cue, target, { mode: 'cut', offset: 0 }, 70, { x: 0, y: 0 }, DRAW_PROFILES.STRONG);
  const fullExit = predictCueExit([cue, target], full, target.id);
  assert.ok(Math.hypot(fullExit.vx, fullExit.vy) < 0.15);
  assert.deepEqual([...traceShot([cue, target], full).touched], [target.id]);
});

test('centered shots outside their calibrated contact use the ordinary collision response', () => {
  const cue = ball('cue', 200, 250);
  const red = ball('red', 380, 325);
  const movingRed = { ...red, vy: 1.1 };
  const cases = [
    [DRAW_PROFILES.SOFT, 0.51, red],
    [DRAW_PROFILES.STRONG, 0.51, red],
    [DRAW_PROFILES.SOFT, 0.5, movingRed],
    [DRAW_PROFILES.STRONG, 0.5, movingRed],
  ];

  for (const [profile, offset, target] of cases) {
    const shot = createShot(cue, target, { mode: 'cut', offset }, 70, { x: 0, y: 0 }, profile);
    const ordinary = { ...shot, motion: { ...shot.motion, followCalibration: null } };
    const balls = [cue, target];
    assert.deepEqual(predictCueExit(balls, shot, target.id), predictCueExit(balls, ordinary, target.id));
  }
});

test('a Cu lê half-ball shot reaches the yellow ball on the target-centered ray', () => {
  const cue = ball('cue', 355.5, 250);
  const red = ball('red', 603.5, 250);
  const yellow = ball('yellow', 696.5, 344.5);
  const balls = [cue, red, yellow];
  const shot = createShot(cue, red, { mode: 'cut', offset: 0.5 }, 70, { x: 0, y: -0.75 }, DRAW_PROFILES.SOFT);
  const { path } = predictCueExit(balls, shot, red.id);

  assert.ok(path?.length > 3, 'Expected a transition from the cue center at impact');
  assertNear(path[0].x, shot.ghost.x);
  assertNear(path[0].y, shot.ghost.y);
  for (const point of path.slice(-2)) {
    assertNear(point.x - red.x, point.y - red.y);
  }
  const end = path.at(-1);
  assertNear(Math.hypot(end.x - yellow.x, end.y - yellow.y), 2 * BALL_RADIUS);

  const { events, touched } = traceShot(balls, shot);
  assert.deepEqual([...touched], [red.id, yellow.id]);
  const secondContact = events.findIndex(event => event.targetId === yellow.id);
  assert.deepEqual(path, events.slice(0, secondContact + 1).map(event => event.position));
});

test('the Cu lê guide ends at an early impact or where the cue stops in the transition', () => {
  const cut = { mode: 'cut', offset: 0.5 };
  const tip = { x: 0, y: -0.75 };
  const railY = TABLE.bottom - BALL_RADIUS;
  const cue = ball('cue', 200, 250);
  const red = ball('red', 360, 250);
  const yellow = ball('yellow', 355, 289);
  const cases = [
    { balls: [cue, red], power: 23, endEvent: null },
    { balls: [cue, red, yellow], power: 70, endEvent: 'ball' },
    { balls: [{ ...cue, y: railY - 36 }, { ...red, y: railY - 36 }], power: 70, endEvent: 'cushion' },
  ];

  for (const { balls, power, endEvent } of cases) {
    const [white, target] = balls;
    const shot = createShot(white, target, cut, power, tip, DRAW_PROFILES.SOFT);
    const { path } = predictCueExit(balls, shot, red.id);
    const { cue: stoppedCue, events } = traceShot(balls, shot);
    assert.ok(path.length >= 3);
    assert.equal(events[0].targetId, red.id);
    if (endEvent) {
      const impact = events.findIndex((event, index) => index > 0 && event.type !== 'waypoint');
      assert.equal(events[impact].type, endEvent);
      assert.ok(events[impact - 1].curving);
      assert.equal(events[impact].curving, false);
      assert.deepEqual(path, events.slice(0, impact + 1).map(event => event.position));
    } else {
      assert.ok(events.every(event => event.curving));
      assert.equal(stoppedCue.exitCurve, null);
      assert.deepEqual(path, [...events.map(event => event.position), { x: stoppedCue.x, y: stoppedCue.y }]);
    }
  }
});

test('Cu lê preserves the impact speed and falls back on thin cuts or moving targets', () => {
  const cue = ball('cue', 200, 250);
  const red = ball('red', 380, 250);
  const tip = { x: 0.25, y: -0.75 };
  const direct = createShot(cue, red, { mode: 'cut', offset: 0.5 }, 70, tip);
  const thin = createShot(cue, red, { mode: 'cut', offset: 0.51 }, 70, tip);
  const ordinary = shot => ({ ...shot, motion: { ...shot.motion, followCalibration: null } });
  const directExit = predictCueExit([cue, red], direct, red.id);
  const ordinaryExit = predictCueExit([cue, red], ordinary(direct), red.id);
  assertNear(Math.hypot(directExit.vx, directExit.vy), Math.hypot(ordinaryExit.vx, ordinaryExit.vy));

  for (const [shot, target] of [[thin, red], [direct, { ...red, vy: 1.1 }]]) {
    const balls = [cue, target];
    const exit = predictCueExit(balls, shot, target.id);
    assert.ok(exit);
    assert.deepEqual(exit, predictCueExit(balls, ordinary(shot), target.id));
  }
});

test('the Cu lê calibration clears at a stop, a cushion, or an intervening ball', () => {
  const cue = ball('cue', 200, 250);
  const red = ball('red', 400, 250);
  const cut = { mode: 'cut', offset: 0 };
  const tip = { x: 0, y: -0.75 };
  const weak = createShot(cue, red, cut, 10, tip);
  assert.ok(weak.motion.followCalibration);
  assert.equal(traceShot([cue, red], weak).cue.followCalibration, null);
  assert.equal(predictCueExit([cue, red], weak, red.id), null);

  const yellow = ball('yellow', 300, 250);
  const blocked = createShot(cue, red, cut, 70, tip);
  const blockedBalls = [{ ...cue, ...blocked.motion }, { ...red }, yellow];
  const touched = new Set();
  while (touched.size === 0 && !allStopped(blockedBalls)) stepBalls(blockedBalls, touched);
  assert.deepEqual([...touched], [yellow.id]);
  assert.equal(blockedBalls[0].followCalibration, null);

  const boundary = TABLE.right - BALL_RADIUS;
  const nearCushion = { ...cue, x: boundary - 2 };
  const target = { ...red, x: boundary - 32 };
  const bank = createShot(nearCushion, target, cut, 100, tip);
  bank.motion.vx = 20;
  const balls = [nearCushion, target];
  const exit = predictCueExit(balls, bank, target.id);
  assert.ok(exit);
  const ordinary = { ...bank, motion: { ...bank.motion, followCalibration: null } };
  assert.deepEqual(exit, predictCueExit(balls, ordinary, target.id));

  const bankBalls = [{ ...nearCushion, ...bank.motion }, { ...target }];
  let cueReachedCushion = false;
  stepBalls(bankBalls, new Set(), (movingCue, type) => {
    if (type !== 'cushion') return;
    cueReachedCushion = true;
    assert.equal(movingCue.followCalibration, null);
  });
  assert.ok(cueReachedCushion);
});

test('all 20 calibrated draw angles match the live rolling direction at three powers', () => {
  const cue = ball('cue', 200, 250);
  const red = ball('red', 248, 214);
  const axis = { dirX: 0.8, dirY: -0.6 };
  const targets = [0.5, 0.375, 0.25, 0.125, 0];
  const expectedAngles = [
    [157.5, 135, 112.5, 90, 67.5],
    [135, 112.5, 90, 67.5, 45],
    [112.5, 90, 67.5, 45, 22.5],
    [90, 67.5, 45, 22.5, 0],
  ];

  for (const [index, angles] of expectedAngles.entries()) {
    const level = index + 1;
    const y = CUE_TIP_HEIGHTS.find(height => height.level === level).offset;
    for (const [cutIndex, miss] of targets.entries()) {
      const expected = angles[cutIndex];
      for (const power of [80, 90, 100]) {
        for (const side of miss === 0 ? [1] : [-1, 1]) {
          const shot = createShot(cue, red, { mode: 'cut', offset: side * miss }, power, { x: 0, y });
          const preview = predictCueExit([cue, red], shot, 'red');
          assert.ok(preview, `Expected draw level ${level} at ${1 - miss} overlap and ${power}% power`);
          const liveCue = { ...cue, ...shot.motion };
          const liveTarget = { ...red };
          const touched = new Set();
          let rollingExit;
          const liveBalls = [liveCue, liveTarget];
          for (let frame = 0; frame < 600 && !rollingExit && !allStopped(liveBalls); frame++) {
            stepBalls(liveBalls, touched, (movingCue, event) => {
              if ((miss === 0 && event === 'ball') || (event === 'waypoint' && !movingCue.exitCurve)) {
                rollingExit = { vx: movingCue.vx, vy: movingCue.vy };
              }
            });
          }
          assert.deepEqual([...touched], ['red']);
          assert.ok(rollingExit, `Expected draw level ${level} to finish rolling at ${1 - miss} overlap and ${power}% power`);
          assertNear(drawExitAngle(axis, rollingExit), expected);
          if (expected !== 0) {
            assert.equal(Math.sign(axis.dirX * rollingExit.vy - axis.dirY * rollingExit.vx), side);
          }
        }
      }
    }
  }
});

test('a calibrated full draw follows the side spin without changing its angle', () => {
  const cue = ball('cue', 200, 250);
  const red = ball('red', 400, 250);
  const aim = { mode: 'cut', offset: 0 };
  for (const side of [-1, 1]) {
    const shot = createShot(cue, red, aim, 70, { x: side * 0.25, y: 0.5625 });
    const exit = predictCueExit([cue, red], shot, 'red');
    assertNear(drawExitAngle(shot, exit), 22.5);
    assert.equal(Math.sign(exit.vy), side);
  }
});

test('calibration redirects the cue without changing its outgoing speed', () => {
  const cue = ball('cue', 200, 250);
  const red = ball('red', 400, 250);
  const shot = createShot(cue, red, { mode: 'cut', offset: 0.5 }, 70, { x: 0, y: 0.75 });
  const calibrated = predictCueExit([cue, red], shot, 'red');
  const baseline = predictCueExit([cue, red], {
    ...shot, motion: { ...shot.motion, drawCalibration: null },
  }, 'red');

  assertNear(Math.hypot(calibrated.vx, calibrated.vy), Math.hypot(baseline.vx, baseline.vy));
  assert.ok(Math.hypot(calibrated.vx - baseline.vx, calibrated.vy - baseline.vy) > 1);
});

for (const { offset, y, profile } of [
  { offset: 0.5, y: 0.75, profile: DRAW_PROFILES.STRONG },
  { offset: 0.375, y: 0.5625, profile: DRAW_PROFILES.STRONG },
  { offset: 0.25, y: 0.375, profile: DRAW_PROFILES.STRONG },
  { offset: 0.25, y: 0.75, profile: DRAW_PROFILES.SOFT },
]) {
  test(`a ${profile} draw at tip offset ${y} and ${1 - offset} overlap reaches yellow on the 90° line`, () => {
    const cue = ball('cue', 200, 200);
    const red = ball('red', 566, 200);
    const yellow = ball('yellow', red.x, 336.5);
    const balls = [cue, red, yellow];
    const layoutAngle = measureThreeBallAngle(balls, 'red');
    const shot = createShot(cue, red, { mode: 'cut', offset }, 85, { x: 0, y }, profile);
    const initial = structuredClone(balls);
    const exit = predictCueExit(balls, shot, 'red');
    const { path } = exit;
    assert.deepEqual(balls, initial);
    assert.ok(path.length > 3);
    assertNear(path[0].x, shot.ghost.x);
    assertNear(path[0].y, shot.ghost.y);
    const entryX = path[1].x - path[0].x;
    const entryY = path[1].y - path[0].y;
    const normalX = red.x - path[0].x;
    const normalY = red.y - path[0].y;
    const normalComponent = (entryX * normalX + entryY * normalY)
      / (Math.hypot(entryX, entryY) * 2 * BALL_RADIUS);
    // The first segment approximates the tangent at the start of the curve.
    assert.ok(entryY > 0 && Math.abs(normalComponent) < Math.sin(4 * Math.PI / 180));

    const end = path.at(-1);
    const previous = path.at(-2);
    assert.equal(layoutAngle, 90);
    assertNear(measureCueExitAngle(cue, red, exit), layoutAngle);
    assertNear(drawExitAngle({ dirX: 1, dirY: 0 }, {
      vx: end.x - previous.x, vy: end.y - previous.y,
    }), layoutAngle);
    assertNear(previous.x, red.x);
    assertNear(end.x, red.x);
    assertNear(end.y, yellow.y - 2 * BALL_RADIUS);

    const { events, touched } = traceShot(balls, shot);
    assert.deepEqual([...touched], ['red', 'yellow']);
    assert.equal(events[0].targetId, 'red');
    const nextImpact = events.findIndex((event, index) => index > 0 && event.type !== 'waypoint');
    assert.equal(events[nextImpact]?.targetId, 'yellow');
    assert.deepEqual(path, events.slice(0, nextImpact + 1).map(event => event.position));
  });
}

test('the soft draw profile subtracts two levels down to the ordinary centered response', () => {
  const cue = ball('cue', 200, 200);
  const red = ball('red', 380, 200);
  const cut = { mode: 'cut', offset: 0.25 };

  for (const { level, offset } of CUE_TIP_HEIGHTS.filter(({ level }) => level > 0)) {
    const effectiveLevel = Math.max(0, level - 2);
    const expectedOffset = CUE_TIP_HEIGHTS.find(height => height.level === effectiveLevel).offset;
    const soft = createShot(cue, red, cut, 70, { x: 0.25, y: offset }, DRAW_PROFILES.SOFT);
    const strong = createShot(cue, red, cut, 70, { x: 0.25, y: expectedOffset }, DRAW_PROFILES.STRONG);
    const reference = { ...strong, motion: { ...strong.motion, followCalibration: null } };

    assert.deepEqual(soft.motion.drawCalibration, strong.motion.drawCalibration);
    assert.equal(soft.motion.spinY, strong.motion.spinY);
    assert.deepEqual(predictCueExit([cue, red], soft, red.id), predictCueExit([cue, red], reference, red.id));
  }
});

test('a three-quarter-ball draw passes through the first target line on the screenshot layout', () => {
  const cue = ball('cue', 400, 151.75);
  const yellow = ball('yellow', 580, 153);
  const red = ball('red', 580, 290.5);
  const balls = [cue, yellow, red];
  const cut = { mode: 'cut', offset: 0.25 };
  assert.equal(measureThreeBallAngle(balls, 'yellow').toFixed(1), '90.4');
  const strong = createShot(cue, yellow, cut, 85, { x: 0, y: 0.375 }, DRAW_PROFILES.STRONG);
  const soft = createShot(cue, yellow, cut, 85, { x: 0, y: 0.75 }, DRAW_PROFILES.SOFT);
  const { path } = predictCueExit(balls, strong, 'yellow');
  const end = path.at(-1);
  const previous = path.at(-2);
  const aimLength = Math.hypot(yellow.x - cue.x, yellow.y - cue.y);
  const dirX = (yellow.x - cue.x) / aimLength;
  const dirY = (yellow.y - cue.y) / aimLength;

  assertNear((end.x - yellow.x) * dirX + (end.y - yellow.y) * dirY, 0);
  assertNear((previous.x - yellow.x) * dirX + (previous.y - yellow.y) * dirY, 0);
  assert.ok(Math.abs(end.x - red.x) < 1, 'Expected the cue ball to reach red near its center line');
  assertNear(Math.hypot(end.x - red.x, end.y - red.y), 2 * BALL_RADIUS);
  assert.deepEqual(predictCueExit(balls, soft, 'yellow').path, path);
  assert.deepEqual([...traceShot(balls, strong).touched], ['yellow', 'red']);
  assert.deepEqual([...traceShot(balls, soft).touched], ['yellow', 'red']);

  const selectedFour = createShot(cue, yellow, cut, 70, { x: 0, y: 0.75 }, DRAW_PROFILES.STRONG);
  const alternatePath = predictCueExit(balls, selectedFour, 'yellow').path;
  assert.notDeepEqual(alternatePath, path);
});

test('the measured angle at yellow agrees with a calibrated draw on a rotated layout', () => {
  const cue = ball('cue', 200, 110);
  const yellow = ball('yellow', 440, 290);
  const red = ball('red', 356, 402);
  const balls = [cue, yellow, red];
  const angle = measureThreeBallAngle(balls, 'yellow');
  const shot = createShot(cue, yellow, { mode: 'cut', offset: 0.5 }, 70, { x: 0, y: 0.75 });
  const { path } = predictCueExit(balls, shot, 'yellow');
  const end = path.at(-1);
  const previous = path.at(-2);

  assertNear(angle, 90);
  assertNear(drawExitAngle({ dirX: 0.8, dirY: 0.6 }, {
    vx: end.x - previous.x, vy: end.y - previous.y,
  }), angle);
  assertNear((end.x - yellow.x) * (red.y - yellow.y), (end.y - yellow.y) * (red.x - yellow.x));
  assertNear(Math.hypot(end.x - red.x, end.y - red.y), 2 * BALL_RADIUS);
  assert.deepEqual([...traceShot(balls, shot).touched], ['yellow', 'red']);
});

test('fuller calibrated right-angle cuts have a gentler curve on the same layout', () => {
  const cue = ball('cue', 200, 200);
  for (const distance of [32, 120, 366]) {
    const red = ball('red', cue.x + distance, cue.y);
    const angles = [
      { offset: 0.5, y: 0.75 },
      { offset: 0.375, y: 0.5625 },
      { offset: 0.25, y: 0.375 },
    ].map(({ offset, y }) => {
      const shot = createShot(cue, red, { mode: 'cut', offset }, 70, { x: 0, y });
      const { path } = predictCueExit([cue, red], shot, 'red');
      return Math.max(...path.slice(1).map((point, i) => {
        return Math.atan2(Math.abs(point.x - path[i].x), point.y - path[i].y);
      }));
    });

    assert.ok(angles[0] > angles[1] && angles[1] > angles[2], `Expected decreasing peak angles at ${distance}, got ${angles}`);
  }
});

test('sixteenth-ball draws interpolate the rolling angle for both stroke profiles', () => {
  const cue = ball('cue', 200, 250);
  const axis = { dirX: 1, dirY: 0 };

  for (const { overlap, strongAngle, softAngle } of [
    { overlap: 15 / 16, strongAngle: 11.25, softAngle: 56.25 },
    { overlap: 13 / 16, strongAngle: 33.75, softAngle: 78.75 },
    { overlap: 11 / 16, strongAngle: 56.25, softAngle: 101.25 },
    { overlap: 9 / 16, strongAngle: 78.75, softAngle: 123.75 },
  ]) {
    for (const { targetId, profile, angle } of [
      { targetId: 'red', profile: DRAW_PROFILES.STRONG, angle: strongAngle },
      { targetId: 'yellow', profile: DRAW_PROFILES.SOFT, angle: softAngle },
    ]) {
      const target = ball(targetId, 400, 250);
      for (const side of [-1, 1]) {
        const cut = { mode: 'cut', offset: side * (1 - overlap) };
        const shot = createShot(cue, target, cut, 85, { x: 0, y: 0.75 }, profile);
        const { path } = predictCueExit([cue, target], shot, target.id);
        const end = path.at(-1);
        const previous = path.at(-2);
        assertNear(drawExitAngle(axis, { vx: end.x - previous.x, vy: end.y - previous.y }), angle);
        assert.equal(Math.sign(end.y - previous.y), side);
      }
    }
  }
});

test('mirrored cuts produce mirrored paths for either target and ball order', () => {
  const centerY = (TABLE.top + TABLE.bottom) / 2;
  const cue = ball('cue', 200, centerY);
  const red = ball('red', 400, centerY);
  const yellow = ball('yellow', red.x, red.y);
  const draw = { x: 0, y: 0.75 };
  for (const offset of [0.5, 0.375, 0.25]) {
    const right = createShot(cue, red, { mode: 'cut', offset }, 70, draw);
    const left = createShot(cue, yellow, { mode: 'cut', offset: -offset }, 70, draw);
    const rightPath = predictCueExit([cue, red], right, 'red').path;
    const leftPath = predictCueExit([yellow, cue], left, 'yellow').path;

    assert.equal(rightPath.length, leftPath.length);
    for (let index = 0; index < rightPath.length; index++) {
      assertNear(rightPath[index].x, leftPath[index].x);
      assertNear(rightPath[index].y + leftPath[index].y, 2 * cue.y);
    }
  }
});

test('a close level-four draw still reaches the target-centered perpendicular line', () => {
  const cue = ball('cue', 200, 250);
  const red = ball('red', 232, 250);
  const shot = createShot(cue, red, { mode: 'cut', offset: 0.5 }, 70, { x: 0, y: 0.75 });
  const { path } = predictCueExit([cue, red], shot, 'red');
  const end = path.at(-1);
  const lastWaypoint = path.at(-2);

  assert.ok(path.length > 3);
  assertNear(lastWaypoint.x, red.x);
  assertNear(end.x, red.x);
  assertNear(end.y, TABLE.bottom - BALL_RADIUS);
});

test('a non-right-angle draw can use a parallel exit when the tangent cannot join the target line', () => {
  const cue = ball('cue', 200, 250);
  const red = ball('red', 232, 250);
  const shot = createShot(cue, red, { mode: 'cut', offset: 0.5 }, 70, { x: 0, y: 0.375 });
  const { path } = predictCueExit([cue, red], shot, 'red');
  const end = path.at(-1);

  const last = path.at(-2);
  assertNear(drawExitAngle({ dirX: 1, dirY: 0 }, { vx: end.x - last.x, vy: end.y - last.y }), 135);
  assert.ok(Math.abs((end.x - red.x) - (end.y - red.y)) > BALL_RADIUS);
});

test('a weak draw preview ends where the cue stops partway through the curve', () => {
  const cue = ball('cue', 200, 250);
  const red = ball('red', 400, 250);
  const balls = [cue, red];
  const shot = createShot(cue, red, { mode: 'cut', offset: 0.125 }, 35, { x: 0, y: 0.375 });
  const { path } = predictCueExit(balls, shot, 'red');
  const { cue: stoppedCue, events, touched } = traceShot(balls, shot);

  assert.deepEqual([...touched], ['red']);
  assert.equal(events[0].type, 'ball');
  assert.ok(events.length > 1);
  assert.ok(events.every(event => event.curving));
  assert.equal(stoppedCue.exitCurve, null);
  assert.deepEqual(path, [...events.map(event => event.position), { x: stoppedCue.x, y: stoppedCue.y }]);
});

test('draw calibration clears if the cue stops before reaching the target', () => {
  const cue = ball('cue', 200, 250);
  const red = ball('red', 400, 250);
  const balls = [cue, red];
  const shot = createShot(cue, red, { mode: 'cut', offset: 0.5 }, 10, { x: 0, y: 0.75 });
  const { cue: stoppedCue, touched } = traceShot(balls, shot);

  assert.ok(shot.motion.drawCalibration);
  assert.equal(touched.size, 0);
  assert.equal(stoppedCue.drawCalibration, null);
  assert.equal(predictCueExit(balls, shot, 'red'), null);
});

for (const obstacle of ['cushion', 'yellow']) {
  test(`the preview ends at the ${obstacle} when contact interrupts the draw curve`, () => {
    const y = obstacle === 'cushion' ? TABLE.bottom - BALL_RADIUS - 25 : 250;
    const cue = ball('cue', 200, y);
    const red = ball('red', 400, y);
    const balls = [cue, red];
    const targetId = obstacle === 'yellow' ? 'yellow' : undefined;
    if (targetId) balls.push(ball(targetId, 389, 295));
    const shot = createShot(cue, red, { mode: 'cut', offset: 0.5 }, 70, { x: 0, y: 0.75 });
    const { path } = predictCueExit(balls, shot, 'red');
    const { events } = traceShot(balls, shot);
    const impactIndex = events.findIndex((event, index) => index > 0 && event.type !== 'waypoint');
    const impact = events[impactIndex];

    assert.ok(impactIndex > 1);
    assert.ok(events[impactIndex - 1].curving);
    assert.equal(impact.curving, false);
    assert.equal(impact.type, targetId ? 'ball' : 'cushion');
    assert.equal(impact.targetId, targetId);
    assert.deepEqual(path, events.slice(0, impactIndex + 1).map(event => event.position));
    if (targetId) {
      const yellow = balls.at(-1);
      assertNear(Math.hypot(impact.position.x - yellow.x, impact.position.y - yellow.y), 2 * BALL_RADIUS);
    } else {
      assertNear(impact.position.y, TABLE.bottom - BALL_RADIUS);
    }
  });
}

test('an immediate second contact without outgoing travel hides the curved guide', () => {
  const impact = { x: 300, y: 250 };
  const cue = ball('cue', 200, impact.y);
  const red = ball('red', impact.x + BALL_RADIUS * Math.sqrt(3), impact.y - BALL_RADIUS);
  const yellow = ball('yellow', impact.x, impact.y + 2 * BALL_RADIUS);
  const balls = [cue, red, yellow];
  const surface = { x: -Math.sqrt(0.75), y: 0.5 };
  const shot = createShot(cue, red, surface, 70, { x: 0, y: 0.75 });
  const { events } = traceShot(balls, shot);

  assert.deepEqual(events.slice(0, 2).map(({ type, targetId, curving }) => ({ type, targetId, curving })), [
    { type: 'ball', targetId: 'red', curving: true },
    { type: 'ball', targetId: 'yellow', curving: false },
  ]);
  for (const event of events.slice(0, 2)) {
    assertNear(event.position.x, impact.x);
    assertNear(event.position.y, impact.y);
  }
  assert.equal(predictCueExit(balls, shot, 'red'), null);
});

test('a moving selected target keeps the ordinary collision response', () => {
  const cue = ball('cue', 200, 250);
  const red = ball('red', 400, 250);
  const shot = createShot(cue, red, { mode: 'cut', offset: 0.25 }, 70, { x: 0, y: 0.75 });
  const ordinary = { ...shot, motion: { ...shot.motion, drawCalibration: null } };

  for (const velocity of ['vx', 'vy']) {
    const movingRed = { ...red, [velocity]: 1.1 };
    const exit = predictCueExit([cue, movingRed], shot, 'red');
    assert.ok(exit);
    assert.equal(exit.path, undefined);
    assert.deepEqual(exit, predictCueExit([cue, movingRed], ordinary, 'red'));
  }
});

test('a thin draw and a draw after a cushion keep the original solver response', () => {
  const cue = ball('cue', 200, 250);
  const red = ball('red', 400, 250);
  const thinShot = createShot(cue, red, { mode: 'cut', offset: 0.625 }, 70, { x: 0, y: 0.375 });
  const baseline = shot => ({ ...shot, motion: { ...shot.motion, drawCalibration: null } });
  const thinExit = predictCueExit([cue, red], thinShot, 'red');
  assert.ok(thinExit);
  assert.deepEqual(thinExit, predictCueExit([cue, red], baseline(thinShot), 'red'));

  const boundary = TABLE.right - BALL_RADIUS;
  cue.x = boundary - 2;
  red.x = boundary - 32;
  const cushionShot = createShot(cue, red, { mode: 'cut', offset: 0 }, 100, { x: 0, y: 0.375 });
  cushionShot.motion.vx = 20;
  const cushionExit = predictCueExit([cue, red], cushionShot, 'red');
  assert.ok(cushionExit);
  assert.deepEqual(cushionExit, predictCueExit([cue, red], baseline(cushionShot), 'red'));
});

test('the preview matches the rendered collision frame and leaves the live layout intact', () => {
  const cue = ball('cue', 453, 335);
  const red = ball('red', 774, 411);
  const yellow = ball('yellow', 652, 224);
  const balls = [cue, red, yellow];
  const cp = { x: -0.26, y: Math.sqrt(1 - 0.26 ** 2) };
  const draw = { x: 0, y: 0.85 };
  const initial = structuredClone(balls);
  const weakShot = createShot(cue, yellow, cp, 10, draw);
  assert.equal(predictCueExit(balls, weakShot, 'yellow'), null);

  const shot = createShot(cue, yellow, cp, 70, draw);
  const exit = predictCueExit(balls, shot, 'yellow');
  assert.ok(exit.vx > 0 && exit.vy > 0);
  assert.deepEqual(balls, initial);

  Object.assign(cue, shot.motion);
  const touched = new Set();
  for (let frame = 0; frame < 60 && touched.size === 0; frame++) stepBalls(balls, touched);
  assert.deepEqual([...touched], ['yellow']);
  assert.deepEqual(exit, { x: cue.x, y: cue.y, vx: cue.vx, vy: cue.vy });
});

test('a different ball intercepting the cue hides the selected target preview', () => {
  const cue = ball('cue', 200, 250);
  const red = ball('red', 300, 250);
  const yellow = ball('yellow', 400, 250);
  const cp = { x: -1, y: 0 };
  for (const y of [-0.85, 0.75]) {
    const shot = createShot(cue, yellow, cp, 70, { x: 0, y });
    assert.equal(predictCueExit([cue, red, yellow], shot, 'yellow'), null);
  }
});

test('moving the other ball can hide and restore an exit for the same selected cut', () => {
  const cue = ball('cue', 200, 250);
  const red = ball('red', 400, 250);
  const yellow = ball('yellow', 300, 330);
  const balls = [cue, red, yellow];
  const cut = { mode: 'cut', offset: 0.5 };
  const tip = { x: 0, y: -0.75 };
  const shot = createShot(cue, red, cut, 70, tip, DRAW_PROFILES.SOFT);
  const preview = () => predictCueExit(balls, shot, red.id);
  const exit = preview();
  assertNear(measureCueExitAngle(cue, red, exit), 135);

  yellow.y = 250;
  assert.equal(preview(), null);
  assertNear(measureThreeBallAngle(balls, red.id), 0);

  yellow.y = 330;
  assert.deepEqual(preview(), exit);
});

test('a cushion rebound uses the remaining travel within the frame', () => {
  const boundary = TABLE.right - BALL_RADIUS;
  const cue = ball('cue', boundary - 4, 250);
  cue.vx = 10;

  stepBalls([cue], new Set());

  const incoming = Math.sqrt(100 - 2 * CLOTH_DECELERATION * 4);
  const remaining = 1 - 8 / (10 + incoming);
  const rebound = incoming * WALL_RESTITUTION;
  assertNear(cue.x, boundary - rebound * remaining + CLOTH_DECELERATION * remaining ** 2 / 2);
  assertNear(cue.vx, -rebound + CLOTH_DECELERATION * remaining);
});

const cushionCases = [
  { x: TABLE.left + BALL_RADIUS, y: 239, nx: -1, ny: 0 },
  { x: TABLE.right - BALL_RADIUS, y: 239, nx: 1, ny: 0 },
  { x: 430, y: TABLE.top + BALL_RADIUS, nx: 0, ny: -1 },
  { x: 430, y: TABLE.bottom - BALL_RADIUS, nx: 0, ny: 1 },
];

function measureCushionRebound({ x, y, nx, ny }, intoRail, alongRail, spinX = 0, spinY = 0) {
  const cue = ball('cue', x - nx * intoRail / 2, y - ny * intoRail / 2);
  cue.vx = intoRail * nx - alongRail * ny;
  cue.vy = intoRail * ny + alongRail * nx;
  cue.spinX = spinX;
  cue.spinY = spinY;
  const contacts = [];
  stepBalls([cue], new Set(), ({ x, y, vx, vy }, type) => {
    contacts.push({ type, x, y, vx, vy });
  });
  assert.equal(contacts.length, 1);
  const [contact] = contacts;
  assert.equal(contact.type, 'cushion');
  assertNear(nx * contact.x + ny * contact.y, nx * x + ny * y);
  assert.ok(nx * (cue.x - x) + ny * (cue.y - y) < 0);
  return {
    normal: -(nx * contact.vx + ny * contact.vy),
    tangent: -ny * contact.vx + nx * contact.vy,
    spinX: cue.spinX,
    spinY: cue.spinY,
  };
}

test('zero spin mirrors the full range of incident angles on every cushion', () => {
  for (const rail of cushionCases) {
    for (const angle of [-89, -60, -45, -15, 0, 15, 45, 60, 89]) {
      const radians = angle * Math.PI / 180;
      const normal = 12 * Math.cos(radians);
      const tangent = 12 * Math.sin(radians);
      const rebound = measureCushionRebound(rail, normal, tangent);
      assertNear(Math.atan2(rebound.tangent, rebound.normal), radians);
      // Each setup starts half a speed unit from impact along its trajectory.
      const impactSpeed = Math.sqrt(12 ** 2 - 2 * CLOTH_DECELERATION * 6);
      assertNear(Math.hypot(rebound.normal, rebound.tangent), impactSpeed * WALL_RESTITUTION);
    }
  }
});

test('all side-spin settings produce the expected signed angle from a perpendicular hit', () => {
  for (const rail of cushionCases) {
    for (const { level, offset } of CUE_SIDE_SPIN_LEVELS) {
      const rebound = measureCushionRebound(rail, 10, 0, offset);
      assertNear(Math.atan2(rebound.tangent, rebound.normal), Math.atan(level / 4));
      assertNear(rebound.spinX, offset * 0.7 * SPIN_FRICTION);
    }
  }
});

test('running spin opens oblique rebounds, reverse closes them, and a grazing hit changes little', () => {
  for (const rail of cushionCases) {
    for (const side of [-1, 1]) {
      const running = measureCushionRebound(rail, 10, side * 6, side * 0.5);
      const reverse = measureCushionRebound(rail, 10, side * 6, -side * 0.5);
      assertNear(Math.atan2(side * running.tangent, running.normal), Math.atan(1.1));
      assertNear(Math.atan2(side * reverse.tangent, reverse.normal), Math.atan(0.1));
      const crossing = measureCushionRebound(rail, 10, side, -side * 0.5);
      assert.ok(side * crossing.tangent < 0);
      const grazing = measureCushionRebound(rail, 0.1, side * 10, -side * 0.75);
      assert.ok(Math.abs(Math.atan2(grazing.tangent, grazing.normal) - Math.atan2(side * 10, 0.1)) < 0.001);
    }
  }
});

test('follow lengthens and draw shortens an oblique rebound without side spin', () => {
  for (const rail of cushionCases) {
    const centered = Math.atan2(6, 10);
    for (const spinY of [-0.375, 0.375]) {
      const rebound = measureCushionRebound(rail, 10, 6, 0, spinY);
      assert.ok(spinY * (Math.atan2(rebound.tangent, rebound.normal) - centered) < 0);
      const speed = Math.hypot(10, 6);
      const impactSpeed = Math.sqrt(speed ** 2 - CLOTH_DECELERATION * speed);
      assertNear(rebound.normal, 10 / speed * impactSpeed * WALL_RESTITUTION * (1 - spinY * SPIN_VERTICAL_BOUNCE));
      assertNear(rebound.spinY, spinY * 0.85 * SPIN_FRICTION);
      assertNear(measureCushionRebound(rail, 10, 0, 0, spinY).tangent, 0);
    }
  }
});

test('the cue exit preview matches a live angled bank with and without side spin', () => {
  const cue = ball('cue', 450, TABLE.top + BALL_RADIUS + 4);
  const red = ball('red', 490, 115);
  const balls = [cue, red];
  for (const spinX of [-0.25, 0, 0.25]) {
    const shot = createShot(cue, red, { mode: 'cut', offset: 0 }, 70, { x: spinX, y: 0 });
    Object.assign(shot.motion, { vx: 6, vy: -10 });
    const liveBalls = structuredClone(balls);
    const [liveCue] = liveBalls;
    Object.assign(liveCue, shot.motion);
    const touched = new Set();
    const contacts = [];
    while (touched.size === 0 && !allStopped(liveBalls)) {
      stepBalls(liveBalls, touched, (_, type) => contacts.push(type));
    }
    assert.deepEqual(contacts, ['cushion', 'ball']);
    assert.deepEqual([...touched], ['red']);
    const { x, y, vx, vy } = liveCue;
    assert.deepEqual(predictCueExit(balls, shot, red.id), { x, y, vx, vy });
  }
});

test('a ball can rebound from a cushion and hit the target in the same frame', () => {
  const boundary = TABLE.right - BALL_RADIUS;
  const cue = ball('cue', boundary - 2, 250);
  const red = ball('red', boundary - 32, 250);
  cue.vx = 20;
  const contactX = red.x + 2 * BALL_RADIUS;
  const cushionSpeed = Math.sqrt(20 ** 2 - 2 * CLOTH_DECELERATION * (boundary - cue.x));
  const reboundSpeed = cushionSpeed * WALL_RESTITUTION;
  const ballImpactSpeed = Math.sqrt(reboundSpeed ** 2 - 2 * CLOTH_DECELERATION * (boundary - contactX));
  const remaining = 1 - 2 * (boundary - cue.x) / (20 + cushionSpeed)
    - 2 * (boundary - contactX) / (reboundSpeed + ballImpactSpeed);
  const cueExit = ballImpactSpeed * (1 - BALL_RESTITUTION) / 2;
  const redExit = ballImpactSpeed * (1 + BALL_RESTITUTION) / 2;
  const dragTravel = CLOTH_DECELERATION * remaining ** 2 / 2;
  const touched = new Set();

  stepBalls([cue, red], touched);

  assert.deepEqual([...touched], ['red']);
  assertNear(cue.x, contactX - cueExit * remaining + dragTravel);
  assertNear(cue.vx, -cueExit + CLOTH_DECELERATION * remaining);
  assertNear(red.x, contactX - 2 * BALL_RADIUS - redExit * remaining + dragTravel);
  assertNear(red.vx, -redExit + CLOTH_DECELERATION * remaining);
});

test('an earlier ball contact takes priority over a nearby cushion', () => {
  const boundary = TABLE.right - BALL_RADIUS;
  const cue = { ...ball('cue', boundary - 19, 250), vx: MAX_POWER };
  const red = ball('red', boundary - 3, cue.y + 24);
  const contacts = [];

  stepBalls([cue, red], new Set(), (movingCue, type, targetId) => {
    contacts.push({ type, targetId, x: movingCue.x });
  });

  assert.equal(contacts.length, 1);
  assert.equal(contacts[0].type, 'ball');
  assert.equal(contacts[0].targetId, 'red');
  assertNear(contacts[0].x, boundary - 13);
  assert.ok(cue.x < boundary && red.vx > 0);
});

test('object balls can collide without recording a cue ball contact', () => {
  const cue = ball('cue', 200, 150);
  const red = { ...ball('red', 300, 250), vx: 10 };
  const yellow = ball('yellow', 330, 250);
  const touched = new Set();

  stepBalls([cue, red, yellow], touched, () => assert.fail('Unexpected cue ball contact'));

  assert.equal(touched.size, 0);
  const impactSpeed = Math.sqrt(10 ** 2 - 2 * CLOTH_DECELERATION * 4);
  const remaining = 1 - 8 / (10 + impactSpeed);
  const yellowExit = (1 + BALL_RESTITUTION) / 2 * impactSpeed;
  assert.ok(red.vx > 0 && red.vx < 0.1);
  assertNear(yellow.x, 330 + yellowExit * remaining - CLOTH_DECELERATION * remaining ** 2 / 2);
  assertNear(yellow.vx, yellowExit - CLOTH_DECELERATION * remaining);
});

test('the midpoint aims straight at a diagonal target and marks its facing surface', () => {
  const cue = ball('cue', 200, 360);
  const yellow = ball('yellow', 360, 240);
  const shot = createShot(cue, yellow, { mode: 'cut', offset: 0 }, 70);

  assertNear(shot.dirX, 0.8);
  assertNear(shot.dirY, -0.6);
  assertNear(shot.contact.x, yellow.x - 0.8 * BALL_RADIUS);
  assertNear(shot.contact.y, yellow.y + 0.6 * BALL_RADIUS);
});

test('left and right are cue-relative and wider offsets give thinner cuts', () => {
  const cue = ball('cue', 320, 400);
  const red = ball('red', 320, 160);
  const diameter = 2 * BALL_RADIUS;
  const half = createShot(cue, red, { mode: 'cut', offset: 0.5 }, 70);
  const left = createShot(cue, red, { mode: 'cut', offset: -0.5 }, 70);
  const edge = createShot(cue, red, { mode: 'cut', offset: 1 }, 70);

  assertNear(half.dirX * (cue.y - red.y), diameter / 2);
  assertNear(left.dirX, -half.dirX);
  assertNear(left.dirY, half.dirY);
  assertNear(half.ghost.x - red.x, red.x - left.ghost.x);
  assertNear(half.ghost.y, left.ghost.y);
  assertNear(edge.dirX * (cue.y - red.y), diameter);
  assertNear(Math.hypot(edge.ghost.x - red.x, edge.ghost.y - red.y), diameter);
  assertNear((red.x - edge.ghost.x) * edge.dirX + (red.y - edge.ghost.y) * edge.dirY, 0);
});

test('thin-cut presets use the selected overlap in preview and the first live contact', () => {
  const cue = ball('cue', 200, 250);
  const targets = [ball('red', 400, 250), ball('yellow', 360, 370)];
  const overlaps = [1 / 3, 1 / 4, 1 / 8];

  for (const target of targets) {
    for (const [index, overlap] of overlaps.entries()) {
      for (const side of [-1, 1]) {
        const step = side * (CONTACT_EDGE_STEP - overlaps.length + 1 + index);
        const cut = { mode: 'cut', offset: contactOffsetAtStep(step) };
        for (const [profile, spinY] of [[DRAW_PROFILES.STRONG, 0.75], [DRAW_PROFILES.SOFT, -0.75]]) {
          const shot = createShot(cue, target, cut, 70, { x: 0, y: spinY }, profile);
          const miss = (target.x - cue.x) * shot.dirY - (target.y - cue.y) * shot.dirX;
          assertNear(miss / (2 * BALL_RADIUS), side * (1 - overlap));

          const preview = predictCueExit([cue, target], shot, target.id);
          assert.ok(preview);
          const ordinary = { ...shot, motion: { ...shot.motion, drawCalibration: null, followCalibration: null } };
          assert.deepEqual(preview, predictCueExit([cue, target], ordinary, target.id));

          const movingCue = { ...cue, ...shot.motion };
          const balls = [movingCue, { ...target }];
          const touched = new Set();
          while (touched.size === 0 && !allStopped(balls)) {
            stepBalls(balls, touched, (ballAtImpact, event) => {
              assert.equal(event, 'ball');
              assertNear(ballAtImpact.x, shot.ghost.x);
              assertNear(ballAtImpact.y, shot.ghost.y);
            });
          }
          assert.deepEqual([...touched], [target.id]);
          const { x, y, vx, vy } = movingCue;
          assert.deepEqual(preview, { x, y, vx, vy });
        }
      }
    }
  }
});

test('the midpoint still starts a straight shot with the balls touching', () => {
  const cue = ball('cue', 200, 250);
  const red = ball('red', cue.x + 2 * BALL_RADIUS, cue.y);
  const shot = createShot(cue, red, { mode: 'cut', offset: 0 }, 40);
  const touched = new Set();

  assert.deepEqual(shot.ghost, { x: cue.x, y: cue.y });
  Object.assign(cue, shot.motion);
  stepBalls([cue, red], touched);
  assert.deepEqual([...touched], ['red']);
  assert.ok(red.vx > 0);
});

test('direct surface selection projects to a matching horizontal aim', () => {
  const cue = ball('cue', 200, 250);
  const yellow = ball('yellow', 400, 250);
  const surface = { x: -Math.sqrt(0.75), y: 0.5 };
  const direct = createShot(cue, yellow, surface, 70);
  const offset = projectContactOffset(cue, yellow, surface);
  const projected = createShot(cue, yellow, { mode: 'cut', offset }, 70);

  assert.ok(offset > 0);
  assertNear(projected.dirX, direct.dirX);
  assertNear(projected.dirY, direct.dirY);
  assertNear(projected.contact.x, direct.contact.x);
  assertNear(projected.contact.y, direct.contact.y);
});

test('the stroke applies the selected power and spin along the aim', () => {
  const cue = ball('cue', 200, 250);
  const red = ball('red', 400, 250);
  const cut = { mode: 'cut', offset: 0.25 };
  const spin = { x: 0.3, y: 0.4 };
  const shot = createShot(cue, red, cut, 50, spin);
  const expectedPower = MAX_POWER * 0.5;
  const expectedSpeed = expectedPower * (1 - 0.5 * SPIN_ENERGY_LOSS_MAX);

  assertNear(shot.rawPower, expectedPower);
  assertNear(shot.motion.vx, expectedSpeed * shot.dirX);
  assertNear(shot.motion.vy, expectedSpeed * shot.dirY);
  assert.equal(shot.motion.spinX, spin.x);
  assert.equal(shot.motion.spinY, spin.y);
  assert.equal(predictCueExit([cue, red], createShot(cue, red, cut, 0, spin), 'red'), null);
});

test('an aim without a valid direction cannot launch the cue ball', () => {
  const cue = ball('cue', 200, 250);
  const red = ball('red', cue.x + 2 * BALL_RADIUS, cue.y);
  const sameCenter = ball('yellow', cue.x, cue.y);
  const surface = { x: -1, y: 0 };

  assert.equal(createShot(cue, red, surface, 70), null);
  assert.equal(projectContactOffset(cue, red, surface), 0);
  assert.equal(createShot(cue, sameCenter, { mode: 'cut', offset: 0.5 }, 70), null);
});
