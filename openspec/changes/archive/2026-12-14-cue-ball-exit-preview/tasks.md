# Tasks

Verification record for commit `6bb8b81`. The checked items reflect the implementation and its verification.

## 1. Preview physics

- [x] 1.1 Share shot inputs and physics steps between preview and live play. Verify the collision position, exit velocity, and unchanged initial layout with `node --test`.
- [x] 1.2 Compute the exit for stun, follow, and draw shots. Verify the stun tangent, follow and draw directions, and the straight stop with `node --test`.
- [x] 1.3 Suppress the preview when the cue ball falls short or strikes another ball first. Verify both cases with `node --test`.

## 2. Canvas display

- [x] 2.1 Draw the direction from the cue ball's collision-frame center and update it when aim inputs change. Check the velocity passed to the renderer and the browser result at the same yellow contact and 70% power with a centered tip and 85% backspin.
- [x] 2.2 Clear the previous preview when leaving the current layout. Inspect the canvas transitions for shooting, ball placement, undo, and new game, and verify `npm run build` succeeds.
