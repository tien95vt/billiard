# Design

## Context

The renderer receives the simulated exit and draws its path or an arrow from the cue's collision frame. The three-ball angle is measured from the first target's center.

## Goals / Non-Goals

Give the Tay cu lê direction arrow the same vertex as the layout angle. Keep the solver's simulated shot and exit-angle calculation.

## Decisions

- Pass the selected target as the arrow origin when the hand selection is Tay cu lê.
- Draw a straight reference arrow from that origin using the existing direction calculation. It uses the same straight-arrow length as the existing renderer.
- Use the same rendering rule during aiming and ball placement.

## Risks / Trade-offs

The Tay cu lê arrow represents heading. The simulated cue ball still starts its outgoing motion at its actual point of contact.
