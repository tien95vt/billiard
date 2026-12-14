# Design

## Context

The centered Tay gân stroke currently applies a single half-ball angle in the shared collision solver. The approved replacement uses the draw level 1 progression.

## Goals / Non-Goals

Compute the centered Tay gân angle across valid cuts, preserve the centered full-hit response, and keep the guide and simulated motion aligned.

## Decisions

- Share the existing draw reference calculation and add half of its 22.5° level step for the centered Tay gân profile.
- Use signed impact overlap to mirror the straight exit. Keep the original collision speed and actual cue position at impact.
- Calibrate non-full contacts at or above half a ball and leave the Tay cu lê half-ball calibration on its own existing gate.

## Risks / Trade-offs

With too little exit speed, the simulator still stops the cue ball and hides the guide. The full-hit stop uses the same velocity threshold as ordinary play.
