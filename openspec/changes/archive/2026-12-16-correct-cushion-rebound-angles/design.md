# Design

## Context

The game simulates motion in two dimensions with dimensionless tip offsets and shared collision steps. Equal-angle reflection is the training baseline. Actual cushions vary with the speed and spin at impact and the construction of the cushion. [Mirror-angle reference](https://drdavepoolinfo.com/bd_articles/2017/july17.pdf#page=2) [Mathavan, Jackson, and Parkin](https://doi.org/10.1243/09544062JMES1964)

## Decisions

- Keep the existing no-spin speed retention of 0.85. Reverse the normal component and apply that retention to both components so a centered rebound is an exact mirror.
- Use the outgoing normal speed to scale the side-spin change along the rail. This creates opposite corrections for left and right spin and progressively less correction for a grazing hit. In the nominal straight-in reference across four sight intervals, a tangent-to-normal ratio of 1/4 corresponds to one interval of sideways travel. Use the existing level 1, 2, and 3 offsets of 1/4, 1/2, and 3/4 for that training reference. Actual cross-table travel is measured between ball centers at contact and is shorter than the cushion-to-cushion span. [Running and reverse spin and straight-in reference](https://drdavepoolinfo.com/FAQ/bank-kick/effects/)
- For vertical spin, scale both components by the existing follow and draw speed factor. Apply that factor once more to the parallel component so follow increases the tangent-to-normal ratio and draw decreases it. A perpendicular shot with pure vertical spin still returns along the normal. The strength of this correction remains a game parameter.
- Use the existing event order and spin decay. Preview and live play share the same collision resolver.

## Limits

The model uses a nominal training response and the game's normalized tip offsets. Table-specific angles require measurements of the cushion and ball conditions. The model does not simulate cushion deformation or three-dimensional ball rotation.
