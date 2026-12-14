import assert from 'node:assert/strict'
import test from 'node:test'
import { CUE_SIDE_SPIN_LEVELS, CUE_TIP_HEIGHTS, isValidCueTip, nearestCueTip } from './cueTip.js'

test('side-spin level 2 sits on the quarter and three-quarter marks', () => {
  const fractionAcrossBall = offset => (1 + offset) / 2
  const values = CUE_SIDE_SPIN_LEVELS.map(({ level, offset }) => [level, fractionAcrossBall(offset)])

  assert.deepEqual(values, [
    [-3, 1 / 8], [-2, 1 / 4], [-1, 3 / 8], [-0.5, 7 / 16], [0, 1 / 2],
    [0.5, 9 / 16], [1, 5 / 8], [2, 3 / 4], [3, 7 / 8],
  ])
})

test('follow and draw have four mirrored levels from center', () => {
  assert.deepEqual(CUE_TIP_HEIGHTS.map(({ offset }) => offset), [
    -12 / 16, -9 / 16, -6 / 16, -3 / 16, 0, 3 / 16, 6 / 16, 9 / 16, 12 / 16,
  ])
  assert.deepEqual(nearestCueTip(0, -1), { x: 0, y: -0.75 })
  assert.deepEqual(nearestCueTip(0, 1), { x: 0, y: 0.75 })
})

test('the preset grid combines spin levels only inside the tip limit', () => {
  assert.deepEqual(nearestCueTip(-0.12, 0), { x: -0.125, y: 0 })
  assert.deepEqual(nearestCueTip(0.13, 0), { x: 0.125, y: 0 })
  assert.deepEqual(nearestCueTip(-0.51, 0.37), { x: -0.5, y: 0.375 })
  assert.equal(isValidCueTip(0.5, 0.75), false)
  assert.equal(isValidCueTip(0.75, 0.75), false)
  const corner = nearestCueTip(1, 1)
  assert.ok(isValidCueTip(corner.x, corner.y))
})
