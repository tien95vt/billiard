# Cue Tip Selection

## Purpose

Let libre players repeat named follow, draw, and side-spin tip positions when comparing shots during practice.

## Requirements

### Requirement: Vertical tip placement uses named levels

The selector SHALL offer a centered tip and four equally spaced vertical levels in each direction. Follow levels 1 through 4 SHALL run upward from center. Draw levels 1 through 4 SHALL run downward from center. Level 1 SHALL be nearest the center on both sides.

#### Scenario: Choose matching vertical levels

- **WHEN** the player selects follow level 3 and draw level 3 in turn
- **THEN** the two tip positions are equally far from the center on opposite sides

#### Scenario: Aim below draw level 4

- **WHEN** the player attempts to choose a tip position below draw level 4
- **THEN** the selection uses an allowed preset and never moves below level 4

### Requirement: Side spin has four levels on each side

The selector SHALL offer mirrored left and right side-spin levels of 0.5, 1, 2, and 3. Level 2 SHALL be at one quarter and three quarters of the cue ball diameter measured from its left edge. Level 1 SHALL be halfway between center and level 2. Level 0.5 SHALL be halfway between center and level 1. Level 3 SHALL be one level-1 step farther out than level 2.

#### Scenario: Select half a level of side spin

- **WHEN** the player selects level 0.5 on either side
- **THEN** the game applies a nonzero side offset half as large as level 1 on the same side

#### Scenario: Select level 2 from both sides

- **WHEN** the player selects left and right level 2 in turn
- **THEN** the marker sits at one quarter and three quarters of the cue ball width respectively

### Requirement: Combined presets stay within the cue tip limit

The selector SHALL allow a vertical and side-spin preset together when their combined offset is within the cue tip limit. Selecting on the cue ball SHALL snap to the nearest allowed preset. The named controls SHALL make out-of-range combinations unavailable. The preview and live shot SHALL receive the same selected offset.

#### Scenario: Combine draw and side spin

- **WHEN** the player selects draw level 2 and left side-spin level 2
- **THEN** both presets appear in the selection and the preview uses their combined offset

#### Scenario: Reset to the center

- **WHEN** the player activates the center action after selecting spin
- **THEN** both axes return to zero and the marker returns to the center

### Requirement: The player can select a draw stroke profile

The spin controls SHALL offer Tay gân and Tay cu lê. Tay gân SHALL be selected by default. The current profile SHALL be used for both the preview and the fired shot. The tip diagram SHALL show the selected tip position.

#### Scenario: The player switches profiles while aiming

- **WHEN** the player changes the stroke profile while aiming at an object ball
- **THEN** the preview recalculates with that profile
- **AND** the tip position, side spin selection, and selected contact remain as chosen

#### Scenario: The player fires after switching profiles

- **WHEN** the player fires the shot after changing the profile
- **THEN** the shot uses the same profile as the preview
