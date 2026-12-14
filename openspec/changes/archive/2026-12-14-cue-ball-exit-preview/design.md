# Design

## Context

The [proposal](proposal.md) explains the training need. The [spec](specs/cue-ball-exit-preview/spec.md) defines observable behavior. This design records how the game implements it.

## Goals / Non-Goals

- Use the same shot inputs, physics step order, and stopping threshold in the preview and live shot.
- Predict the immediate exit direction in the game's 2D model. Modeling the later curved path on real cloth requires a more detailed treatment of the transition from sliding to rolling. [Dr. Dave, TP A.4](https://drdavepoolinfo.com/technical_proofs/new/TP_A-4.pdf)

## Decisions

### Compute the aiming position from the selected contact

For a surface selection with target center `T`, ball radius `R`, and a unit vector `n` from the target center to the selected surface point, the ghost center is `G = T + 2Rn`. The initial shot direction runs from the cue center to `G`. Initial speed is `(power / 100) × MAX_POWER × (1 − tip offset magnitude × SPIN_ENERGY_LOSS_MAX)`. Both the preview and live shot use `createShot`. [physics.js](../../../src/utils/physics.js)

### Read the outgoing motion from the shared physics step

`predictCueExit` copies the balls and calls `stepBalls`, the same function used for live shots. Each step integrates position, applies speed and spin decay, resolves cushions, and checks the ball pairs twice. The preview uses the cue ball's position and velocity at the end of the first contact frame. The order of recorded contacts handles interception, and the end-of-frame state includes any additional contacts in that step. [physics.js](../../../src/utils/physics.js)

In the ideal equal-mass cut into a stationary target, the cue ball retains the tangent component of its velocity. The current physics applies a follow or draw impulse along the incoming direction, scaled by speed and vertical spin at impact. Side spin reduces launch speed as part of tip offset, changes cushion rebounds, and can throw the target ball. The arrow uses the resulting cue velocity. [Dr. Dave, TP 3.1](https://drdavepoolinfo.com/technical_proofs/TP_3-1.pdf) · [physics.js](../../../src/utils/physics.js)

### Recalculate the preview when inputs change

The canvas caches the result by contact selection, power, and spin. Firing a shot, undoing, entering ball placement, and starting a new game invalidate the result. The drawing function normalizes the velocity to display a fixed-length arrow. [GameCanvas.jsx](../../../src/components/GameCanvas.jsx) · [draw.js](../../../src/utils/draw.js)

## Risks / Trade-offs

- A thin cut or a fast shot can contact the target at a point that differs from the ghost ball because the model advances in discrete steps. The arrow starts at the simulated position, while the ghost ball continues to indicate the selected aim.
- The arrow is suppressed when both outgoing velocity components are below the stopping threshold. This avoids turning tiny numerical residuals into prominent directions.
