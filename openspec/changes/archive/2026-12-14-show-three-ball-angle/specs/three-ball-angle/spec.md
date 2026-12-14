# Spec Delta

## Purpose

Help libre players measure a three-ball layout while aiming and compare the measured angle with the calibrated draw reference.

## ADDED Requirements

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

The game SHALL provide a toggle in the three-ball angle card immediately below How to Play. The toggle SHALL be enabled by default. While enabled and aiming at a target, the card SHALL show the angle and the order of the three balls using Vietnamese labels and at most one fractional digit. Turning the toggle off SHALL hide the readout and leave the control available to turn it on again.

#### Scenario: The player turns the readout off and on

- **WHEN** the player turns off the toggle while aiming
- **THEN** the angle and ball order are hidden
- **AND** turning the toggle on displays the angle for the current target and layout

#### Scenario: The layout changes or the aim ends

- **WHEN** the player has no selected target, is placing balls, or fires a shot
- **THEN** the card shows no numeric angle
- **AND** the next aim after placing balls, a shot, an undo, or a new game uses the resulting layout
