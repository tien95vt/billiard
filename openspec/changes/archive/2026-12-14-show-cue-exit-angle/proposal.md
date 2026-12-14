# Proposal

## Why

Players comparing cue tip and contact settings need a number for the direction shown by the green guide. The same center reference as the three-ball angle lets them compare the predicted exit with a layout.

## What Changes

- Show the measured exit angle in the existing cue ball exit guide card.
- Use the guide switch to control the arrow and its measurement together.

## Capabilities

### New Capabilities

### Modified Capabilities

- `cue-ball-exit-preview` reports the angle of its rendered exit direction.

## Impact

The canvas reports the exit measurement when it recalculates the shot preview. The sidebar displays it while aiming.
