# Spec Delta

## MODIFIED Requirements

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
