import assert from 'node:assert/strict';
import test from 'node:test';
import { createSimulationClock } from './simulationClock.js';

test('display refresh rate does not change the physics tick count', () => {
  for (const refreshRate of [24, 30, 60, 120, 144]) {
    const advance = createSimulationClock();
    let total = 0;
    for (let frame = 0; frame <= refreshRate * 5; frame++) {
      total += advance(frame * 1000 / refreshRate);
    }
    assert.equal(total, 300);
  }
});

test('the simulation catches up in bounded steps after a suspended frame', () => {
  const advance = createSimulationClock();
  assert.equal(advance(100), 0);
  assert.equal(advance(5100), 15);
  assert.equal(advance(5120), 1);
});
