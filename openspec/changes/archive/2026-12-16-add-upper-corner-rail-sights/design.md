# Design

## Context

The canvas draws identical diamond inlays on all four wooden rail bands. A carom rail layout can use paired end marks to indicate the perpendicular cushion edges at each corner. [Diamond sights reference](https://numericana.com/answer/billiards.htm)

## Goals / Non-Goals

**Goals**

Complete all four rows by displaying a pair of end sights at each corner.

**Non-Goals**

Changes to table geometry and collision behavior are outside this rendering change.

## Decisions

Place the long-rail end sights at the left and right playing-surface bounds and the short-rail end sights at the top and bottom bounds. Use the existing sight center line on each wood band and reuse the existing diamond renderer. Draw the end sights without labels.

## Risks / Trade-offs

The placement uses table coordinates, which keeps the sights aligned under canvas scaling.
