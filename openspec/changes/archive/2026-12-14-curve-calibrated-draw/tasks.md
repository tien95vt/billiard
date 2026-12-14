# Tasks

## 1. Curved draw motion

- [x] 1.1 Transition from the first-touch tangent to the approved rolling angle in the shared solver. Verify the 90° carom, the 45° rolling line, mirrored cuts, and the draw table.

## 2. Shared path preview

- [x] 2.1 Draw the simulated path to the next contact or stop. Verify its endpoint against live collision events and inspect the guide in the browser.
- [x] 2.2 Run the production build and validate the synchronized OpenSpec requirement.

## 3. Trajectory regression coverage

- [x] 3.1 Document the required trajectory unit tests in `AGENTS.md`.
- [x] 3.2 Cover draw entry and fallback geometry, early stops and impacts, and the shared preview and arrow rendering. Run the unit suite and review physics coverage.

## 4. Level-four right-angle calibration

- [x] 4.1 Anchor the half-ball through three-quarter-ball transition to the same right-angle ray, with a progressively gentler heading change. Add trajectory and preview regression tests.
- [x] 4.2 Verify the two screenshot layouts and sync the validated requirement into the main spec.
