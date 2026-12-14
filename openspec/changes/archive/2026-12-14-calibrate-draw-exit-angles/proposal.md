# Proposal

## Why

The player approved a training table for direct draw shots. The generic spin impulse does not produce those exit angles at the named tip and ball-hit settings.

## What Changes

- Use the approved draw angles at levels 1 through 4 for direct first contacts from a half-ball hit through a full hit.
- Measure the angle from the reverse of the incoming cue direction and mirror the result across cut sides.
- Apply the calibration in the shared collision step so the arrow and a fired shot use the same direction.

## Capabilities

### New Capabilities

### Modified Capabilities

- `cue-ball-exit-preview` records the direct draw calibration and the conditions under which it applies.

## Impact

The cue ball's outgoing direction changes at qualifying first contacts. Power and remaining spin continue to determine outgoing speed. Other collisions continue to use the existing solver.
