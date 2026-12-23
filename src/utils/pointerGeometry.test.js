import assert from 'node:assert/strict'
import test from 'node:test'
import { nearestBallAtPoint, normalizedPointer, pointerInElement } from './pointerGeometry.js'

test('scaled table and cue-tip coordinates use the displayed element bounds', () => {
  const bounds = { left: 32, top: 40, right: 462, width: 430, height: 239 }
  assert.deepEqual(normalizedPointer(139.5, 219.25, bounds), { x: 0.25, y: 0.75, width: 430 })
  assert.deepEqual(normalizedPointer(32, 40, bounds), { x: 0, y: 0, width: 430 })
})

test('clockwise rotation correctly maps both axes and the logical width', () => {
  const bounds = { left: 20, top: 40, right: 259, width: 239, height: 430 }
  assert.deepEqual(normalizedPointer(79.75, 147.5, bounds, true), { x: 0.25, y: 0.75, width: 430 })
  assert.deepEqual(normalizedPointer(259, 40, bounds, true), { x: 0, y: 0, width: 430 })
  assert.deepEqual(normalizedPointer(20, 470, bounds, true), { x: 1, y: 1, width: 430 })
  assert.deepEqual(normalizedPointer(30, 480, bounds, true), { x: 440 / 430, y: 229 / 239, width: 430 })
})

test('expanded touch targets select the nearest eligible ball', () => {
  const red = { id: 'red', x: 100, y: 100 }
  const yellow = { id: 'yellow', x: 126, y: 100 }
  assert.equal(nearestBallAtPoint([red, yellow], { x: 120, y: 105 }, 24), yellow)
  assert.equal(nearestBallAtPoint([red, yellow], { x: 85, y: 100 }, 24), red)
  assert.equal(nearestBallAtPoint([red, yellow], { x: 85, y: 100 }, 13), null)
  assert.equal(nearestBallAtPoint([red, yellow], { x: 160, y: 100 }, 24), null)
})

test('portrait canvas rotation is independent from upright shot controls', (t) => {
  globalThis.getComputedStyle = element => ({
    getPropertyValue: () => element.rotation,
  })
  t.after(() => { delete globalThis.getComputedStyle })
  const canvas = {
    rotation: '1',
    getBoundingClientRect: () => ({ left: 20, top: 40, right: 259, width: 239, height: 430 }),
  }
  const cueTip = {
    rotation: '0',
    getBoundingClientRect: () => ({ left: 30, top: 500, right: 170, width: 140, height: 140 }),
  }
  assert.deepEqual(pointerInElement({ currentTarget: canvas, clientX: 79.75, clientY: 147.5 }),
    { x: 0.25, y: 0.75, width: 430 })
  assert.deepEqual(pointerInElement({ currentTarget: cueTip, clientX: 65, clientY: 605 }),
    { x: 0.25, y: 0.75, width: 140 })
})
