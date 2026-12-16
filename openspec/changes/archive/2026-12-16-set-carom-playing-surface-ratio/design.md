# Design

## Context

The canvas is 860 by 500 units, and the frame is 48 units thick on all sides. This gives a playing surface of 764 by 404. Rail sights already divide the long edges into eight intervals and the short edges into four.

## Goals

Use a 2:1 playing surface with equal spacing between neighboring sights on all rails. Keep the existing playing width and frame thickness.

## Decisions

Derive the playing height from half the playing width. Derive the canvas size and cushion bounds from the playing dimensions and shared frame thickness. The canvas preserves its intrinsic proportions. The existing renderer, pointer mapping, ball placement, and cushion simulation all consume the shared dimensions.

## Risks / Trade-offs

The shorter frame brings the bottom cushion closer to the starting positions. Tests cover the rendered bounds and sight spacing, as well as the exact collision position at all four cushions.
