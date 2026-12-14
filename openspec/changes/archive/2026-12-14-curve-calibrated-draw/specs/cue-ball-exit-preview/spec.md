# Spec Delta

## MODIFIED Requirements

### Requirement: Green arrow indicates the cue ball's exit direction

The game SHALL show a dashed green guide while aiming when the cue ball has a valid exit. For calibrated draw cuts, it SHALL trace the simulated curve and roll from first touch until the next ball or cushion contact or until the cue ball stops. For other shots, it SHALL start at the cue ball's center in the collision frame and point along the velocity after that frame. When space permits, the dashed yellow line SHALL indicate the incoming aim toward the ghost ball.

#### Scenario: The cue ball contacts the selected target first

- **WHEN** the predicted shot contacts the selected red or yellow ball first and the cue ball keeps moving
- **THEN** the green guide shows the outgoing motion for that shot

#### Scenario: The player leaves the aiming state

- **WHEN** the player clears the contact selection, fires the shot, or enters ball placement mode
- **THEN** the game hides the green arrow

### Requirement: The preview matches the simulated shot

The game SHALL use the current layout, contact selection, power, cue tip offset, and the same physics rules as the live shot. It SHALL use the collision resolved by the simulation and preserve the live ball positions, score, and shot count while previewing.

#### Scenario: The player adjusts the shot

- **WHEN** the player changes power, cue tip offset, or the selected target contact while aiming
- **THEN** the preview is recalculated from the new settings and the green arrow is hidden if the resulting shot has no valid exit

#### Scenario: The simulated impact differs from the ghost ball position

- **WHEN** the cue ball hits the selected target first and its center at impact differs from the ghost ball center
- **THEN** the green guide uses the simulated collision and subsequent motion appropriate to the shot
- **AND** the ghost ball continues to mark the selected aim

#### Scenario: The player aims after changing or restoring the layout

- **WHEN** the player selects a contact after placing balls, undoing a shot, or starting a new game
- **THEN** the preview uses the resulting layout

### Requirement: The exit reflects stun, follow, and draw

The game SHALL use the first-touch collision normal. An isolated elastic stun cut into a stationary equal-mass target SHALL follow the tangent. A qualifying draw cut SHALL bend from that tangent and settle at the calibrated angle in the table below. The game SHALL interpolate linearly between adjacent overlap entries. Zero degrees points from the target toward the cue ball's starting center.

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

- **WHEN** the selected stationary target receives the first direct collision at a calibrated draw level and the cue ball completes the transition
- **THEN** the rolling angles for 1/2, 5/8, 3/4, 7/8, and full hits are the following, measured from straight back

| Draw level | 1/2 | 5/8 | 3/4 | 7/8 | Full |
| --- | ---: | ---: | ---: | ---: | ---: |
| 4 | 90° | 90° | 90° | 22.5° | 0° |
| 3 | 112.5° | 90° | 67.5° | 45° | 22.5° |
| 2 | 135° | 112.5° | 90° | 67.5° | 45° |
| 1 | 157.5° | 135° | 112.5° | 90° | 67.5° |

#### Scenario: The draw exit mirrors by cut side

- **WHEN** otherwise identical draw shots cut the target on opposite sides
- **THEN** their exit paths mirror across the center-to-center reference line
- **AND** a full hit with a nonzero exit angle takes the side of the selected side spin, or the shooter's right when side spin is centered

#### Scenario: A draw shot has an earlier impact or a thinner contact

- **WHEN** the cue ball reaches a cushion or another ball first, the selected target is moving at impact, or the actual overlap is thinner than half a ball
- **THEN** the collision uses the existing spin response

#### Scenario: The curved path joins the target-centered rolling line

- **WHEN** a level-4 draw from half-ball through three-quarter-ball overlap has enough room and speed to complete the transition
- **THEN** the cue center bends from its actual contact position and joins the 90° ray through the target's impact center
- **AND** at the same starting layout and power, fuller cuts in this range have a smaller peak heading deviation from the final rolling direction
- **AND** the cue ball can contact a second ball on that ray if its remaining travel reaches it
