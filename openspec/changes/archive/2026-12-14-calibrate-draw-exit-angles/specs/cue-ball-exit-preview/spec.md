# Spec Delta

## MODIFIED Requirements

### Requirement: The exit reflects stun, follow, and draw

The game SHALL use the first-touch collision normal. An isolated elastic stun cut into a stationary equal-mass target follows the tangent. For draw level `L` at the first direct hit on the selected stationary target, and actual overlap fraction `f` from 1/2 through 1, the exit angle SHALL be `22.5° × (4 − L + 8 × (1 − f))` from the reverse incoming direction.

#### Scenario: The player aims a stun cut

- **WHEN** a cut meets the ideal conditions and the cue ball has enough outgoing velocity to keep moving
- **THEN** the green arrow follows the tangent perpendicular to the line joining the ball centers at impact

#### Scenario: The player aims a straight follow or draw shot

- **WHEN** the cue ball strikes a stationary target straight on and retains enough speed to move
- **THEN** the green arrow points forward for follow and straight back for draw level 4
- **AND** direct draw levels 1, 2, and 3 point 67.5°, 45°, and 22.5° respectively from straight back

#### Scenario: Stun exit agrees with the selected ball-hit fraction

- **WHEN** an isolated direct stun shot reaches the target without an earlier impact and the cue ball continues moving
- **THEN** a half-ball hit deflects the cue ball 60 degrees from its incoming direction, a three-quarter-ball hit about 75.52 degrees, and a seven-eighths hit about 82.82 degrees
- **AND** changing the power preserves these directions when the same shot meets the conditions

#### Scenario: Direct draw follows the approved table

- **WHEN** the selected stationary target receives the first direct collision at a calibrated draw level and the cue ball continues moving
- **THEN** the exit angles for 1/2, 5/8, 3/4, 7/8, and full hits are the following, measured from straight back

| Draw level | 1/2 | 5/8 | 3/4 | 7/8 | Full |
| --- | ---: | ---: | ---: | ---: | ---: |
| 4 | 90° | 67.5° | 45° | 22.5° | 0° |
| 3 | 112.5° | 90° | 67.5° | 45° | 22.5° |
| 2 | 135° | 112.5° | 90° | 67.5° | 45° |
| 1 | 157.5° | 135° | 112.5° | 90° | 67.5° |

#### Scenario: The draw exit mirrors by cut side

- **WHEN** otherwise identical draw shots cut the target on opposite sides
- **THEN** their exit directions mirror across the incoming line
- **AND** a full hit with a nonzero exit angle takes the side of the selected side spin, or the shooter's right when side spin is centered

#### Scenario: A draw shot has an earlier impact or a thinner contact

- **WHEN** the cue ball reaches a cushion or another ball first, the selected target is moving at impact, or the actual overlap is thinner than half a ball
- **THEN** the collision uses the existing spin response
