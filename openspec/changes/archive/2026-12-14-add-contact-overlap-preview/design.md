# Design

## Context

The contact selector already receives the selected target ID and the signed lateral offset in ball diameters. The same data drives the fraction readout and the shot.

## Goals / Non-Goals

- Use the existing selection to explain shot thickness within the contact panel.
- Keep the illustration in the shooter's view and leave the table preview responsible for the simulated path.

## Decisions

### Project the existing selection into the illustration

Render two equal-diameter circles with a center separation of the signed offset times the illustrated diameter. Center the pair as a group so a thin direct table selection still fits. Draw the translucent white ball over the colored target and center the cue axis on the white ball.

### Visual treatment

- Visual thesis. Use felt, warm cue wood, and the red and yellow ball palette to make the two-ball silhouette legible at sidebar scale.
- Content plan. Keep the two target controls first, place the illustration immediately below, and use the existing fraction readout as its caption. Keep the clear action at the bottom of the panel.
- Interaction. Update color and visibility with the selection and use a short horizontal transition when the offset changes. Respect reduced motion.

## Risks / Trade-offs

- The illustration is a projection along the aim. The overlaps teach cut thickness while the ghost ball on the table shows the position at contact.
