# Design

## Evidence

Equal masses exchange momentum along the contact normal. Han measured ball-to-ball restitution of 0.98 on a carom setup. The perfectly elastic limit has cue and object speeds proportional to the sine and cosine of the cut angle. [Han, Dynamics in Carom and Three Cushion Billiards](https://electronicsandbooks.com/edt/manual/Magazine/J/Journal%20of%20Mechanical%20Science%20and%20Technology/2005%20Volume%2019/4/976-984.pdf#page=4) [Alciatore, Ball speeds and distances after stun-shot impact](https://drdavepoolinfo.com/technical_proofs/TP_3-2.pdf#page=1)

Tracked billiard balls show approximately constant deceleration during rolling and a faster initial slide. Cushion measurements vary by table and impact speed. Retain the existing 0.85 effective rebound speed ratio, also used as a fitted value in one carom-table study. [Mathavan et al., high-speed measurements](https://doi.org/10.1119/1.3157159) [Van Balen, A Virtual Billiard Assistant](https://essay.utwente.nl/fileshare/file/59134/scriptie_J_van_Balen.pdf#page=25)

## Decisions

- Keep the power scale and use a default cloth calibration of five unobstructed table lengths at centered maximum power. The simulation uses the rolling law d = v²/(2a). Speeds remain in canvas units per fixed tick. The power slider is a launch-speed control.
- Sweep for collisions with the average velocity over short time slices, truncate a slice at the earliest stop, and advance the actual speed by elapsed time before resolving the impact. Use slices of at most a quarter of a simulation tick to bound the error for simultaneous moving balls while making uninterrupted stopping distance exact. When there is only one moving ball, convert the swept contact distance to arrival time using constant deceleration. The browser render loop accumulates elapsed time and runs the same fixed ticks as prediction.
- Use the existing normal impulse solver with restitution 0.98. Scale the side-spin throw by normal impulse and apply its reaction to the cue ball. Keep the existing calibrated follow and draw exit directions. Shorten the transition for fuller follow shots and right-angle draw shots with little remaining runout when their geometry permits it.
- Use the solid-sphere inertia and tip-offset velocity ratio as a nominal bound on conversion of existing spin into translation. Cap excess linear speed without rotating the outgoing direction. Keep zero-spin cushion speed retention at 0.85, so under the same cloth resistance its free runout scales by 0.85².

## Limits

This practice model approximates slide and roll by an effective rolling deceleration and keeps the existing two-dimensional spin and exit calibrations. Exact speeds and distances on a particular table depend on the ball set, cloth, cushion, and stroke and need measurements.
