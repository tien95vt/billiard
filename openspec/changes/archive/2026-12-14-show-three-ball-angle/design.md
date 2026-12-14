# Design

## Context

The canvas owns the mutable ball positions and the sidebar owns the current target selection. Draw calibration already stores the direction between the starting cue and target centers.

## Goals

- Read the layout from those same centers and show which ball is the vertex.
- Refresh the measurement when a different target is selected or after the layout changes.

## Decisions

### Share the center-line direction

Extract unit-vector construction into the shared geometry module. Use it for the draw solver's center-to-center axis and the angle calculation. Measure the angle from the reverse of this axis using the absolute cross product and dot product. Return an unavailable measurement when either ray cannot be constructed.

### Publish the settled layout

Give the sidebar a position snapshot when a game begins, a shot settles, ball placement ends, or an undo is applied. Derive the readout from the snapshot and selected target in the sidebar. Keep the switch state in the card for the current game session and hide the angle whenever the game is outside its aiming phase.

## Risks / Trade-offs

Refreshing from the settled layout avoids sidebar updates on animation frames. The numerical readout rounds to one decimal place; the simulation uses full-precision coordinates.
