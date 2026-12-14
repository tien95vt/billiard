function unitDirection(x, y) {
  const length = Math.hypot(x, y);
  return length > 0 ? { x: x / length, y: y / length } : null;
}

/** Unit direction from one ball center to another. */
export function centerDirection(from, to) {
  return unitDirection(to.x - from.x, to.y - from.y);
}

/** Direction indicated by the green arrowhead. */
export function cueExitDirection(exit) {
  if (!exit) return null;
  const { path, vx, vy } = exit;
  if (path) return path.length > 1 ? centerDirection(path.at(-2), path.at(-1)) : null;
  return unitDirection(vx, vy);
}

function signedAngleBetween(from, to) {
  const dot = from.x * to.x + from.y * to.y;
  const cross = from.x * to.y - from.y * to.x;
  return Math.atan2(cross, dot);
}

/** Measure the exit from the same center-line reference as the layout angle. */
export function measureCueExitAngle(cue, target, exit) {
  const toCue = centerDirection(target, cue);
  const direction = cueExitDirection(exit);
  return toCue && direction ? Math.abs(signedAngleBetween(toCue, direction)) * 180 / Math.PI : null;
}

/** Build the rays and signed smaller arc at the selected object's center. */
export function getThreeBallAngleGeometry(balls, targetId) {
  if (targetId !== 'red' && targetId !== 'yellow') return null;

  const cue = balls.find(ball => ball.id === 'cue');
  const target = balls.find(ball => ball.id === targetId);
  const otherId = targetId === 'red' ? 'yellow' : 'red';
  const other = balls.find(ball => ball.id === otherId);
  if (!cue || !target || !other) return null;

  const toCue = centerDirection(target, cue);
  const toOther = centerDirection(target, other);
  if (!toCue || !toOther) return null;

  return {
    vertex: target, cue, other,
    startAngle: Math.atan2(toCue.y, toCue.x),
    sweep: signedAngleBetween(toCue, toOther),
  };
}

/** Measure the unsigned layout angle at the selected object's center. */
export function measureThreeBallAngle(balls, targetId) {
  const geometry = getThreeBallAngleGeometry(balls, targetId);
  return geometry ? Math.abs(geometry.sweep) * 180 / Math.PI : null;
}
