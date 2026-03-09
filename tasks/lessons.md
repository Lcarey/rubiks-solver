# Lessons Learned

## 1. Three.js Euler Snapping (Gimbal Lock)
*Context:* When animating 3D mesh rotations incrementally over time, the visualizer previously snapped `(x, y, z)` euler angles to the nearest PI/2 to try and keep the cube perfectly grid-aligned mathematically.
*Lesson:* **Never snap individual Euler angle components independently.** Euler angles are order-dependent and highly susceptible to gimbal lock. Snapping `x`, `y`, and `z` separately breaks their complex interplay, frequently flipping the object entirely inside-out or causing it to point the wrong way.
*Rule:* Rely on matrix multiplication (`applyMatrix4`) and `quaternion.normalize()` instead to clean up floating point drift for stacked 3D rotations, ensuring flawless continuous behavior.

## 2. Dynamic Material Mappings vs Hardcoded
*Context:* Providing a hardcoded `[Black, Color, Color, ...]` array is insufficient for a scrambled physical cube because `p` and `o` logical positions shift.
*Lesson:* Always build mapping dynamically by taking absolute properties (Base Colors) and twisting them based on strictly extracted positional state (`p`, `o`).

## 3. Drei RoundedBox vs three-stdlib RoundedBoxGeometry
*Context:* Used `<RoundedBox>` from `@react-three/drei` and passed it an array of 6 materials expecting standard box face groupings.
*Lesson:* `drei`'s `RoundedBox` creates an `ExtrudeGeometry` internally from a 2D rounded rectangle. `ExtrudeGeometry` natively only supports **two** material groups: Front/Back shape (group 0) and the extruded depth/bevel (group 1). It silently drops any remaining 4 materials in an array when rendering!
*Rule:* When mapping 6 explicit material colors to a rounded cube, import `RoundedBoxGeometry` from `three-stdlib` and pass it to a standard `<mesh>` as a memoized geometry object, because it constructs the mesh exactly like standard `BoxGeometry` with 6 valid material groups.
