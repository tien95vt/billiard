# Design

## Context

The shared frame step resolves impacts at first touch. It uses the cue ball's velocity after the elastic impulse and spin kick to advance the shot and show its exit arrow.

## Goals / Non-Goals

- Match the approved direct draw table in the actual cue ball motion and its preview.
- Keep the solver's outgoing speed, object-ball response, and existing paths for nonqualifying shots.

## Decisions

### Apply the training angle at the qualifying first contact

Store the selected draw level and target ID at launch. Keep this transient calibration through friction-only travel. Consume it at the first cue-ball contact or discard it at the first cushion. At a direct hit on the selected stationary target, measure the signed miss fraction as the cross product of the incoming unit vector and the cue-to-target normal, with its sign oriented toward the cue ball's cutting side.

When the absolute miss fraction is at most one half, compute the outgoing angle as `(4 − level + 8 × missFraction) × π / 8` radians from the reverse incoming direction. Apply this direction at the existing outgoing speed, and let the normal solver advance the rest of the frame. Thin cuts, later contacts, and contact with a moving target use the existing impulse and spin response.

### Resolve the side for a full hit

Mirror the exit around the shot axis for opposite cuts. At a full hit, the incoming line has no lateral cut direction. Use the sign of the side spin if present, and the shooter's right otherwise. This applies only to a nonzero calibrated angle.

## Risks / Trade-offs

- The table is a training calibration for this game. Its precision applies to the initial direction at the qualifying contact. A later impact can redirect the cue ball within the same frame.
