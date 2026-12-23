## Context

The compact landscape workspace fits dynamic viewport dimensions but rotates the entire interface on portrait phones. Short native landscape viewports also lose table height to the header and action rows.

## Decisions

- Distinguish native compact landscape and portrait touch viewports with media queries. Retain the existing non-phone layout.
- Use a phone grid with the table spanning all rows on the left in landscape and a portrait table centered above a scrollable settings area. Place all control text upright in both orientations.
- Rotate only the portrait canvas around its center and calculate its size from the available board container dimensions. Scope the existing rotated pointer mapping to that canvas so the logical table geometry and game state remain consistent and the cue-tip controls map to their upright axes.
- Keep the existing component hierarchy and use CSS display contents on layout wrappers so the canvas remains mounted during rotation.
- Use abbreviated Vietnamese actions and status messages for phone layouts, preserving full accessible action labels. Keep the action row visible while settings scroll.
- Counter-rotate rail numbers and shot feedback in portrait to keep them readable. Transform the display-only cue-tip marker so it matches the upright selector.

## Risks / Trade-offs

- Short browser viewports limit the visible settings. Independently scrollable settings and a persistent action row keep all controls reachable.
- The table scales uniformly to fit both dimensions without changing the playing surface geometry.
- Verify touch selection, ball placement, cue-tip selection, and orientation changes across representative phone viewports, and compare desktop geometry.
