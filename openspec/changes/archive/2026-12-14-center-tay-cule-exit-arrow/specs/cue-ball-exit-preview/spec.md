# Spec Delta

## MODIFIED Requirements

### Requirement: Green arrow indicates the cue ball's exit direction

The dashed green guide SHALL appear when enabled during aiming or ball placement with a valid exit. The switch below the three-ball angle card SHALL default to on. With Tay cu lê selected, the guide SHALL be a straight arrow anchored at the selected target center and aligned with the simulated exit heading. With Tay gân selected, it SHALL trace curved exits from first touch to the next contact or stop and show straight exits from the cue center in the collision frame. When space permits, the dashed yellow line SHALL independently show the incoming aim toward the ghost ball.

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

#### Scenario: The player selects Tay cu lê

- **WHEN** Tay cu lê is selected during aiming or ball placement and the simulation yields a valid exit
- **THEN** the arrow starts at the selected red or yellow ball center and follows a straight line in the outgoing direction
- **AND** the final simulated segment supplies the direction for a curved exit, or the outgoing velocity supplies it for a straight exit
- **AND** the displayed angle follows the arrow heading

### Requirement: Cu lê profiles use calibrated exit angles

A direct Cu lê shot with mũi 1 through 4 SHALL use the same settled exit angle at each overlap for the selected stroke profile. The angles SHALL be measured from the target-to-starting-cue ray and interpolated linearly between the following entries. Opposite cuts SHALL mirror the exit. Tip height SHALL continue to determine spin and speed. A calibrated cut that completes the transition SHALL bend from the actual cue center at contact and roll on the calibrated ray through the first target’s center at impact.

| Overlap | Tay cu lê | Tay gân |
| --- | ---: | ---: |
| Full | 180° | 180° |
| 15/16 | 174.375° | 177.1875° |
| 7/8 | 168.75° | 174.375° |
| 13/16 | 163.125° | 171.5625° |
| 3/4 | 157.5° | 168.75° |
| 11/16 | 151.875° | 165.9375° |
| 5/8 | 146.25° | 163.125° |
| 9/16 | 140.625° | 160.3125° |
| 1/2 | 135° | 157.5° |

#### Scenario: The player changes the Cu lê tip height

- **WHEN** the stationary selected target is struck first on a direct half-ball hit with Cu lê mũi 1, 2, 3, or 4
- **THEN** the outgoing cue direction measures 135° with Tay cu lê or 157.5° with Tay gân
- **AND** a full-ball hit with either profile points straight forward at 180°

#### Scenario: Tay gân uses a centered half-ball reference

- **WHEN** the selected stationary target receives the first direct half-ball hit with Tay gân and the vertical tip at center
- **THEN** the cue ball travels straight forward parallel to the starting center line at 180°

#### Scenario: A Cu lê shot has an earlier impact or a thinner contact

- **WHEN** another ball or cushion is reached first, the first target is already moving, or the overlap is thinner than half a ball
- **THEN** the cue ball uses the ordinary collision response

#### Scenario: A Cu lê cut rolls toward a remaining ball on the calibrated ray

- **WHEN** a direct Tay cu lê half-ball shot has enough room and speed to complete the transition
- **THEN** the live shot transitions from first contact onto the 135° ray through the first target’s impact center and the exit arrow points along that ray from the selected target center
- **AND** if the remaining ball lies on that ray and is within reach, the cue ball can contact it along the ray

#### Scenario: The Cu lê transition ends early

- **WHEN** a cushion, another collision, or a stop interrupts the Cu lê transition
- **THEN** the prediction ends at the actual interruption. The Tay gân guide ends there and the Tay cu lê arrow uses the direction of the last simulated segment.
