# Agent Guidelines

## Language

- Write source code, identifiers, comments, tests, and OpenSpec artifacts in English.
- Write player-facing UI text in Vietnamese, including labels, status messages, and accessibility text.

## OpenSpec

Always use OpenSpec when working in this repository. `openspec/specs/` contains the current game specifications. `openspec/changes/` contains the requirements, designs, and tasks for individual changes.

1. At the start of a request, read the relevant specs and check active changes. For read-only requests, investigations, and explanations, cross-check the source code against the current specs.
2. Before editing the project, create or continue the appropriate change. Use the OpenSpec workflows in `.agents/skills/` to prepare and update artifacts according to the repository schema. For behavior changes, describe the requirements and verifiable scenarios in a delta spec. For technical or documentation-only changes, use the OpenSpec option to skip the delta spec when appropriate.
3. Implement the change according to its spec and task list. Mark a task complete only after verifying it. After implementing and verifying a behavior change, sync the delta into the main spec for future reference.
4. When the user says “archive spec”, use the OpenSpec workflow to compare the completed change's delta with the main spec in `openspec/specs/`. Sync the requirements that still apply, validate the main spec, and move the change into `openspec/changes/archive/`. If the delta is already synced, confirm that the main spec reflects the change. If a newer change supersedes an older requirement, keep the current requirement and preserve the older delta in the archive.

If the current spec and source code differ, identify the behavior the user requested and update the change to resolve the discrepancy.

## Shot Path Testing

- Add or update unit tests whenever you change the calculations for aim direction, power, contact point, spin, exit angle, curves, ball or cushion collisions, or the preview path.
- Cover normal and edge cases for the changed behavior. For draw shots, test the angles in the approved table, both cut sides, the transition from the point of contact, and cases where the ball stops or hits an obstacle early. For arrows, compare the preview points with the simulated shot.
- Run `node --test src/utils/*.test.js` before marking a change complete. When fixing a shot path bug, add a test that reproduces it.
