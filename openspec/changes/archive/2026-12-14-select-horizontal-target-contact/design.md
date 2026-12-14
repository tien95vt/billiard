# Design

## Context

The canvas uses a target surface normal to build a ghost ball and shares shot initialization and physics between aiming and firing. The [proposal](proposal.md) adds a cue-relative control for both target balls.

## Goals / Non-Goals

- Provide continuous visual feedback while selecting a fuller or thinner shot with the same play controls and physics.
- Preserve direct contact selection on the table and use the existing cue exit preview for both input paths.

## Decisions

### Use signed projected overlap

The selector stores a signed offset from −1 to 1. A value of zero is a full hit. An offset with magnitude 0.5 gives a nominal half-ball hit, and the endpoints represent tangency. Let `F` point from the cue to the target, `P` be the perpendicular to the player's right, `D` be the distance between centers, and `L` be the ball diameter. The launch direction has lateral component `sin(δ) = L × offset / D` in this basis for separated balls.

The ghost ball is the near intersection of that ray with the circle of radius `L` around the target. The visible target contact lies midway between the ghost center and target center. Computing the direction independently from the intersection also allows a center hit when the balls start touching. Direct table selection keeps its surface normal and displays the signed perpendicular distance from the selected aim ray to the target center, in units of `L`.

### Use a native horizontal control

Each ball overlays a range input on its horizontal diameter. The input supports click, touch, drag, and keyboard, and highlights the active ball and position. All player-facing labels are Vietnamese.

## Risks / Trade-offs

- A grazing aim can miss in the discrete solver. Use the actual simulation for the outgoing arrow, including when the third ball intercepts the selected shot.
