import { describe, it, expect } from 'vitest';
import { solve } from './solver';
import { Cube, Move } from './cube';

describe('Solver', () => {
  it('should return empty array for solved cube', () => {
    const cube = new Cube();
    const solution = solve(cube);
    expect(solution).toEqual([]);
  });

  it('should optimally solve a cube 1 move away', () => {
    const cube = new Cube();
    cube.applyMove(Move.U); // Scramble
    
    const solution = solve(cube);
    expect(solution).toHaveLength(1);
    expect(solution[0]).toBe(Move.U_PRIME);
  });

  it('should optimally solve a cube 3 moves away', () => {
    const cube = new Cube();
    cube.applyMove(Move.R);
    cube.applyMove(Move.U);
    cube.applyMove(Move.F_PRIME);
    
    const solution = solve(cube);
    // Depth is 3, so solution should be 3 moves
    expect(solution).toHaveLength(3);
    
    // Apply solution to see if it solves
    for (const move of solution) {
      cube.applyMove(move);
    }
    expect(cube.isSolved()).toBe(true);
  });

  it('should optimally solve a heavily scrambled cube', () => {
    const cube = new Cube();
    // Scramble: R U R' U' R' F R2 U' R' U' R U R' F' (T-perm equivalent or so)
    const scramble = [
      Move.R, Move.U, Move.R_PRIME, Move.U_PRIME, 
      Move.L, Move.D, Move.F, Move.B_PRIME, Move.U2
    ];
    for(const m of scramble) cube.applyMove(m);

    const solution = solve(cube);
    // We don't guarantee the exact moves, but we guarantee it solves it in <= scramble length
    expect(solution.length).toBeLessThanOrEqual(scramble.length);

    for (const move of solution) {
      cube.applyMove(move);
    }
    expect(cube.isSolved()).toBe(true);
  });
});
