# Design

## Context

The current range control derives its value from a uniform sixteenth-ball offset and ends at half a ball.

## Decisions

- Use the native range control to select a signed index into ordered offset presets. Keep the existing nine fractions and append offsets of 2/3, 3/4, and 7/8 for the three thin cuts.
- Pass the selected signed offset to the existing shot geometry and overlap illustration. Direct table selection keeps its actual surface contact and highlights the nearest preset within the selector range.
- Add one-third recognition to the existing fraction labels. Keep the ordinary collision response for thin cuts.
