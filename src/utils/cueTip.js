import { MAX_SPIN_OFFSET } from '../constants.js'

export const DRAW_PROFILES = {
  STRONG: 'strong',
  SOFT: 'soft',
}

export const CUE_TIP_HEIGHTS = [-4, -3, -2, -1, 0, 1, 2, 3, 4].map(level => ({
  level,
  offset: level * 3 / 16,
}))

export const CUE_SIDE_SPIN_LEVELS = [-3, -2, -1, -0.5, 0, 0.5, 1, 2, 3].map(level => ({
  level,
  offset: level / 4,
}))

export function isValidCueTip(x, y) {
  return x * x + y * y <= MAX_SPIN_OFFSET ** 2
}

const PRESETS = CUE_TIP_HEIGHTS.flatMap(({ offset: y }) =>
  CUE_SIDE_SPIN_LEVELS.flatMap(({ offset: x }) => isValidCueTip(x, y) ? [{ x, y }] : []),
)

export function nearestCueTip(x, y) {
  let nearest = PRESETS[0]
  let nearestDistance = Infinity

  for (const tip of PRESETS) {
    const distance = (tip.x - x) ** 2 + (tip.y - y) ** 2
    if (distance < nearestDistance) {
      nearest = tip
      nearestDistance = distance
    }
  }

  return nearest
}
