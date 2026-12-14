# Spec Delta

## ADDED Requirements

### Requirement: The player can select a draw stroke profile

The spin controls SHALL offer Tay gân and Tay cu lê. Tay gân SHALL be selected by default. The current profile SHALL be used for both the preview and the fired shot. The tip diagram SHALL show the selected tip position.

#### Scenario: The player switches profiles while aiming

- **WHEN** the player changes the stroke profile while aiming at an object ball
- **THEN** the preview recalculates with that profile
- **AND** the tip position, side spin selection, and selected contact remain as chosen

#### Scenario: The player fires after switching profiles

- **WHEN** the player fires the shot after changing the profile
- **THEN** the shot uses the same profile as the preview
