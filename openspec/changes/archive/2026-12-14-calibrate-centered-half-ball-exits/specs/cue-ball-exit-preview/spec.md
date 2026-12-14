# Spec Delta

## MODIFIED Requirements

### Requirement: Cu lê profiles use calibrated exit angles

A direct Cu lê shot with mũi 1 through 4 SHALL use the same settled exit angle at each overlap for the selected stroke profile. The angles SHALL be measured from the target-to-starting-cue ray and interpolated linearly between the following entries. Opposite cuts SHALL mirror the exit. Tip height SHALL continue to determine spin and speed. A calibrated cut that completes the transition SHALL bend from the actual cue center at contact and roll on the calibrated ray through the first target’s center at impact.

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
- **THEN** the straight cue-ball exit measures 118° from the target-to-starting-cue ray
- **AND** the exit mirrors to the selected cut side

#### Scenario: Tay cu lê uses a centered half-ball reference

- **WHEN** the selected stationary target receives the first direct half-ball hit with Tay cu lê and the vertical tip at center
- **THEN** the settled cue-ball exit measures 135° from the target-to-starting-cue ray, matching Cu lê mũi 1
- **AND** the exit mirrors to the selected cut side

#### Scenario: A centered hit misses the half-ball benchmark

- **WHEN** the vertical tip is at center and the actual overlap differs from half a ball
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
