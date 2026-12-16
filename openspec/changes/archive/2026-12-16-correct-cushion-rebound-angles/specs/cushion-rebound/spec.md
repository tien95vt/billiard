# Spec Delta

## Purpose

Provide predictable cushion reflections for carom practice and a consistent reference for how cue-tip spin changes a rebound.

## ADDED Requirements

### Requirement: Zero-spin rebounds preserve the incident angle

For a ball with zero side and vertical spin at contact, a cushion SHALL reverse the perpendicular velocity and apply the same speed-retention factor to both velocity components. Angles are measured from the cushion normal.

#### Scenario: Mirror an oblique hit at any cushion

- **WHEN** a ball with zero spin hits any of the four cushions, including at a grazing angle
- **THEN** the rebound angle equals the incident angle
- **AND** the ball leaves the cushion with reduced speed and continues in the same direction along the rail

### Requirement: Spin changes the rebound in the cushion's local directions

The rebound SHALL use the spin remaining at contact. Side spin SHALL modify the signed velocity parallel to the cushion in proportion to the outgoing perpendicular speed. The existing side-spin offset SHALL be the change in the signed tangent-to-normal velocity ratio. Follow SHALL lengthen an oblique rebound and draw SHALL shorten it when there is no side spin. The cushion SHALL damp the remaining spin.

#### Scenario: Compare running and reverse side spin

- **WHEN** a ball approaches obliquely and side spin adds to its motion along the cushion
- **THEN** the rebound opens away from the normal
- **AND** flipping the spin closes the rebound for moderate hits and can redirect a nearly perpendicular rebound across the normal

#### Scenario: Compare side-spin levels on a perpendicular hit

- **WHEN** a ball with no vertical spin hits a cushion perpendicularly
- **THEN** the magnitude of the outgoing parallel-to-perpendicular velocity ratio is the magnitude of the side-spin offset
- **AND** swapping left and right spin mirrors the rebound across the cushion normal

#### Scenario: Graze a cushion with side spin

- **WHEN** the perpendicular component of the approach velocity tends to zero
- **THEN** the side-spin adjustment parallel to the cushion also tends to zero

#### Scenario: Apply follow or draw without side spin

- **WHEN** two otherwise identical oblique hits use follow and draw
- **THEN** follow increases the outgoing angle from the normal and draw decreases it
- **AND** a perpendicular hit with either vertical spin returns along the normal

### Requirement: The preview and the live shot use the same rebound

The preview and live simulation SHALL resolve a cushion contact with the same collision rule.

#### Scenario: Preview an object-ball contact after a rebound

- **WHEN** an angled bank reaches the selected object ball after a cushion rebound
- **THEN** the preview matches the cue ball's live state at the end of the object-ball collision frame
