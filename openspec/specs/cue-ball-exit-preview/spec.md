# Cue Ball Exit Preview

## Purpose

Help libre players read where the cue ball leaves the first target and compare how contact, power, and spin affect that direction before the shot.

## Requirements

### Requirement: Green arrow indicates the cue ball's exit direction

The dashed green guide SHALL appear when enabled during aiming or ball placement with a valid exit. The switch below the three-ball angle card SHALL default to on. With Tay cu lê selected, the guide SHALL be a straight arrow anchored at the selected target center and aligned with the simulated exit heading. With Tay gân selected, it SHALL trace curved exits from first touch to the next ball or cushion contact or until the cue ball stops, and show straight exits from the cue center in the collision frame. During aiming, the dashed yellow line SHALL independently show the incoming aim toward the ghost ball when space permits.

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

### Requirement: The exit reflects stun, follow, and draw

The zero-degree reference SHALL point from the target center to the cue ball's starting center. A calibrated draw cut SHALL bend from the first-touch tangent into the effective level's table angle, interpolated linearly by overlap. Tay gân SHALL use the selected draw level. Tay cu lê SHALL subtract two levels, with a floor of zero. A draw selection reduced to effective level zero SHALL use the ordinary centered response. Follow and side-spin offsets use the selected tip presets.

#### Scenario: The player aims a stun cut

- **WHEN** an uncalibrated direct cut reaches a stationary target of equal mass with no cue-ball spin at impact and enough outgoing speed to keep moving
- **THEN** the green arrow follows the simulated velocity, which preserves the tangential component and retains a small forward component along the contact normal

#### Scenario: The player aims a straight follow or draw shot

- **WHEN** the cue ball strikes a stationary target straight on and retains enough speed to move
- **THEN** the green arrow points forward for follow and straight back for effective draw level 4
- **AND** effective draw levels 1, 2, and 3 point 67.5°, 45°, and 22.5° respectively from straight back

#### Scenario: Stun exit agrees with the selected ball-hit fraction

- **WHEN** an isolated uncalibrated stun shot reaches the target without an earlier impact and the cue ball continues moving
- **THEN** with the configured restitution, a half-ball hit deflects the cue ball about 59.01 degrees from its incoming direction, a three-quarter-ball hit about 73.30 degrees, and a seven-eighths hit about 78.28 degrees
- **AND** changing the power preserves these directions when the same shot meets the conditions

#### Scenario: Direct draw follows the approved table

- **WHEN** the selected stationary target receives the first direct collision at a positive effective draw level and the cue ball completes the transition
- **THEN** the rolling angles for 1/2, 5/8, 3/4, 7/8, and full hits are the following, measured from straight back
- **AND** for an effective draw level `L` and an actual overlap `f` from 1/2 through 1, the rolling angle is `22.5° × (4 − L + 8 × (1 − f))`

| Effective draw level | 1/2 | 5/8 | 3/4 | 7/8 | Full |
| --- | ---: | ---: | ---: | ---: | ---: |
| 4 | 90° | 67.5° | 45° | 22.5° | 0° |
| 3 | 112.5° | 90° | 67.5° | 45° | 22.5° |
| 2 | 135° | 112.5° | 90° | 67.5° | 45° |
| 1 | 157.5° | 135° | 112.5° | 90° | 67.5° |

#### Scenario: The draw exit mirrors by cut side

- **WHEN** otherwise identical draw shots cut the target on opposite sides
- **THEN** their exit paths mirror across the center-to-center reference line
- **AND** a full hit with a nonzero exit angle takes the side of the selected side spin, or the shooter's right when side spin is centered

#### Scenario: A draw shot has an earlier impact or a thinner contact

- **WHEN** the cue ball reaches a cushion or another ball first, the selected target is moving at impact, or the actual overlap is thinner than half a ball
- **THEN** the collision uses the ordinary spin response with the effective spin

#### Scenario: The curved path joins the target-centered rolling line

- **WHEN** a calibrated 90° draw has enough room and speed to complete the transition
- **THEN** the cue center bends from its actual contact position and joins the perpendicular ray through the first target's impact center
- **AND** the cue ball can contact a second ball on that ray if its remaining travel reaches it

#### Scenario: Fuller calibrated right-angle cuts bend more gently

- **WHEN** the player compares 1/2-, 5/8-, and 3/4-ball cuts with effective draw levels 4, 3, and 2 respectively on the same layout, at the same power, on the same side, and with no side spin, and each cue ball completes its transition
- **THEN** the fuller hits have a smaller peak heading deviation from the shared 90° rolling line

#### Scenario: The player compares profiles for a three-quarter-ball shot

- **WHEN** the player uses Tay gân at draw level 2 or Tay cu lê at draw level 4 for the same three-quarter-ball shot
- **THEN** the game uses effective draw level 2 and the same curved 90° exit for both strokes

### Requirement: The arrow is hidden when the shot has no valid exit

The game SHALL hide the green arrow when the shot cannot start, the cue ball fails to reach the selected target, another ball is hit first, or the cue ball's outgoing velocity is below the game's stopping threshold.

#### Scenario: The cue ball stops on a straight shot

- **WHEN** a non-spinning cue ball strikes a stationary target straight on and stops
- **THEN** the game hides the green arrow

#### Scenario: The shot falls short or another ball intercepts it

- **WHEN** the cue ball stops before the selected target or contacts a different ball first
- **THEN** the game hides the green arrow for the selected target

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

### Requirement: Cu lê profiles use calibrated exit angles

A direct Cu lê shot with mũi 1 through 4 SHALL use the same settled exit angle at each overlap for the selected stroke profile. With Tay cu lê, the center tip preset SHALL use the Tay cu lê column at every calibrated overlap. The angles SHALL be measured from the target-to-starting-cue ray and interpolated linearly between the following entries. Opposite cuts SHALL mirror the exit. Tip height SHALL continue to determine spin and speed. A calibrated cut that completes the transition SHALL bend from the actual cue center at contact and roll on the calibrated ray through the first target’s center at impact.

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

- **WHEN** the player selects Tay gân and the center tip preset, and the selected stationary target receives the first direct hit with at least half a ball of overlap short of a full hit
- **THEN** the straight cue-ball exit uses the draw level 1 reference plus 11.25°, measured from the target-to-starting-cue ray
- **AND** the exit mirrors to the selected cut side

| Overlap | Centered Tay gân exit |
| --- | ---: |
| 1/2 | 168.75° |
| 9/16 | 157.5° |
| 5/8 | 146.25° |
| 11/16 | 135° |
| 3/4 | 123.75° |
| 13/16 | 112.5° |
| 7/8 | 101.25° |
| 15/16 | 90° |

#### Scenario: A centered Tay gân full hit stops the cue ball

- **WHEN** the stationary selected target is struck head-on with Tay gân and the vertical tip at center
- **THEN** the ordinary centered collision stops the cue ball and the guide displays no exit arrow or numeric angle

#### Scenario: Tay cu lê uses a centered half-ball reference

- **WHEN** the selected stationary target receives the first direct hit with Tay cu lê, the center tip preset, and at least half a ball of overlap
- **THEN** the settled cue-ball exit follows the same angle table as Cu lê mũi 1 through 4, including 135° at 1/2 and 140.625° at 9/16
- **AND** the exit mirrors to the selected cut side and points straight forward at 180° on a full hit

#### Scenario: A centered hit misses the half-ball benchmark

- **WHEN** the vertical tip is at center and the actual overlap is thinner than half a ball
- **THEN** the cue ball uses the ordinary centered collision response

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
