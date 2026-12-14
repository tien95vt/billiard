# Design

## Context

The tip selector exposes four draw presets. The solver reads their spin offsets and uses a shared center-line axis with the three-ball angle readout.

## Decisions

### Resolve the effective draw when constructing a shot

Keep the selected profile beside the tip controls. Tay gân uses the preset as selected. Tay cu lê applies the corresponding vertical spin and calibration for two fewer draw levels, with center as a floor. Store the effective values in the same shot used by live play and the preview. Include the profile in the preview cache key.

### Use the target-centered transition at every calibrated right angle

Restore the original linear angle table indexed by effective draw level. Snap floating-point values within collision tolerance of 90° to the perpendicular of the starting center line. Use the existing cubic transition when the entry tangent would otherwise join a perpendicular line beside the first target. Leave the third ball to the collision solver.

## Trade-offs

Tay cu lê levels 1 and 2 both have a centered vertical response. An early impact or short travel can interrupt a curve. The layout readout can show an angle close to 90° even when the third ball's center is slightly offset from the calibrated 90° ray.
