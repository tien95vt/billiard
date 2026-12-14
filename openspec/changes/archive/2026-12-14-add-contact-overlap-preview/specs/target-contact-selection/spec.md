# Spec Delta

## ADDED Requirements

### Requirement: The contact controls illustrate projected overlap

The game SHALL show one illustration beneath the red and yellow controls when a contact is selected. It SHALL draw the selected target and an equally sized translucent white cue ball, with the cue axis through the white center. The circles SHALL overlap by the selected fraction of their diameter and show the selected cut side.

#### Scenario: Illustrate a half-ball hit

- **WHEN** the player selects a half-ball contact on the red ball
- **THEN** the red target and white cue ball overlap across half their diameter
- **AND** the cue axis through the white ball's center aligns with the facing edge of the red target

#### Scenario: Adjust the contact or select the other target

- **WHEN** the player changes the contact thickness, cut side, or target
- **THEN** the illustration updates from the current selection, including selections made directly on the table

#### Scenario: Clear the contact

- **WHEN** the contact selection is cleared
- **THEN** the illustration disappears
