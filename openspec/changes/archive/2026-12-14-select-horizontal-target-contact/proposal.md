# Proposal

## Why

The two target-ball controls currently map a click to the circumference. A horizontal selector lets the player choose a full hit at the center and progressively thinner cuts toward either side.

## What Changes

- Give the red and yellow target-ball controls a horizontal diameter with a movable selection marker.
- Interpret the offset facing the target from the cue ball so center selects a full hit in any table layout.
- Use the resulting aim for the ghost ball, cue-ball exit arrow, and shot.

## Capabilities

### New Capabilities

- `target-contact-selection` defines the horizontal control, its aiming geometry, and its interaction with direct table selection.

### Modified Capabilities

## Impact

This change affects the target selector, shot geometry, aim guides, and regression tests. The cue advances through the existing physics simulation.
