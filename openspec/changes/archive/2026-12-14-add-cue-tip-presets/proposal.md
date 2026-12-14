# Proposal

## Why

Players need to reproduce the same cue tip position across practice shots using the named vertical and side-spin levels they use at the table.

## What Changes

- Add four follow and four draw levels around the cue ball's center.
- Add side-spin levels 0.5, 1, 2, and 3 on both sides. Place level 2 at the quarter and three-quarter points of the ball's width.
- Support combined vertical and horizontal levels within the cue tip limit, and keep the current point visible on the cue ball.

## Capabilities

### New Capabilities

- `cue-tip-selection` defines the fixed cue tip levels and their use in practice shots.

### Modified Capabilities

## Impact

The spin selector and its tests change. The existing shot and prediction code continue to consume the selected x/y offset.
