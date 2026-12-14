# Spec Delta

## MODIFIED Requirements

### Requirement: The horizontal selection is relative to the cue ball

The midpoint SHALL aim through both ball centers. Left and right SHALL be relative to the view from the cue ball. The selector SHALL use exact projected ball-hit fractions of 1, 7/8, 3/4, 5/8, and 1/2, spaced from center to either edge. The readout SHALL display the selected fraction as a fraction of a ball.

#### Scenario: Aim at a target on a diagonal

- **WHEN** the cue ball and target are diagonally arranged and the player selects the midpoint
- **THEN** the aim passes through the centers of both balls

#### Scenario: Aim for a thinner cut

- **WHEN** the player selects a position near either edge of the horizontal selector
- **THEN** the selection snaps to the nearest fraction and the edge represents a half-ball hit
- **AND** the halfway and quarter-way positions from center to edge represent three-quarters and seven-eighths respectively

#### Scenario: Read the selected thickness

- **WHEN** the player selects a fraction on either target control
- **THEN** the readout and accessibility text show the ball-hit fraction without an offset percentage
- **AND** the aim uses the same fraction that is displayed

### Requirement: The aim and shot share the selected contact

The game SHALL use the same aiming geometry for the ghost ball, cue exit preview, and fired shot. Direct table selection SHALL retain the surface selection, show the nearest eighth as an approximation when needed, and highlight the nearest control position when the offset is in range. A nonzero hit that would round to zero SHALL read as thinner than 1/8.

#### Scenario: Fire a shot from the horizontal selection

- **WHEN** the player fires using a horizontal selection
- **THEN** the cue ball launches along the same initial aim used by the preview

#### Scenario: Select a target directly on the table

- **WHEN** the player selects a contact on a red or yellow ball on the table
- **THEN** the table uses that contact and the matching control shows its ball-hit fraction
- **AND** a contact thinner than a half-ball hit keeps the target selected without showing a misleading mark on the selector
