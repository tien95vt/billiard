# Spec Delta

## MODIFIED Requirements

### Requirement: Green arrow indicates the cue ball's exit direction

The dashed green guide SHALL appear when enabled while aiming with a valid exit. The switch below the three-ball angle card SHALL default to on. For calibrated draw, the guide SHALL trace the curve and roll from first touch to the next contact or stop. For other shots, it SHALL start at the cue center in the collision frame and follow the velocity after that frame. When space permits, the dashed yellow line SHALL independently show the incoming aim toward the ghost ball.

#### Scenario: The cue ball contacts the selected target first

- **WHEN** the guide is enabled and the predicted shot contacts the selected red or yellow ball first and the cue ball keeps moving
- **THEN** the green guide shows the outgoing motion for that shot

#### Scenario: The player leaves the aiming state

- **WHEN** the player clears the contact selection, fires the shot, or enters ball placement mode
- **THEN** the game hides the green arrow

#### Scenario: The player toggles the exit guide while aiming

- **WHEN** the player turns the guide off while aiming at a selected target
- **THEN** the green guide disappears and the incoming aim and target selection remain available
- **AND** the player can fire the selected shot while the guide is off
- **AND** enabling the guide shows the exit for the current aiming settings when it is valid
