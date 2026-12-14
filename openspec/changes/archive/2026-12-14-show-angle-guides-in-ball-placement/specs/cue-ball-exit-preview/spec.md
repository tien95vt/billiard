# Spec Delta

## MODIFIED Requirements

### Requirement: Green arrow indicates the cue ball's exit direction

The dashed green guide SHALL appear when enabled during aiming or ball placement with a valid exit. The switch below the three-ball angle card SHALL default to on. For calibrated draw, the guide SHALL trace the curve and roll from first touch to the next contact or stop. For other shots, it SHALL start at the cue center in the collision frame and follow the velocity after that frame. When space permits, the dashed yellow line SHALL independently show the incoming aim toward the ghost ball.

#### Scenario: The cue ball contacts the selected target first

- **WHEN** the guide is enabled and the predicted shot contacts the selected red or yellow ball first and the cue ball keeps moving
- **THEN** the green guide shows the outgoing motion for that shot

#### Scenario: The player leaves the aiming state

- **WHEN** the player clears the contact selection or fires the shot
- **THEN** the game hides the green arrow

#### Scenario: The player toggles the exit guide while aiming

- **WHEN** the player turns the guide off while aiming at a selected target
- **THEN** the green guide disappears and the incoming aim and target selection remain available
- **AND** the player can fire the selected shot while the guide is off
- **AND** enabling the guide shows the exit for the current aiming settings when it is valid

#### Scenario: The player toggles the exit guide while placing balls

- **WHEN** the player turns off the guide in placement mode
- **THEN** the green arrow and exit angle disappear
- **AND** re-enabling the guide restores the preview for the current placement and shot settings if an exit is available

### Requirement: The preview matches the simulated shot

The game SHALL use the current layout, contact selection, power, cue tip offset, and the same physics rules as the live shot. It SHALL use the collision resolved by the simulation and preserve the live ball positions, score, and shot count while previewing.

#### Scenario: The player adjusts the shot

- **WHEN** the player changes power, cue tip offset, or the selected target contact during aiming or ball placement
- **THEN** the preview is recalculated from the new settings and the green arrow is hidden if the resulting shot has no valid exit

#### Scenario: The simulated impact differs from the ghost ball position

- **WHEN** the cue ball hits the selected target first and its center at impact differs from the ghost ball center
- **THEN** the green guide uses the simulated collision and subsequent motion appropriate to the shot
- **AND** the ghost ball continues to mark the selected aim

#### Scenario: The player aims after changing or restoring the layout

- **WHEN** the player selects a contact after placing balls, undoing a shot, or starting a new game
- **THEN** the preview uses the resulting layout

#### Scenario: The player sets up a practice shot in placement mode

- **WHEN** the player enters placement mode with an active target
- **THEN** the game keeps that target and the selected cut thickness and side
- **AND** the player can select, change, or clear the contact in the contact controls while placing balls
- **AND** dragging any ball recalculates the enabled preview using the new centers and the current shot settings
- **AND** shooting is available after placement ends with a contact still selected

### Requirement: The exit guide displays its angle from the target center

The cue ball exit card SHALL report the smaller angle between the ray from the selected target center to the starting cue ball center and the ray from that target center in the guide's exit direction. The angle SHALL use the direction of the green arrowhead and display up to two fractional digits.

#### Scenario: The guide follows a straight or curved exit

- **WHEN** an enabled guide shows a valid straight or curved exit
- **THEN** the card displays the measured angle for the current aim or placement
- **AND** the final visible segment of a curved exit supplies its direction

#### Scenario: The player compares the exit with a three-ball layout

- **WHEN** the exit heading points from the first target toward the remaining ball
- **THEN** the exit angle and the three-ball layout angle use the same measurement before display rounding

#### Scenario: The guide is hidden or unavailable

- **WHEN** the guide is disabled, the player has no target, a shot starts, or there is no valid guide
- **THEN** the card displays no numeric exit angle
- **AND** restoring a valid enabled guide displays the angle for the current aim
