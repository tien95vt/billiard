# Proposal

## Why

The Cu lê guide can show the approved angle while the cue ball runs along a parallel line offset from the first target's center. This makes a layout set to the same center angle hard to aim for.

## What Changes

- Transition a calibrated Cu lê cut from its actual contact position onto the rolling ray through the first target's impact center.
- Show the simulated transition and rolling line in the exit guide.

## Capabilities

### New Capabilities

### Modified Capabilities

- `cue-ball-exit-preview`: Align the calibrated Cu lê path with the center-angle reference.

## Impact

The shared shot simulation changes the Cu lê path while retaining its approved angles and outgoing speed. Cushion and ball collisions still determine how far the cue ball follows the path.
