import assert from 'node:assert/strict';
import test from 'node:test';
import { centerDirection, measureCueExitAngle, measureThreeBallAngle } from './shotGeometry.js';

test('the unit center direction points from the white ball to its target', () => {
  assert.deepEqual(centerDirection({ x: 10, y: 20 }, { x: 13, y: 16 }), { x: 0.6, y: -0.8 });
  assert.equal(centerDirection({ x: 10, y: 20 }, { x: 10, y: 20 }), null);
});

test('selecting red or yellow measures the same layout at the chosen vertex', () => {
  const balls = [
    { id: 'yellow', x: 7, y: 13 },
    { id: 'cue', x: 3, y: 10 },
    { id: 'red', x: 7, y: 10 },
  ];
  const angleAtYellow = 53.13010235415598;

  assert.equal(measureThreeBallAngle(balls, 'red'), 90);
  assert.ok(Math.abs(measureThreeBallAngle(balls, 'yellow') - angleAtYellow) < 1e-9);

  const mirrored = balls.map(ball => ({ ...ball, y: -ball.y }));
  assert.equal(measureThreeBallAngle(mirrored, 'red'), 90);
  assert.ok(Math.abs(measureThreeBallAngle(mirrored, 'yellow') - angleAtYellow) < 1e-9);
});

test('collinear layouts distinguish straight back from straight ahead', () => {
  const cue = { id: 'cue', x: 0, y: 0 };
  const red = { id: 'red', x: 4, y: 0 };

  assert.equal(measureThreeBallAngle([cue, red, { id: 'yellow', x: 2, y: 0 }], 'red'), 0);
  assert.equal(measureThreeBallAngle([cue, red, { id: 'yellow', x: 8, y: 0 }], 'red'), 180);
});

test('a missing ball, unsupported target, or zero-length ray has no angle', () => {
  const cue = { id: 'cue', x: 0, y: 0 };
  const red = { id: 'red', x: 4, y: 0 };
  const yellow = { id: 'yellow', x: 4, y: 3 };

  assert.equal(measureThreeBallAngle([cue, red, yellow], 'cue'), null);
  assert.equal(measureThreeBallAngle([cue, red], 'red'), null);
  assert.equal(measureThreeBallAngle([cue, { ...red, x: cue.x }, yellow], 'red'), null);
  assert.equal(measureThreeBallAngle([cue, red, { ...yellow, y: red.y }], 'red'), null);
});

test('straight exit angles use the reverse center line as zero', () => {
  const cue = { x: 4, y: 4 };
  const target = { x: 7, y: 8 };

  assert.equal(measureCueExitAngle(cue, target, { vx: -3, vy: -4 }), 0);
  assert.equal(measureCueExitAngle(cue, target, { vx: 3, vy: 4 }), 180);
  assert.equal(measureCueExitAngle(cue, target, { vx: -4, vy: 3 }), 90);
  assert.equal(measureCueExitAngle(cue, target, { vx: 4, vy: -3 }), 90);
});

test('a curved exit angle follows the last guide segment', () => {
  const cue = { x: 0, y: 0 };
  const target = { x: 4, y: 0 };
  const path = [{ x: 2, y: 1 }, { x: 3, y: 2 }, { x: 3, y: 4 }];

  assert.equal(measureCueExitAngle(cue, target, { vx: 1, vy: 1, path }), 90);
});

test('an absent or degenerate exit has no numeric angle', () => {
  const cue = { x: 0, y: 0 };
  const target = { x: 4, y: 0 };

  assert.equal(measureCueExitAngle(cue, target, null), null);
  assert.equal(measureCueExitAngle(cue, target, { vx: 0, vy: 0 }), null);
  assert.equal(measureCueExitAngle(cue, target, { path: [target] }), null);
  assert.equal(measureCueExitAngle(cue, cue, { vx: 1, vy: 0 }), null);
});
