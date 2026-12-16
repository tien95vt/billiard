# Proposal

## Why

Undo restores the pre-shot layout and score but clears the contact. Players have to recreate the aim to repeat a practice shot.

## What Changes

- Save the selected contact with each fired shot.
- Restore the target and exact contact together with the layout when undoing that shot.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `target-contact-selection`: Restore the saved contact when undoing a shot.

## Impact

The React shot history and the canvas shot callback.
