# Design

## Context

The application uses a flex-wrap row with fixed-width sidebars and a non-shrinking canvas. The global unlayered reset also overrides Tailwind spacing utilities. The game already maintains a single canvas with fixed logical coordinates and shared simulation state.

## Decisions

- Use responsive grid areas and place the canvas within flexible width and height constraints. Retain the desktop sidebar layout and use a reflowed layout on tablet and narrow desktop widths.
- Use a media-query hook to detect phone-sized portrait touch screens and short landscape screens. Rotate the game shell clockwise in portrait phone mode using swapped dynamic viewport dimensions. Native landscape uses the compact shell directly. Keep the canvas mounted through orientation changes.
- The compact layout keeps the table, game actions, status, and shoot button visible. It places the shot settings, angle toggles, and instructions in a scrollable side panel. Increase touch-target sizes and text contrast in this layout. Use the existing contact preset mapping for single-step direction buttons. On wide desktop screens with enough height, bound the settings panel so the shoot action stays visible.
- Use a shared normalized pointer-coordinate mapping for the canvas and cue-tip diagram. Pointer capture supports continuous ball placement and cancellation. Touch hit testing uses a minimum screen-space target radius and chooses the nearest eligible ball.

## Verification

Check the displayed layout at representative desktop, tablet, portrait mobile, and landscape mobile dimensions. Exercise direct aim, contact and power controls, spin selection, ball placement, scrolling, shooting, and undo. Unit-test coordinate mapping at different scales and rotation states.
