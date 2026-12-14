# Design

## Context

The solver already identifies a centered Tay cu lê stroke and applies the follow transition at one overlap. The exit card and green arrow read the same predicted heading.

## Goals / Non-Goals

Share the calibrated Tay cu lê angle calculation between center and all four follow tip presets. Keep Tay gân on its approved center and follow tables.

## Decisions

- Apply the existing Tay cu lê exit rule at all supported actual overlaps from half a ball to full.
- Give the centered Tay cu lê shot the collision push of follow level 1 at the qualifying first impact. This supplies forward motion on a head-on hit and enough outgoing motion for fuller cuts to complete their transition.
- Shorten the Tay cu lê transition as overlap increases so fuller cuts can reach the calibrated ray earlier. Remove floating-point noise before formatting the readout to two decimal digits.
- Keep the center preset's launch spin and speed and use the ordinary response for thin, intercepted, bank-first, or moving-target contacts.

## Risks / Trade-offs

Tip presets can produce different travel distances or encounter an interruption at different times. When a shot stops or hits an obstacle during the transition, the arrow uses the last simulated segment before the interruption.
