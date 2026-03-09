import React, { useRef, useState, useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBoxGeometry } from 'three-stdlib';
import * as THREE from 'three';
import { Move } from '../solver/cube';

interface CubieVisual {
  id: number;
  logicalPos: number; // 0-7
  meshRef: React.RefObject<THREE.Mesh | null>;
  materials: THREE.Material[];
}

interface CubeViewerProps {
  // Array of 8 corners, 6 faces each (Right, Left, Top, Bottom, Front, Back)
  initialCubieColors: string[][];
  moveSequence: Move[];
  currentMoveIndex: number;
  onMoveComplete: () => void;
  speedMs?: number;
}

export const CubeViewer: React.FC<CubeViewerProps> = ({ initialCubieColors, moveSequence, currentMoveIndex, onMoveComplete, speedMs = 300 }) => {
  const groupRef = useRef<THREE.Group>(null);
  const [cubies, setCubies] = useState<CubieVisual[]>([]);
  
  const boxGeometry = useMemo(() => new RoundedBoxGeometry(0.96, 0.96, 0.96, 4, 0.05), []);
  const animationState = useRef({
    animating: false,
    move: null as Move | null,
    progress: 0,
    startTime: 0,
    // which pieces are moving?
    activeCubies: [] as CubieVisual[],
    // rotation axis and target angle
    axis: new THREE.Vector3(),
    angle: 0,
  });

  useEffect(() => {
    // Initialize 8 cubies
    const newCubies: CubieVisual[] = [];
    for (let i = 0; i < 8; i++) {
      const materials = initialCubieColors[i].map((colorHex) =>
        new THREE.MeshStandardMaterial({
          color: colorHex,
          roughness: 0.1,
          metalness: 0.1,
        })
      );
      newCubies.push({
        id: i,
        logicalPos: i,
        meshRef: React.createRef<THREE.Mesh>(),
        materials,
      });
    }
    setCubies(newCubies);
  }, [initialCubieColors]);

  // Positions based on logicalPos 0-7
  // 0: UBL (-x, +y, -z)
  // 1: UBR (+x, +y, -z)
  // 2: UFR (+x, +y, +z)
  // 3: UFL (-x, +y, +z)
  // 4: DFL (-x, -y, +z)
  // 5: DFR (+x, -y, +z)
  // 6: DBR (+x, -y, -z)
  // 7: DBL (-x, -y, -z)
  const getPosition = (logicalPos: number): [number, number, number] => {
    const y = logicalPos < 4 ? 0.5 : -0.5;
    const x = [1, 2, 5, 6].includes(logicalPos) ? 0.5 : -0.5;
    const z = [2, 3, 4, 5].includes(logicalPos) ? 0.5 : -0.5;
    return [x, y, z];
  };

  useEffect(() => {
    if (currentMoveIndex >= 0 && currentMoveIndex < moveSequence.length && !animationState.current.animating && cubies.length === 8) {
      startAnimation(moveSequence[currentMoveIndex]);
    }
  }, [currentMoveIndex, moveSequence, cubies]);

  const startAnimation = (move: Move) => {
    const face = Math.floor(move / 3);
    const type = move % 3; // 0: clock, 1: counter, 2: 180

    let activePos: number[] = [];
    let axis = new THREE.Vector3();
    let angle = (Math.PI / 2) * (type === 0 ? -1 : type === 1 ? 1 : -2); 

    // Adjust angles based on looking at the face
    // For standard rotation:
    if (face === 0) { // U
      activePos = [0, 1, 2, 3];
      axis.set(0, 1, 0); // Y axis. Clockwise looking from top is negative Y rotation. Wait, looking down Y, clockwise is -Y rotation.
      angle *= 1; 
    } else if (face === 1) { // D
      activePos = [4, 5, 6, 7];
      axis.set(0, 1, 0); 
      // looking from bottom, clockwise is +Y rotation
      angle *= -1;
    } else if (face === 2) { // R
      activePos = [1, 2, 5, 6];
      axis.set(1, 0, 0);
      // looking from right, clockwise is -X rotation
      angle *= 1;
    } else if (face === 3) { // L
      activePos = [0, 3, 4, 7];
      axis.set(1, 0, 0);
      angle *= -1;
    } else if (face === 4) { // F
      activePos = [2, 3, 4, 5];
      axis.set(0, 0, 1);
      angle *= 1; // looking from front, clockwise is -Z rotation
    } else if (face === 5) { // B
      activePos = [0, 1, 6, 7];
      axis.set(0, 0, 1);
      angle *= -1;
    }

    const activeCubs = cubies.filter(c => activePos.includes(c.logicalPos));

    // Reset group rotation just in case
    if (groupRef.current) {
      groupRef.current.rotation.set(0, 0, 0);
      groupRef.current.updateMatrixWorld();
    }

    // Attach meshes to group for animation
    activeCubs.forEach(c => {
      if (c.meshRef.current && groupRef.current) {
        // We leave them in scene, but apply group transform in useFrame
      }
    });

    animationState.current = {
      animating: true,
      move,
      progress: 0,
      startTime: performance.now(),
      activeCubies: activeCubs,
      axis,
      angle,
    };
  };

  useFrame(() => {
    const state = animationState.current;
    if (!state.animating || !groupRef.current) return;

    const elapsed = performance.now() - state.startTime;
    let rawProgress = elapsed / speedMs;
    if (rawProgress >= 1) rawProgress = 1;

    // smooth step
    const progress = rawProgress * rawProgress * (3 - 2 * rawProgress);

    const currentAngle = state.angle * progress;
    groupRef.current.setRotationFromAxisAngle(state.axis, currentAngle);
    groupRef.current.updateMatrixWorld();

    if (rawProgress >= 1) {
      // apply final transform to individual meshes and update logical pos
      state.animating = false;
      const groupMatrix = groupRef.current.matrix.clone();

      state.activeCubies.forEach(c => {
        if (c.meshRef.current) {
          c.meshRef.current.applyMatrix4(groupMatrix);
          // Snap to exact values to avoid float drift
          c.meshRef.current.position.x = Math.round(c.meshRef.current.position.x * 2) / 2;
          c.meshRef.current.position.y = Math.round(c.meshRef.current.position.y * 2) / 2;
          c.meshRef.current.position.z = Math.round(c.meshRef.current.position.z * 2) / 2;
          
          // Keep exact quaternions to avoid gimbal lock drift from Euler snapping!
          c.meshRef.current.quaternion.normalize();

          // Update logical positions based on primitive basic cycle shifts
          // This is a direct physical simulation. 
          // We can just rely on the new physical positions (x,y,z) to determine the new logicalPos!
          const { x, y, z } = c.meshRef.current.position;
          let newPos = 0;
          if (y > 0) {
            if (x < 0 && z < 0) newPos = 0;
            else if (x > 0 && z < 0) newPos = 1;
            else if (x > 0 && z > 0) newPos = 2;
            else if (x < 0 && z > 0) newPos = 3;
          } else {
            if (x < 0 && z > 0) newPos = 4;
            else if (x > 0 && z > 0) newPos = 5;
            else if (x > 0 && z < 0) newPos = 6;
            else if (x < 0 && z < 0) newPos = 7;
          }
          c.logicalPos = newPos;
        }
      });
      
      groupRef.current.rotation.set(0, 0, 0);
      groupRef.current.updateMatrixWorld();

      onMoveComplete();
    }
  });

  return (
    <>
      <ambientLight intensity={0.6} />
      <directionalLight position={[5, 5, 5]} intensity={1.5} />
      <directionalLight position={[-5, -5, -5]} intensity={0.5} />
      
      {/* We need an invisible root group. To apply rotations without reparenting, 
          we wrap the active meshes inside a group. 
          Actually, threejs declarative makes reparenting tricky. 
          The best way: render 8 meshes. For active ones, put them in a group. 
          But changing the React tree unmounts/remounts meshes, resetting rotation.
          So we use a stationary global group just to generate the `groupMatrix` in useFrame,
          and we apply the matrix to the meshes ourselves!
          Wait, if we calculate `currentAngle`, we can just directly set `position` and `quaternion` 
          of the meshes based on their original transform! */}
      
      <group ref={groupRef} visible={false}></group>

      {cubies.map(cubie => {
        // Since we map materials to [+x, -x, +y, -y, +z, -z], the unrotated RoundedBox
        // naturally has these faces pointing in the global +x, -x, etc. directions.
        // We do NOT need to apply any initial rotation! The materials array matches global axes!
        return (
          <group key={cubie.id} ref={cubie.meshRef} position={getPosition(cubie.logicalPos)}>
             <mesh material={cubie.materials} geometry={boxGeometry} />
          </group>
        );
      })}
    </>
  );
};
