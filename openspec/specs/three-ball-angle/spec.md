# Three-Ball Angle

## Purpose

Help libre players measure a three-ball layout while aiming and compare the measured angle with the calibrated draw reference.

## Requirements

### Requirement: The selected target is the vertex of the three-ball angle

The game SHALL measure the smaller angle from the ray pointing from the selected target's center to the starting cue ball's center to the ray pointing from the selected target's center to the remaining ball's center. The first ray SHALL be the zero-degree reference used by calibrated draw. The measurement SHALL depend only on the selected target and the ball centers.

#### Scenario: The player changes the selected target

- **WHEN** the player selects red as the target
- **THEN** the game measures white–red–yellow
- **AND** selecting yellow measures white–yellow–red from the same layout

#### Scenario: The player measures a right-angle draw layout

- **WHEN** the cue center and the remaining ball center are on perpendicular rays from the first target center
- **THEN** the game displays 90° for that target
- **AND** a calibrated 90° draw completing its curve on the side of the remaining ball rolls along the ray through that ball

#### Scenario: The player adjusts a shot from the same layout

- **WHEN** the player changes shot power, cue tip offset, or the contact point on the same target
- **THEN** the displayed layout angle stays the same

#### Scenario: The player measures collinear or invalid geometry

- **WHEN** the two rays point in the same direction or opposite directions
- **THEN** the measurement is 0° or 180° respectively
- **AND** if either ray has zero length, the game shows that the angle is unavailable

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
