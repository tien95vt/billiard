# Proposal

## Why

The game treats ball collisions as perfectly elastic and applies a percentage speed loss on each animation frame. The resulting runout is nearly linear in launch speed, and display refresh rate changes the speed of play.

## What Changes

- Use measured near-elastic restitution for equal-mass ball contacts and transfer speed according to actual cut and relative impact velocity.
- Apply constant rolling deceleration and stop at the end of the remaining travel.
- Keep the center-hit cushion speed retention and mirror-angle reference, with spin corrections limited by the available motion.
- Run live physics on a fixed clock and share it with the preview.

## Capabilities

### New Capabilities

- `shot-speed-and-travel`: Launch speed, ball-to-ball transfer, cushion speed loss, and cloth runout.

### Modified Capabilities

- `cue-ball-exit-preview`: Account for the small normal speed remaining in an ordinary inelastic stun cut.

## Impact

Collision solver, rolling resistance, game loop, and tests for speed, trajectories, and distance.
