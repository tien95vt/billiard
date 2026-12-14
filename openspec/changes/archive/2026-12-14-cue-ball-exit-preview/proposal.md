# Proposal

## Why

Libre players need to see where the cue ball leaves the first target to plan the carom. The original green arrow followed the target ball.

## What Changes

- Show the cue ball's initial direction after impact with the selected red or yellow ball.
- Use the current layout, contact, power, and spin so the preview matches the simulated shot.
- Hide the arrow for a stop, a missed target, or an interception by another ball.

## Capabilities

### New Capabilities

- `cue-ball-exit-preview` defines what the arrow shows, when it appears, and how it matches the simulated shot.

### Modified Capabilities

## Impact

This change covers the canvas aiming guides, the physics shared by the preview and live shot, and the regression tests. This record describes the implementation in commit `6bb8b81`.
