# Design

## Context

The canvas resolves an aim from the selected contact, snapshots the ball centers, and clears the contact when a shot fires. The app already keeps a bounded undo history with the pre-shot layout and score.

## Decisions

Pass the contact actually used to fire the shot through the existing shot callback. Store a copy with the app's undo entry. The app restores the controlled contact state as part of undo, while the canvas restores the ball centers and invalidates its preview cache. Preserve both full contact representations so the restored shot uses the original mode and geometry.

## Risks / Trade-offs

The contact and ball layout come from the same undo entry. This avoids pairing a restored layout with a later contact selection.
