# Responsive Game Layout

## Purpose

Provide a playable table and accessible shot controls across desktop, tablet, and mobile viewports, including automatic landscape presentation on phones.

## Requirements

### Requirement: The game fits the available viewport

The complete table SHALL remain visible and preserve its canvas aspect ratio. Desktop layouts SHALL retain the sidebars when space permits. Narrow non-phone layouts SHALL reflow without clipping controls or requiring horizontal page scrolling.

#### Scenario: Resize a desktop or tablet viewport

- **WHEN** the viewport narrows
- **THEN** the table scales uniformly and the controls reflow within the available width
- **AND** the active layout, score, and shot settings persist

### Requirement: Phones use a landscape game layout

On a phone-sized portrait touch viewport the game SHALL automatically present a clockwise-rotated landscape interface within the visible viewport. In native landscape orientation it SHALL present the same compact layout without additional rotation. The table and the shoot action SHALL remain visible while the player scrolls the settings panel, and the remaining game actions, angle controls, and instructions SHALL be reachable. Interactive controls SHALL have sufficiently large touch targets.

#### Scenario: Open the game on a portrait phone

- **WHEN** the player opens the game on a 393 by 852 CSS pixel portrait touch viewport
- **THEN** the game displays a complete landscape table and an accessible settings panel
- **AND** the player can adjust shot settings and shoot while the table remains visible

#### Scenario: Rotate the phone

- **WHEN** the player switches between portrait and landscape
- **THEN** the interface adapts automatically and preserves the current balls, score, contact, power, and spin

### Requirement: Touch input follows the displayed table and controls

Direct table selection, ball placement, and cue-tip selection SHALL map pointer coordinates to their logical positions under resizing and clockwise rotation. Touch selection SHALL accommodate small rendered balls without changing their physical collision radius. The compact contact controls SHALL offer touch-sized buttons to move the active contact by one existing selector step in either direction.

#### Scenario: Select and drag in rotated mode

- **WHEN** the player taps an object ball or drags a ball in placement mode with the rotated interface
- **THEN** the game selects the intended ball or moves it in the direction of the gesture on the displayed table
- **AND** the resulting positions and enabled guides reflect the current layout

#### Scenario: Adjust the shot in rotated mode

- **WHEN** the player changes the power, contact fraction, or cue-tip selection using touch
- **THEN** the selected setting updates and the preview and live shot use it

#### Scenario: Fine-tune the contact on a phone

- **WHEN** the player taps a direction button with an active contact
- **THEN** the selected offset changes by one existing preset step in that direction, up to the selector's endpoints
