# Proposal

## Why

The cushion currently damps only the normal velocity when a ball has no spin. This changes its rebound angle even on a centered shot and makes it harder to practice mirror-angle banks. The current side-spin adjustment also gives a sizable kick at grazing contact.

## What Changes

- Use equal incident and rebound angles for balls with zero spin.
- Calculate the side-spin adjustment in the cushion's local directions, with smaller angular changes for grazing hits.
- Account for the existing follow and draw settings in the rebound and apply the same rules to the live and preview simulations.

## Capabilities

### New Capabilities

- `cushion-rebound`: Defines training behavior for centered, side-spin, follow, and draw cushion contacts.

### Modified Capabilities

None.

## Impact

Shared cushion collision physics and regression tests for all four rails.
