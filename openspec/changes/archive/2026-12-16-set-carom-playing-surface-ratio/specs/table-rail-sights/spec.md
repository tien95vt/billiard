# Spec Delta

## ADDED Requirements

### Requirement: The playing surface has carom proportions and uniform sight spacing

The width between the left and right cushions SHALL be twice the height between the top and bottom cushions. The game SHALL use the same playing-surface bounds for rendering, shot simulation, and ball placement. Adjacent sight centers on every rail SHALL be separated by one eighth of the playing-surface width measured along the rail.

#### Scenario: Measure the playing surface and sights

- **WHEN** the table is drawn
- **THEN** the playing surface between the cushions has a width-to-height ratio of 2:1
- **AND** the eight intervals on each long rail equal the four intervals on each short rail, including the intervals next to the corner sights

#### Scenario: Rebound at the playing-surface edge

- **WHEN** a moving ball reaches any cushion
- **THEN** it makes contact when its center is one ball radius from the corresponding edge of the 2:1 playing surface
