# Target Contact Selection

## Purpose

Let libre players choose how full or thin a hit to play using a horizontal view of the red or yellow target ball from the cue ball's position.

## Requirements

### Requirement: Each target ball has a horizontal contact selector

The red and yellow controls SHALL each show a horizontal line through the ball center. Players SHALL be able to select a position on the line with a click, touch, drag, or keyboard. The active control SHALL show its selected position. The clear action SHALL reset the selection.

#### Scenario: Select the center of an unselected ball

- **WHEN** the player selects the midpoint of either selector
- **THEN** that ball becomes the target and its marker appears at the center

#### Scenario: Drag to change cut thickness

- **WHEN** the player drags along the selector
- **THEN** the marker moves horizontally and the table preview updates during the drag

### Requirement: The horizontal selection is relative to the cue ball

The midpoint SHALL aim through both ball centers. Left and right SHALL be relative to the view from the cue ball. The selector SHALL offer exact fractions of 1, 15/16, 7/8, 13/16, 3/4, 11/16, 5/8, 9/16, 1/2, 1/3, 1/4, and 1/8, ordered from center to either edge. The readout SHALL display the reduced ball-hit fraction.

#### Scenario: Aim at a target on a diagonal

- **WHEN** the cue ball and target are diagonally arranged and the player selects the midpoint
- **THEN** the aim passes through the centers of both balls

#### Scenario: Aim for a thinner cut

- **WHEN** the player selects a position near either edge of the horizontal selector
- **THEN** the selection snaps to one of the available fractions and the edge represents a one-eighth-ball hit

#### Scenario: Read the selected thickness

- **WHEN** the player selects a fraction on either target control
- **THEN** the readout and accessibility text show the ball-hit fraction without an offset percentage
- **AND** the aim uses the same fraction that is displayed

#### Scenario: Nudge a contact by one sixteenth

- **WHEN** the player presses an arrow key on a target control and both neighboring presets are at least half a ball
- **THEN** the selected signed offset changes by exactly 1/16 of a ball diameter
- **AND** the overlap diagram and preview use that offset for the selected cut side

#### Scenario: Nudge a contact through the thin-cut steps

- **WHEN** the player uses the arrow keys to move outward from half a ball on either side
- **THEN** the selector advances in order through 1/3, 1/4, and 1/8 and reverses that order when moving inward
- **AND** the aiming geometry and overlap illustration use the exact selected fraction, including one third

### Requirement: The aim and shot share the selected contact

The game SHALL use the same aiming geometry for the ghost ball, cue exit preview, and fired shot. Direct table selection SHALL retain the surface selection, show the closest fraction among the sixteenths and one third as an approximation when needed, and highlight the closest available control position when the offset is in range. A nonzero hit that would round to zero SHALL read as thinner than 1/16.

#### Scenario: Fire a shot from the horizontal selection

- **WHEN** the player fires using a horizontal selection
- **THEN** the cue ball launches along the same initial aim used by the preview

#### Scenario: Select a target directly on the table

- **WHEN** the player selects a contact on a red or yellow ball on the table
- **THEN** the table uses that contact and the matching control shows its ball-hit fraction
- **AND** a contact thinner than a one-eighth-ball hit keeps the target selected without showing a misleading mark on the selector

### Requirement: The contact controls illustrate projected overlap

The game SHALL show one illustration beneath the red and yellow controls when a contact is selected. It SHALL draw the selected target and an equally sized translucent white cue ball, with the cue axis through the white center. The circles SHALL overlap by the selected fraction of their diameter and show the selected cut side.

#### Scenario: Illustrate a half-ball hit

- **WHEN** the player selects a half-ball contact on the red ball
- **THEN** the red target and white cue ball overlap across half their diameter
- **AND** the cue axis through the white ball's center aligns with the facing edge of the red target

#### Scenario: Adjust the contact or select the other target

- **WHEN** the player changes the contact thickness, cut side, or target
- **THEN** the illustration updates from the current selection, including selections made directly on the table

#### Scenario: Clear the contact

- **WHEN** the contact selection is cleared
- **THEN** the illustration disappears

### Requirement: Undo restores the shot's selected contact

Each undoable shot SHALL store the contact used to fire it. Undo SHALL restore that contact with the pre-shot layout so the player can repeat the aim.

#### Scenario: Undo a shot aimed with the horizontal selector

- **WHEN** the player fires from a horizontal contact selection and undoes the completed shot
- **THEN** the game restores the target, exact thickness, and cut side
- **AND** the contact illustration and enabled aim guides use the restored selection and layout

#### Scenario: Undo a shot aimed directly on the table

- **WHEN** the player fires using a contact selected directly on an object ball and undoes the completed shot
- **THEN** the game restores the same surface aim on the same target and its contact readout

#### Scenario: Undo two shots with different contacts

- **WHEN** the player fires two shots with different contacts and undoes both shots in order
- **THEN** each undo restores the contact saved for that shot, even if a different contact was selected since the shot finished
