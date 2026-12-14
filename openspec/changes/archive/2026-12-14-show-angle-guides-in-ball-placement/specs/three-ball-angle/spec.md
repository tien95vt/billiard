# Spec Delta

## MODIFIED Requirements

### Requirement: Players may toggle the three-ball angle readout

The game SHALL provide a toggle in the three-ball angle card immediately below How to Play. The toggle SHALL be enabled by default. While enabled and a target is selected during aiming or ball placement, the card SHALL show the angle and the order of the three balls using Vietnamese labels and at most one fractional digit. Turning the toggle off SHALL hide the readout and leave the control available to turn it on again.

#### Scenario: The player turns the readout off and on

- **WHEN** the player turns off the toggle during aiming or ball placement
- **THEN** the angle and ball order are hidden
- **AND** turning the toggle on displays the angle for the current target and layout

#### Scenario: The layout changes or the aim ends

- **WHEN** the player has no selected target or fires a shot
- **THEN** the card shows no numeric angle
- **AND** the next aim after placing balls, a shot, an undo, or a new game uses the resulting layout

#### Scenario: The player drags a ball in placement mode

- **WHEN** the layout angle is enabled and the player selects a target or drags any ball in placement mode
- **THEN** the angle readout uses the current centers with the active target as its vertex

### Requirement: The table shows the measured three-ball angle

While the three-ball angle toggle is enabled and a valid layout angle is available during aiming or ball placement, the table SHALL show segments from the selected target center to the cue ball center and to the remaining ball center. An arc centered on the target SHALL mark the smaller angle between the segments. The layout guide SHALL be visually distinct from the shot guides and use the same geometry as the numerical readout.

#### Scenario: The player selects the first target

- **WHEN** the player aims at the red ball with the layout angle enabled
- **THEN** the two segments meet at the red ball center and the arc is centered there
- **AND** selecting the yellow ball moves the vertex to the yellow ball center

#### Scenario: The player changes either guide toggle

- **WHEN** the player turns the three-ball angle off or on while aiming at a valid target or placing balls with a valid target
- **THEN** the table guide hides or returns with the numerical readout
- **AND** the layout and cue-exit guides each follow their own toggle

#### Scenario: The player leaves a valid aiming state

- **WHEN** the target is cleared, the shot is in progress, or a center-to-center ray has zero length
- **THEN** the table omits the layout guide

#### Scenario: The centers are collinear

- **WHEN** the two rays point in the same direction
- **THEN** the renderer draws the segments with no visible arc
- **AND** opposite rays display a semicircle for 180°

#### Scenario: The player moves a ball in placement mode

- **WHEN** a ball is dragged with the layout guide enabled and a valid target selected
- **THEN** the two segments and arc update from the current ball centers as the ball moves
