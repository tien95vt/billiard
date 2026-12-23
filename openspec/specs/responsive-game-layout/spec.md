# Responsive Game Layout

## Purpose

Provide a playable table and accessible shot controls across desktop, tablet, and mobile viewports, including portrait and landscape presentation that follows the orientation of phones.

## Requirements

### Requirement: The game fits the available viewport

The complete table SHALL remain visible and preserve its canvas aspect ratio. Desktop layouts SHALL retain the sidebars when space permits. Narrow non-phone layouts SHALL reflow without clipping controls or requiring horizontal page scrolling.

#### Scenario: Resize a desktop or tablet viewport

- **WHEN** the viewport narrows
- **THEN** the table scales uniformly and the controls reflow within the available width
- **AND** the active layout, score, and shot settings persist

### Requirement: Phones adapt the game layout to device orientation

On a phone-sized portrait touch viewport the game SHALL present a vertical table with upright interface text and controls within the visible viewport. On a compact native landscape touch viewport the game SHALL present a horizontal table occupying the available height, subject to its aspect ratio and the space required by the controls. The scoreboard, scrollable shot settings, utility actions, shoot action, and status SHALL occupy a panel beside the landscape table or above and below the portrait table. The table and the shoot action SHALL remain visible while the player scrolls the settings panel, and the remaining game actions, angle controls, and instructions SHALL be reachable. Interactive controls SHALL have sufficiently large touch targets.

#### Scenario: Open the game on a portrait phone

- **WHEN** the player opens the game on a 393 by 852 CSS pixel portrait touch viewport
- **THEN** the game displays a complete vertical table with upright rail numbers, readable controls, and an accessible settings panel
- **AND** the player can adjust shot settings and shoot while the table remains visible

#### Scenario: Play in native phone landscape with limited height

- **WHEN** a player uses a 734 by 283 CSS pixel native landscape touch viewport
- **THEN** the entire table is visible at its original aspect ratio and occupies at least the viewport height minus 16 CSS pixels
- **AND** the scoreboard, status, settings, new game, undo, placement and shoot controls are beside the table
- **AND** the utility and shoot actions have touch targets of at least 44 by 44 CSS pixels
- **AND** scrolling the settings leaves the table and actions visible and stationary

#### Scenario: Rotate the phone

- **WHEN** the player switches between portrait and landscape
- **THEN** the table follows the orientation of the phone and controls remain upright
- **AND** the interface adapts automatically and preserves the current balls, score, contact, power, and spin

### Requirement: Touch input follows the displayed table and controls

Direct table selection, ball placement, and cue-tip selection SHALL map pointer coordinates to their logical positions under resizing and rotation of the portrait table. The upright controls SHALL respond along their own displayed axes in either orientation. The selected cue-tip marker SHALL match the upright spin selector on the portrait table. Touch selection SHALL accommodate small rendered balls without changing their physical collision radius. The compact contact controls SHALL offer touch-sized buttons to move the active contact by one existing selector step in either direction.

#### Scenario: Select and drag in rotated mode

- **WHEN** the player taps an object ball or drags a ball in placement mode on the vertical portrait table
- **THEN** the game selects the intended ball or moves it in the direction of the gesture on the displayed table
- **AND** the resulting positions and enabled guides reflect the current layout

#### Scenario: Adjust the shot in rotated mode

- **WHEN** the player changes the power, contact fraction, or cue-tip selection using the upright controls in portrait
- **THEN** the selected setting updates and the preview and live shot use it

#### Scenario: Fine-tune the contact on a phone

- **WHEN** the player taps a direction button with an active contact
- **THEN** the selected offset changes by one existing preset step in that direction, up to the selector's endpoints
