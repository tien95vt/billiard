const BALL_FRACTIONS = [
  '0', '1/16', '1/8', '3/16', '1/4', '5/16', '3/8', '7/16', '1/2',
  '9/16', '5/8', '11/16', '3/4', '13/16', '7/8', '15/16', '1',
]

const SIXTEENTH_STEPS = BALL_FRACTIONS.length - 1
const THIRD_BALL_OVERLAP = 1 / 3
const CONTACT_OFFSETS = [
  ...Array.from({ length: SIXTEENTH_STEPS / 2 + 1 }, (_, step) => step / SIXTEENTH_STEPS),
  1 - THIRD_BALL_OVERLAP, 3 / 4, 7 / 8,
]

export const CONTACT_EDGE_STEP = CONTACT_OFFSETS.length - 1
export const MAX_CONTACT_OFFSET = CONTACT_OFFSETS[CONTACT_EDGE_STEP]
export const CONTACT_OFFSET_TOLERANCE = 1e-6 / SIXTEENTH_STEPS

export function contactOffsetAtStep(step) {
  const offset = CONTACT_OFFSETS[Math.abs(step)]
  return step < 0 ? -offset : offset
}

export function nearestContactStep(offset) {
  const magnitude = Math.abs(offset)
  const step = CONTACT_OFFSETS.findIndex((preset, index) => (
    index === CONTACT_EDGE_STEP || magnitude < (preset + CONTACT_OFFSETS[index + 1]) / 2
  ))
  return offset < 0 && step !== 0 ? -step : step
}

export function describeBallHit(offset) {
  const overlap = 1 - Math.abs(offset)
  const nearestSixteenth = Math.round(overlap * SIXTEENTH_STEPS)
  if (nearestSixteenth === 0 && overlap > CONTACT_OFFSET_TOLERANCE) return 'Mỏng hơn 1/16 trái'

  const sixteenthError = Math.abs(overlap - nearestSixteenth / SIXTEENTH_STEPS)
  const thirdError = Math.abs(overlap - THIRD_BALL_OVERLAP)
  const fraction = thirdError < sixteenthError ? '1/3' : BALL_FRACTIONS[nearestSixteenth]
  const prefix = Math.min(thirdError, sixteenthError) > CONTACT_OFFSET_TOLERANCE ? '≈ ' : ''
  return `${prefix}${fraction} trái`
}
