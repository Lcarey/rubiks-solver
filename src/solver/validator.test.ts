import { describe, it, expect } from 'vitest';
import { validateCubeState } from './validator';
import { Cube, Move } from './cube';

describe('Cube Validator', () => {
  it('should validate a solved cube as true', () => {
    const cube = new Cube();
    expect(validateCubeState(cube.getPermutation(), cube.getOrientation())).toBe(true);
  });

  it('should validate a dynamically scrambled cube as true', () => {
    const cube = new Cube();
    cube.applyMove(Move.R);
    cube.applyMove(Move.U);
    cube.applyMove(Move.F_PRIME);
    expect(validateCubeState(cube.getPermutation(), cube.getOrientation())).toBe(true);
  });

  it('should invalidate if permutation does not have exactly 0-7', () => {
    const p = [0, 1, 2, 3, 4, 5, 6, 6]; // Duplicate 6
    const o = [0, 0, 0, 0, 0, 0, 0, 0];
    expect(() => validateCubeState(p, o)).toThrowError(/Invalid permutation/);
  });

  it('should invalidate if orientation sum is not divisible by 3', () => {
    const p = [0, 1, 2, 3, 4, 5, 6, 7];
    const o = [1, 0, 0, 0, 0, 0, 0, 0]; // Sum is 1
    expect(() => validateCubeState(p, o)).toThrowError(/Invalid orientation sum/);
  });

  it('should invalidate if any orientation is out of bounds (0-2)', () => {
    const p = [0, 1, 2, 3, 4, 5, 6, 7];
    const o = [0, 3, 0, 0, 0, 0, 0, 0]; // 3 is invalid
    expect(() => validateCubeState(p, o)).toThrowError(/Invalid orientation value/);
  });
});
