# Design

## Context

The calibrated solver previously applied the table angle immediately at the cue center. That center is one diameter from the target at impact. Applying the final heading there can leave a path parallel to the target-centered line.

## Goals / Non-Goals

- Start a draw cut at first touch and transition into the approved rolling angle.
- Use one path for the fired shot and its guide while resolving cushions and other balls in impact order.

## Decisions

### Join a line through the struck target

Use the starting center-to-center axis to orient the approved angle. For a cut, use the cue ball's tangential velocity from the elastic impact as the entry direction. Construct a quadratic curve with the impact position as its first point, a point ahead on the tangent as its control, and a final point beyond the control along the calibrated exit direction.

Choose the tangent control at the intersection with the forward ray through the target center when that intersection permits a short arc. When a level-4 right-angle cut needs a longer intersection, use a cubic transition with its first control along the impact tangent and its second on the target-centered ray behind the endpoint. Give fuller cuts more distance along the ray to move across gently. The shorter quadratic transition is retained when it can provide the right-angle entry for a half-ball cut. Other angles can use a parallel rolling line when a short join is unavailable.

Use 90° throughout the level-4 overlap range from 1/2 to 3/4, including 5/8. Interpolate toward the existing 22.5° at 7/8 so direct selections remain continuous. The curve depends on the struck target and the cut geometry. The third ball acts as a collider. A full hit has no cut tangent and uses its existing straight exit.

### Use the shared solver for the curve and preview

Advance through short segments of the curve as additional events in the frame solver. Keep speed and resistance from the current model. End the transition on a ball or cushion impact or when the cue ball stops. Use the final exit direction when the curve ends. The preview records the same segment endpoints and the first subsequent impact or stop.

## Risks / Trade-offs

- A glancing approach can put the tangent intersection behind the impact or too far from the target. Other draw angles still preserve their rolling direction with the shorter transition in that case.
- A weak hit can stop before the curve ends. Preview the travel the cue ball can actually complete.
