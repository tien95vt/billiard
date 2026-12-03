import assert from 'node:assert/strict';
import test from 'node:test';
import { createShot, predictCueExit, stepBalls } from './physics.js';

function ball(id, x, y) {
  return { id, x, y, vx: 0, vy: 0, spinX: 0, spinY: 0 };
}

test('a stun cut sends the cue ball along the tangent to the impact', () => {
  const cue = ball('cue', 200, 250);
  const yellow = ball('yellow', 400, 250);
  const balls = [cue, yellow];
  const cp = { x: -Math.sqrt(0.75), y: 0.5 };
  const shot = createShot(cue, yellow, cp, 70, { x: 0, y: 0 });
  const exit = predictCueExit(balls, shot, 'yellow');

  assert.ok(exit);
  assert.ok(exit.vx > 0 && exit.vy > 0);
  const normalDot = exit.vx * (yellow.x - exit.x) + exit.vy * (yellow.y - exit.y);
  assert.ok(Math.abs(normalDot) < 1e-9);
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
  assert.equal(preview(0), null);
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
  const shot = createShot(cue, yellow, cp, 70, { x: 0, y: -0.85 });

  assert.equal(predictCueExit([cue, red, yellow], shot, 'yellow'), null);
});
