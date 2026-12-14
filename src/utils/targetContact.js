const BALL_FRACTIONS = [
  '0', '1/16', '1/8', '3/16', '1/4', '5/16', '3/8', '7/16', '1/2',
  '9/16', '5/8', '11/16', '3/4', '13/16', '7/8', '15/16', '1',
]

export const CONTACT_STEPS_PER_BALL = BALL_FRACTIONS.length - 1
export const CONTACT_EDGE_STEP = CONTACT_STEPS_PER_BALL / 2
export const CONTACT_STEP_TOLERANCE = 1e-6

export function describeBallHit(offset) {
  const overlapSteps = (1 - Math.abs(offset)) * CONTACT_STEPS_PER_BALL
  const nearestStep = Math.round(overlapSteps)
  if (nearestStep === 0 && overlapSteps > CONTACT_STEP_TOLERANCE) return 'Mỏng hơn 1/16 trái'
  const prefix = Math.abs(overlapSteps - nearestStep) > CONTACT_STEP_TOLERANCE ? '≈ ' : ''
  return `${prefix}${BALL_FRACTIONS[nearestStep]} trái`
}
