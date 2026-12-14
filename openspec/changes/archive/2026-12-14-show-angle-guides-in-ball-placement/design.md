# Design

## Context

The table tracks live ball positions during dragging. The angle card reads center snapshots and the exit guide caches results for an unchanged aim.

## Goals / Non-Goals

Allow both existing guides to use the placement in progress. Ball drag controls and the shot solver retain their existing roles.

## Decisions

- Keep the selected target. Convert a canvas-selected contact to its stored signed cut when entering placement so it stays relative to the cue-to-target line.
- Invalidate the cached shot preview and publish updated centers when dragging actually moves a ball or placement finishes.
- Use the same simulation for the exit during aiming and placement. Keep the normal shot controls available for preview configuration and require the player to finish placement before firing.

## Risks / Trade-offs

Simulation runs once per rendered placement change when the exit guide is enabled. An intervening ball can make an exit unavailable while the layout angle remains valid.
