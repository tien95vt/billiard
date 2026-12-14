# Proposal

## Why

Libre players need to read the angle of the three-ball layout before comparing it with a shot's rolling direction. The first target determines the vertex of that angle.

## What Changes

- Show the angle and ball order beneath the How to Play card while the player aims at a target.
- Let the player toggle the readout from the same card.
- Use the same center-to-center reference as the calibrated draw system.

## Capabilities

### New Capabilities

- `three-ball-angle` defines the center-based angle readout and its visibility.

### Modified Capabilities

## Impact

The game sidebar consumes settled ball centers from the canvas. The angle readout and draw solver share the center-line calculation.
