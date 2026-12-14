# Design

## Context

The layout angle card measures the ball centers while the canvas draws the shot's incoming aim and predicted exit.

## Goals / Non-Goals

Use the layout angle switch to show a matching geometric guide. Limit the change to the layout readout and rendering.

## Decisions

- Lift the layout angle toggle into the app and pass its value to the card and canvas.
- Share the vertex, endpoints, and signed smaller sweep between the numeric measurement and the canvas renderer.
- Render lavender segments and a compact arc behind the balls. Size the arc to fit within the shorter segment.

## Risks / Trade-offs

The incoming aim can nearly overlap the segment to the cue ball. Color and stroke pattern distinguish the guides where they overlap.
