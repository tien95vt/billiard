# Spec Delta

## Purpose

Help libre players read where the cue ball leaves the first target and compare how contact, power, and spin affect that direction before the shot.

## ADDED Requirements

### Requirement: Green arrow indicates the cue ball's exit direction

The game SHALL show a dashed green arrow while aiming when a valid exit direction exists. It SHALL start at the cue ball's center in the collision frame and point along the cue ball's velocity after that frame. When space permits, the dashed yellow line SHALL indicate the incoming aim toward the ghost ball.

#### Scenario: The cue ball contacts the selected target first

- **WHEN** the predicted shot contacts the selected red or yellow ball first and the cue ball keeps moving
- **THEN** the green arrow starts at the cue ball's center in the collision frame and points along its outgoing direction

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
- **THEN** the green arrow uses the position and exit velocity from the simulated collision frame
- **AND** the ghost ball continues to mark the selected aim

#### Scenario: The player aims after changing or restoring the layout

- **WHEN** the player selects a contact after placing balls, undoing a shot, or starting a new game
- **THEN** the preview uses the resulting layout

### Requirement: The exit reflects stun, follow, and draw

The game SHALL show the post-impact direction from the current physics model. A direct cut between equal-mass balls with a stationary target, perfectly elastic contact, and a non-spinning cue ball follows the tangent.

#### Scenario: The player aims a stun cut

- **WHEN** a cut meets the ideal conditions and the cue ball has enough outgoing velocity to keep moving
- **THEN** the green arrow follows the tangent perpendicular to the line joining the ball centers at impact

#### Scenario: The player aims a straight follow or draw shot

- **WHEN** the cue ball strikes a stationary target straight on with enough remaining topspin or backspin to keep moving
- **THEN** the green arrow points forward for follow and back toward the incoming route for draw

### Requirement: The arrow is hidden when the shot has no valid exit

The game SHALL hide the green arrow when the shot cannot start, the cue ball fails to reach the selected target, another ball is hit first, or the cue ball's outgoing velocity is below the game's stopping threshold.

#### Scenario: The cue ball stops on a straight shot

- **WHEN** a non-spinning cue ball strikes a stationary target straight on and stops
- **THEN** the game hides the green arrow

#### Scenario: The shot falls short or another ball intercepts it

- **WHEN** the cue ball stops before the selected target or contacts a different ball first
- **THEN** the game hides the green arrow for the selected target
