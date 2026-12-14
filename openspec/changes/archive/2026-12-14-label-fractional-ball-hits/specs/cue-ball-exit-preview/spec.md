# Spec Delta

## MODIFIED Requirements

### Requirement: The exit reflects stun, follow, and draw

The game SHALL apply the collision normal at first touch when determining the cue ball's outgoing direction. For an isolated direct cut into a stationary equal-mass target, with elastic contact and no spin, the cue ball SHALL follow the tangent at that contact.

#### Scenario: The player aims a stun cut

- **WHEN** a cut meets the ideal conditions and the cue ball has enough outgoing velocity to keep moving
- **THEN** the green arrow follows the tangent perpendicular to the line joining the ball centers at impact

#### Scenario: The player aims a straight follow or draw shot

- **WHEN** the cue ball strikes a stationary target straight on with enough remaining topspin or backspin to keep moving
- **THEN** the green arrow points forward for follow and back toward the incoming route for draw

#### Scenario: Stun exit agrees with the selected ball-hit fraction

- **WHEN** an isolated direct stun shot reaches the target without an earlier impact and the cue ball continues moving
- **THEN** a half-ball hit deflects the cue ball 60 degrees from its incoming direction, a three-quarter-ball hit about 75.52 degrees, and a seven-eighths hit about 82.82 degrees
- **AND** changing the power preserves these directions when the same shot meets the conditions
