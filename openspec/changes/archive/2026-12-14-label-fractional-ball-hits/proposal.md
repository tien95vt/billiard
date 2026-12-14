# Proposal

## Why

Players use ball-hit fractions such as half-ball and three-quarter-ball to discuss cut thickness. The current lateral-offset percentage uses a different scale, and discrete overlap can shift the simulated exit angle substantially at higher power.

## What Changes

- Label the red and yellow selections with the projected overlap as a ball fraction.
- Set the center, quarter-radius, half-radius, and edge controls to full, seven-eighths, three-quarters, and half-ball hits. Include the intermediate five-eighths step.
- Resolve impact when the balls first touch during a frame, so the shot and outgoing arrow share the intended collision normal.

## Capabilities

### New Capabilities

### Modified Capabilities

- `target-contact-selection` defines the fractional labels and the calibrated selector range.
- `cue-ball-exit-preview` verifies the immediate cue exit against the selected fraction for an isolated stun cut.

## Impact

The controls, shared collision step, aim preview, and regression tests change. Direct table contact selection continues to support thinner aims.
