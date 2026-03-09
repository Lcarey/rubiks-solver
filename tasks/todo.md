# Task List

## Active Issues
- [x] Fix duplicate imports in `App.tsx` causing lint errors
- [x] Implement "Random Scramble" button
- [x] Investigate and fix 3D Cube viewer color mapping bug
  - [x] Re-verify Three.js `RoundedBoxGeometry` face material indexing (Right, Left, Top, Bottom, Front, Back)
  - [x] Correct mapping array in `App.tsx`
  - [x] Remove destructive Euler angle snapping to prevent Gimbal Lock floating point drifts during rotation
  - [x] Replace `drei`'s `ExtrudeGeometry`-based `RoundedBox` with native `RoundedBoxGeometry` to enable 6-material support
- [x] Verify 3D cube solves correctly in the browser

## Verification / Review
The visual bugs were caused by two things:
1. Component-wise Euler rotation snapping leading to axis flipping.
2. Drei's `RoundedBox` creating an `ExtrudeGeometry` that implicitly dropped 4 out of 6 materials, meaning the internal logical faces mapping never appeared on screen to begin with.

Both have been resolved. The Subagent verified optical perfection after solving.

## Future Enhancements
- Ask user for any other necessary features or polish.
