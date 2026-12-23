## Why

Phone players should be able to practice while holding the device in either orientation. In portrait, the current rotation makes the controls sideways. In native landscape, browser chrome reduces the available height and the existing header and actions make the table too small.

## What Changes

- Present a vertical table and upright controls in phone portrait.
- Give the horizontal table the full available height in native phone landscape.
- Place the scoreboard, settings, compact utility actions, shoot action, and status beside the landscape table and above or below the portrait table.
- Keep settings independently scrollable and preserve game state through orientation changes.
- Preserve existing desktop and tablet layouts.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `responsive-game-layout`: Adapt the table and controls to both phone orientations with usable touch interactions.

## Impact

Layout detection, root layout, utility and shoot button labels, responsive CSS, and browser interaction verification.
