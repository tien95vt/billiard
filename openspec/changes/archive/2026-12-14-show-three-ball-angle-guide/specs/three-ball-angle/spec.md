# Spec Delta

## ADDED Requirements

### Requirement: The table shows the measured three-ball angle

While the three-ball angle toggle is enabled and a valid layout angle is available during aiming, the table SHALL show segments from the selected target center to the cue ball center and to the remaining ball center. An arc centered on the target SHALL mark the smaller angle between the segments. The layout guide SHALL be visually distinct from the shot guides and use the same geometry as the numerical readout.

#### Scenario: The player selects the first target

- **WHEN** the player aims at the red ball with the layout angle enabled
- **THEN** the two segments meet at the red ball center and the arc is centered there
- **AND** selecting the yellow ball moves the vertex to the yellow ball center

#### Scenario: The player changes either guide toggle

- **WHEN** the player turns the three-ball angle off or on while aiming at a valid target
- **THEN** the table guide hides or returns with the numerical readout
- **AND** the layout and cue-exit guides each follow their own toggle

#### Scenario: The player leaves a valid aiming state

- **WHEN** the target is cleared, the player enters ball placement mode, the shot is in progress, or a center-to-center ray has zero length
- **THEN** the table omits the layout guide

#### Scenario: The centers are collinear

- **WHEN** the two rays point in the same direction
- **THEN** the renderer draws the segments with no visible arc
- **AND** opposite rays display a semicircle for 180°
