# Design

## Context

The horizontal selector stores signed lateral offset in units of ball diameter. The preview and live shot already share a physics step. The step previously computed the normal from the positions after the balls had advanced across a whole frame.

## Goals / Non-Goals

- Use standard projected-overlap fractions for the selector and retain direct surface selection on the table.
- Use the same first-touch normal for preview and live play. Keep the existing ideal elastic collision and simplified spin response.

## Decisions

### Calibrate the visible diameter to full through half-ball contact

For diameter `D` and perpendicular distance `d` from the target center to the incoming ray, the ball-hit fraction is `1 − |d| / D`. The selector spans signed eighths from −4 to 4, so its edge aims half a diameter wide and gives a half-ball hit. Direct selections retain their unsnapped aim. Their readout rounds to the nearest eighth and indicates approximation when appropriate. [Dr. Dave, TP A.23](https://drdavepoolinfo.com/technical_proofs/new/TP_A-23.pdf)

### Advance to the next impact within each physics frame

For two balls with relative position `p` and velocity `v`, solve `|p + tv|² = D²` for the earliest approaching contact. Compare that time with cushion impacts. Advance to the earliest event, resolve it, then continue through the rest of the frame. Apply resistance once per frame and use a speed threshold to preserve direction while the balls are moving. Both the live shot and preview use this sequence.

For a direct stun hit, the equal-mass elastic model transfers the cue ball's normal component to the stationary target. The remaining velocity points along the tangent. For fractional hits, the nominal stun deflection from the incoming line is `acos(1 − fraction)`. Follow, draw, and cushion effects still use the game's configured response. [Dr. Dave, TP 3.1](https://drdavepoolinfo.com/technical_proofs/TP_3-1.pdf) · [Dr. Dave, TP A.4](https://drdavepoolinfo.com/technical_proofs/new/TP_A-4.pdf)

## Risks / Trade-offs

- Several touching balls near a cushion can generate consecutive zero-time contacts. Resolve them in a stable order with a bounded number of impacts per frame.
