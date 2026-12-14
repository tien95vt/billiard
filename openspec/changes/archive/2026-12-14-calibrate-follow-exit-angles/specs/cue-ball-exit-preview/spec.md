# Spec Delta

## MODIFIED Requirements

### Requirement: The exit reflects stun, follow, and draw

The zero-degree reference SHALL point from the target center to the cue ball's starting center. A calibrated draw cut SHALL bend from the first-touch tangent into the effective level's table angle, interpolated linearly by overlap. Tay gân SHALL use the selected draw level. Tay cu lê SHALL subtract two levels, with a floor of zero. Level zero uses the centered vertical response. Follow and side-spin offsets use the selected tip presets.

#### Scenario: The player aims a stun cut

- **WHEN** an ordinary stun cut meets the ideal conditions and the cue ball has enough outgoing velocity to keep moving
- **THEN** the green arrow follows the tangent perpendicular to the line joining the ball centers at impact

#### Scenario: The player aims a straight follow or draw shot

- **WHEN** the cue ball strikes a stationary target straight on and retains enough speed to move
- **THEN** the green arrow points forward for follow and straight back for effective draw level 4
- **AND** effective draw levels 1, 2, and 3 point 67.5°, 45°, and 22.5° respectively from straight back

#### Scenario: Stun exit agrees with the selected ball-hit fraction

- **WHEN** an isolated uncalibrated stun shot reaches the target without an earlier impact and the cue ball continues moving
- **THEN** a half-ball hit deflects the cue ball 60 degrees from its incoming direction, a three-quarter-ball hit about 75.52 degrees, and a seven-eighths hit about 82.82 degrees
- **AND** changing the power preserves these directions when the same shot meets the conditions

#### Scenario: Direct draw follows the approved table

- **WHEN** the selected stationary target receives the first direct collision at a positive effective draw level and the cue ball completes the transition
- **THEN** the rolling angles for 1/2, 5/8, 3/4, 7/8, and full hits are the following, measured from straight back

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

#### Scenario: The player compares profiles for a three-quarter-ball shot

- **WHEN** the player uses Tay gân at draw level 2 or Tay cu lê at draw level 4 for the same three-quarter-ball shot
- **THEN** the game uses effective draw level 2 and the same curved 90° exit for both strokes

## ADDED Requirements

### Requirement: Cu lê profiles use calibrated exit angles

A direct Cu lê shot with mũi 1 through 4 SHALL use the same exit angle at each overlap for the selected stroke profile. The angles SHALL be measured from the target-to-starting-cue ray and interpolated linearly between the following entries. Opposite cuts SHALL mirror the exit. Tip height SHALL continue to determine spin and speed.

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
