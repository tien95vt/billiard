import { PHYSICS_TICK_MS } from '../constants.js';

const MAX_FRAME_GAP_MS = 250;
const TIME_TOLERANCE_MS = 1e-9;

export function createSimulationClock() {
  let lastTimestamp;
  let elapsed = 0;

  return (timestamp) => {
    if (lastTimestamp !== undefined) elapsed += Math.min(timestamp - lastTimestamp, MAX_FRAME_GAP_MS);
    lastTimestamp = timestamp;
    const ticks = Math.floor((elapsed + TIME_TOLERANCE_MS) / PHYSICS_TICK_MS);
    elapsed = Math.max(0, elapsed - ticks * PHYSICS_TICK_MS);
    return ticks;
  };
}
