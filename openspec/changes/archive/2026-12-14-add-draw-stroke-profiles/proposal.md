# Proposal

## Why

The same nominal tip position can produce different draw angles for two stroke profiles. The existing level-two three-quarter-ball draw points at 90° but can follow a parallel line beside the struck target.

## What Changes

- Offer Tay gân and Tay cu lê in the spin controls.
- Use the standard draw table for Tay gân and two fewer effective draw levels for Tay cu lê.
- Anchor calibrated right-angle draw paths to the struck target's center.

## Capabilities

### New Capabilities

### Modified Capabilities

- `cue-tip-selection` exposes the stroke profile in the aiming controls.
- `cue-ball-exit-preview` defines effective draw levels and target-centered right-angle exits.

## Impact

The stroke builder, live solver, and preview share the selected profile. The measured layout angle continues to describe the three ball centers.
