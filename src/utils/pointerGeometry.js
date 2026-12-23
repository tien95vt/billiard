// Map a screen point to the logical axes of an unrotated or clockwise-rotated element.
export function normalizedPointer(clientX, clientY, bounds, rotated = false) {
  if (rotated) {
    return {
      x: (clientY - bounds.top) / bounds.height,
      y: (bounds.right - clientX) / bounds.width,
      width: bounds.height,
    }
  }
  return {
    x: (clientX - bounds.left) / bounds.width,
    y: (clientY - bounds.top) / bounds.height,
    width: bounds.width,
  }
}

export function pointerInElement(event) {
  const element = event.currentTarget
  const rotated = getComputedStyle(element).getPropertyValue('--game-rotated').trim() === '1'
  return normalizedPointer(event.clientX, event.clientY, element.getBoundingClientRect(), rotated)
}

export function nearestBallAtPoint(balls, point, radius) {
  let nearest = null
  let nearestDistance = radius
  for (const ball of balls) {
    const distance = Math.hypot(point.x - ball.x, point.y - ball.y)
    if (distance <= radius && (nearest === null || distance < nearestDistance)) {
      nearest = ball
      nearestDistance = distance
    }
  }
  return nearest
}
