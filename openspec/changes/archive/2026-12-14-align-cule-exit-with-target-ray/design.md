# Design

## Context

The follow calibration redirects velocity at the first impact. A direction alone leaves the cue center offset from the ray used by the three-ball angle.

## Goals / Non-Goals

Place a completed Cu lê exit on the calibrated line through the first target at impact. Preserve the approved angle table, full-ball follow, and the centered Tay gân benchmark.

## Decisions

- Share the existing cubic waypoint sampler and impact-ordered motion with calibrated draw.
- Build the Cu lê transition from the actual impact point and the ordinary post-impact heading. Finish tangent to the calibrated target ray at a distance that lets the cue move forward while correcting its lateral offset.
- Preserve the speed from the collision. Preview the same waypoints as the live shot up to the next impact or stop.

## Risks / Trade-offs

A weak or crowded shot can stop or collide before settling on the calibrated ray. The rendered heading then reflects the last visible segment.

## Stroke behavior clarification

Tay cu lê and Tay gân have different cue-ball paths immediately after contact. Treat the Tay cu lê transition independently of the Tay gân bend. The exact Tay cu lê transition for an off-center contact remains unspecified.
