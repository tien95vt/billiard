# Proposal

## Why

Players need repeatable aim settings halfway between the existing eighth-ball presets to practice smaller cut adjustments.

## What Changes

- Add 15/16, 13/16, 11/16, and 9/16 presets on both sides of the red and yellow contact controls.
- Use the selected fractional overlap for aiming, the overlap diagram, and the shot solver.
- Display direct table aims with the same fraction resolution while retaining the actual surface contact.

## Capabilities

### New Capabilities

### Modified Capabilities

- `target-contact-selection` gains sixteenth-ball steps from full through half-ball overlap.

## Impact

The contact selector and fraction labels gain more precise steps. Regression tests cover the existing aiming and draw formulas with the new inputs.
