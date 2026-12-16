# Shot Speed and Travel

## Purpose

Make stroke power, speed transfer at impact, and ball runout consistent for carom practice.

## Requirements

### Requirement: Stroke power sets launch speed and the cloth slows each ball

The power control SHALL set cue-ball launch speed proportionally for a given cue-tip position. The simulation SHALL apply constant rolling deceleration between impacts, integrate stopping travel, and stop before any unreachable contact. For a centered maximum-power shot, the nominal free runout SHALL be five playing-surface lengths. Live motion SHALL use fixed 60 Hz physics ticks, independent of display refresh.

#### Scenario: Compare unobstructed rolling distances

- **WHEN** the initial linear speed doubles without a change in cloth resistance or an intervening collision
- **THEN** the unobstructed runout is four times as far
- **AND** the ball stops without reversing or sliding beyond the predicted stopping point

#### Scenario: Hit a farther target at the same power

- **WHEN** a cue ball rolls farther before reaching a target, with identical launch speed and geometry
- **THEN** the impact speed and transferred speed are lower

### Requirement: Equal-mass balls exchange normal momentum with measured restitution

A spin-free impact SHALL use conservation of momentum and a coefficient of restitution of 0.98 along the line joining the ball centers. Each ball SHALL keep its tangential velocity through the normal impulse. A side-spin throw adjustment SHALL be proportional to the normal impulse and applied in opposite directions to the two balls before any calibrated cue exit. A spin-dependent change in translation SHALL be limited by the available rotational energy in the training model.

#### Scenario: Compare a full hit and a cut at the same impact speed

- **WHEN** a spin-free cue ball hits a stationary target at the same speed in both setups
- **THEN** a full hit gives the target 99 percent of the incoming speed and leaves the cue ball with 1 percent
- **AND** as the hit becomes thinner the target receives less speed and the cue ball keeps more

#### Scenario: Contact a ball that is already moving

- **WHEN** two equal-mass balls approach each other along their contact normal
- **THEN** the normal impulse is based on their relative approach speed and the post-impact relative speed is 98 percent of it

### Requirement: Cushion speed loss determines the remaining travel

A zero-spin rebound SHALL retain 85 percent of the speed immediately before cushion contact and preserve the mirror angle. Follow, draw, and side spin MAY alter the rebound speed within the energy available from the incoming translation and modeled release of spin. The preview and live simulation SHALL apply the same contact and slowdown rules.

#### Scenario: Compare runout with and without a cushion

- **WHEN** a zero-spin ball rebounds and then rolls freely
- **THEN** it starts the next leg at 85 percent of its cushion approach speed
- **AND** its free runout from that point is 72.25 percent of the runout it would have had from the same speed without the cushion
