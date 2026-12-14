# Proposal

## Why

Players need to see how ball placement changes the layout angle and cue-ball exit while tuning a practice shot.

## What Changes

- Show enabled angle readouts and their table guides while placing balls with an active target.
- Preserve the target and cut when entering placement, and update the readouts as the player drags a ball.
- Keep the contact controls available during placement and enable shooting after placement ends.

## Capabilities

### New Capabilities

### Modified Capabilities

- `three-ball-angle`: Display and update the layout angle during placement.
- `cue-ball-exit-preview`: Simulate and display the selected stroke from the current placement.

## Impact

The ball placement view updates the guide renderer and angle cards. Shooting still uses the same collision and shot geometry rules.
