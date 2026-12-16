# Spec Delta

## ADDED Requirements

### Requirement: Undo restores the shot's selected contact

Each undoable shot SHALL store the contact used to fire it. Undo SHALL restore that contact with the pre-shot layout so the player can repeat the aim.

#### Scenario: Undo a shot aimed with the horizontal selector

- **WHEN** the player fires from a horizontal contact selection and undoes the completed shot
- **THEN** the game restores the target, exact thickness, and cut side
- **AND** the contact illustration and enabled aim guides use the restored selection and layout

#### Scenario: Undo a shot aimed directly on the table

- **WHEN** the player fires using a contact selected directly on an object ball and undoes the completed shot
- **THEN** the game restores the same surface aim on the same target and its contact readout

#### Scenario: Undo two shots with different contacts

- **WHEN** the player fires two shots with different contacts and undoes both shots in order
- **THEN** each undo restores the contact saved for that shot, even if a different contact was selected since the shot finished
