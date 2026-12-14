# Design

## Context

The contact slider converts integer steps to a signed miss distance in units of ball diameter. The aiming solver and both draw profiles accept continuous offsets.

## Decisions

Use sixteen steps per diameter and keep the half-ball limit at eight steps from center. Use the same resolution for reduced labels, range values, and the approximate readout of direct surface contact. The overlap diagram uses the actual signed offset and the shot solver uses the actual first-touch geometry.

Regression tests will cover the new fractions in both cut directions, exact initial aim, and rolling angles between the original draw table entries for both profiles.
