import assert from 'node:assert/strict'
import test from 'node:test'
import { CONTACT_EDGE_STEP, CONTACT_STEPS_PER_BALL, describeBallHit } from './targetContact.js'

test('each signed contact step displays the exact reduced overlap fraction', () => {
  const expected = ['1', '15/16', '7/8', '13/16', '3/4', '11/16', '5/8', '9/16', '1/2']
  assert.equal(CONTACT_STEPS_PER_BALL, 16)
  assert.equal(CONTACT_EDGE_STEP, 8)

  for (const side of [-1, 1]) {
    const labels = expected.map((_, step) => describeBallHit(side * step / CONTACT_STEPS_PER_BALL))
    assert.deepEqual(labels, expected.map(fraction => `${fraction} trái`))
  }
})

test('direct contact labels approximate the nearest sixteenth and distinguish a very thin cut', () => {
  assert.equal(describeBallHit(0.18), '≈ 13/16 trái')
  assert.equal(describeBallHit(-0.19), '≈ 13/16 trái')
  assert.equal(describeBallHit(0.61), '≈ 3/8 trái')
  assert.equal(describeBallHit(0.97), 'Mỏng hơn 1/16 trái')
  assert.equal(describeBallHit(1), '0 trái')
})
