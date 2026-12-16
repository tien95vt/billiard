/**
 * useGameLoop.js
 * Runs a callback every animation frame via requestAnimationFrame.
 * Uses a ref internally so the callback can change without restarting the loop.
 */

import { useEffect, useRef } from 'react';
import { createSimulationClock } from '../utils/simulationClock.js';

/**
 * @param {(ticks: number) => void} callback – called with the elapsed physics ticks
 * @param {boolean}    [active]  – set to false to pause the loop (default true)
 */
export function useGameLoop(callback, active = true) {
  const cbRef  = useRef(callback);
  const rafRef = useRef(null);

  // Keep the ref current so stale closures are never a problem
  cbRef.current = callback;

  useEffect(() => {
    if (!active) return;

    let running = true;
    const advanceClock = createSimulationClock();

    const loop = (timestamp) => {
      if (!running) return;
      cbRef.current(advanceClock(timestamp));
      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);

    return () => {
      running = false;
      cancelAnimationFrame(rafRef.current);
    };
  }, [active]);
}
