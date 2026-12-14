# Spec Delta

## Purpose

Let libre players choose how full or thin a hit to play using a horizontal view of the red or yellow target ball from the cue ball's position.

## ADDED Requirements

### Requirement: Each target ball has a horizontal contact selector

The red and yellow controls SHALL each show a horizontal line through the ball center. Players SHALL be able to select a position on the line with a click, touch, drag, or keyboard. The active control SHALL show its selected position. The clear action SHALL reset the selection.

#### Scenario: Select the center of an unselected ball

- **WHEN** the player selects the midpoint of either selector
- **THEN** that ball becomes the target and its marker appears at the center

#### Scenario: Drag to change cut thickness

- **WHEN** the player drags along the selector
- **THEN** the marker moves horizontally and the table preview updates during the drag

### Requirement: The horizontal selection is relative to the cue ball

The midpoint SHALL produce a center-to-center aim for the selected target at any table angle. Moving left or right SHALL aim for a cut on that side as viewed from the cue ball. Moving farther from the midpoint SHALL reduce the nominal projected overlap between the balls.

#### Scenario: Aim at a target on a diagonal

- **WHEN** the cue ball and target are diagonally arranged and the player selects the midpoint
- **THEN** the aim passes through the centers of both balls

#### Scenario: Aim for a thinner cut

- **WHEN** the player moves farther from center on either side
- **THEN** the aim passes farther from the target's center toward that side
- **AND** the endpoint represents a grazing aim, for which the simulation may show no contact

### Requirement: The aim and shot share the selected contact

The game SHALL use the same aiming geometry for the ghost ball, the cue exit preview, and the fired shot. Selecting a contact directly on the table SHALL retain the surface selection and show its corresponding horizontal offset in the matching control.

#### Scenario: Fire a shot from the horizontal selection

- **WHEN** the player fires using a horizontal selection
- **THEN** the cue ball launches along the same initial aim used by the preview

#### Scenario: Select a target directly on the table

- **WHEN** the player selects a contact on a red or yellow ball on the table
- **THEN** the table uses that contact, and the corresponding selector reflects the shot's lateral offset
