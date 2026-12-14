# Spec Delta

## ADDED Requirements

### Requirement: The exit guide displays its angle from the target center

The cue ball exit card SHALL report the smaller angle between the ray from the selected target center to the starting cue ball center and the ray from that target center in the guide's exit direction. The angle SHALL use the direction of the green arrowhead and display up to two fractional digits.

#### Scenario: The guide follows a straight or curved exit

- **WHEN** an enabled guide shows a valid straight or curved exit
- **THEN** the card displays the measured angle for the current aim
- **AND** the final visible segment of a curved exit supplies its direction

#### Scenario: The player compares the exit with a three-ball layout

- **WHEN** the exit heading points from the first target toward the remaining ball
- **THEN** the exit angle and the three-ball layout angle use the same measurement before display rounding

#### Scenario: The guide is hidden or unavailable

- **WHEN** the guide is disabled, the player has no target, the player enters ball placement mode, a shot starts, or there is no valid guide
- **THEN** the card displays no numeric exit angle
- **AND** restoring a valid enabled guide displays the angle for the current aim
