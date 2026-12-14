# Design

## Context

The current cue tip selector continuously sets an x/y offset. The canvas uses that offset for its marker and both the preview and the live shot. The game limits the combined offset to 0.85 of the ball radius.

## Goals / Non-Goals

- Make named cue tip positions repeatable from the ball diagram or accessible named controls.
- Keep the existing spin, power, and collision model.

## Decisions

### Define levels in units of the cue ball radius

Side spin equals its signed level divided by four. This places level 2 at ±0.5 radii, or 25% and 75% of the ball width. Use four equal vertical steps per direction, reaching ±0.75 radii at level 4. Negative screen y applies follow and positive screen y applies draw. These vertical distances are an evenly spaced convention for this selector.

### Share one preset grid

Build valid x/y pairs from the two level sets using the existing combined cue tip limit. Clicking or dragging the diagram selects the nearest pair. The two named controls preserve the other axis and disable choices outside the limit. The game still receives the existing x/y shape.

### Visual treatment

- Visual thesis. Use the white cue ball as the reference surface, with quiet guide marks and a high-contrast selected tip.
- Content plan. Place the diagram above two compact Vietnamese controls and a short readout of the active levels. Keep the center action next to the readout.
- Interaction. Let pointer selection snap across the diagram and provide native keyboard controls for choosing precise levels.

## Risks / Trade-offs

- Strong side spin combined with the highest or lowest tip placements can put the tip outside the allowed radius. Keep the full range available on each axis when the other axis is centered.
