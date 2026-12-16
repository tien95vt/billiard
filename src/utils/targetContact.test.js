import assert from 'node:assert/strict'
import test from 'node:test'
import {
  CONTACT_EDGE_STEP, MAX_CONTACT_OFFSET, contactOffsetAtStep, describeBallHit, nearestContactStep,
} from './targetContact.js'

test('each signed contact step displays the exact reduced overlap fraction', () => {
  const overlaps = [1, 15 / 16, 7 / 8, 13 / 16, 3 / 4, 11 / 16, 5 / 8, 9 / 16, 1 / 2, 1 / 3, 1 / 4, 1 / 8]
  const labels = ['1', '15/16', '7/8', '13/16', '3/4', '11/16', '5/8', '9/16', '1/2', '1/3', '1/4', '1/8']
  assert.equal(CONTACT_EDGE_STEP, overlaps.length - 1)
  assert.equal(MAX_CONTACT_OFFSET, 7 / 8)

  for (const side of [-1, 1]) {
    for (const [step, overlap] of overlaps.entries()) {
      const signedStep = step === 0 ? 0 : side * step
      const offset = contactOffsetAtStep(signedStep)
      assert.ok(Math.abs(1 - Math.abs(offset) - overlap) < 1e-12)
      assert.equal(nearestContactStep(offset), signedStep)
      assert.equal(describeBallHit(offset), `${labels[step]} trái`)
    }
  }
})

test('direct contact indicators use the closest signed preset', () => {
  assert.equal(nearestContactStep(0.001), 0)
  for (const side of [-1, 1]) {
    assert.equal(nearestContactStep(side * 0.54), side * 8)
    assert.equal(nearestContactStep(side * 0.65), side * 9)
    assert.equal(nearestContactStep(side * 0.72), side * 10)
    assert.equal(nearestContactStep(side * 0.84), side * 11)
    assert.equal(nearestContactStep(side * 1), side * CONTACT_EDGE_STEP)
  }
})

test('direct contact labels approximate the closest fraction and distinguish a very thin cut', () => {
  assert.equal(describeBallHit(0.18), '≈ 13/16 trái')
  assert.equal(describeBallHit(-0.19), '≈ 13/16 trái')
  assert.equal(describeBallHit(0.61), '≈ 3/8 trái')
  assert.equal(describeBallHit(0.67), '≈ 1/3 trái')
  assert.equal(describeBallHit(-0.83), '≈ 3/16 trái')
  assert.equal(describeBallHit(0.97), 'Mỏng hơn 1/16 trái')
  assert.equal(describeBallHit(1), '0 trái')
})
