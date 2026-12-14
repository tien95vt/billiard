# Design

Share exit direction calculation between the arrow renderer and the angle measurement. Use the direction of the last path segment for a traced exit and the outgoing velocity for a straight guide. Measure it with the same reverse center-line calculation as the three-ball angle.

Publish the measurement when the canvas updates the cached preview. Associate it with the current aim inputs so the sidebar can show a reading for the matching preview. The existing switch controls both the arrow and the readout.
