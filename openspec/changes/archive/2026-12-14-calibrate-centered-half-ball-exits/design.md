# Design

## Context

The calibration solver applies one centered Tay gân benchmark at half a ball. Other centered strokes use the ordinary collision response.

## Goals / Non-Goals

Use the two approved center-referenced angles for centered vertical half-ball hits. Keep the centered stroke's spin and speed calculation and the calibrated table for Cu lê tip levels 1 through 4.

## Decisions

- Use the shared collision calibration for both centered hand selections and gate them on actual half-ball overlap.
- Mirror the calibrated deflections based on the signed cut side. Use the same target-ray transition for Tay cu lê as its follow tip levels and a straight exit for centered Tay gân.
- Continue to compute the displayed value from the simulated exit used by the arrow.

## Risks / Trade-offs

The centered values are individual calibration points. An earlier cushion or collision, a moving target, or a different overlap uses the ordinary centered response.
