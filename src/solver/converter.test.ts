import { describe, it, expect } from 'vitest';
import { extractState, Color } from './converter';
import { Cube } from './cube';

describe('Converter', () => {
  it('should correctly parse a solved cube', () => {
    // Top face (0): White
    const U = [Color.White, Color.White, Color.White, Color.White];
    // Right face (1): Red
    const R = [Color.Red, Color.Red, Color.Red, Color.Red];
    // Front face (2): Green
    const F = [Color.Green, Color.Green, Color.Green, Color.Green];
    // Bottom face (3): Yellow
    const D = [Color.Yellow, Color.Yellow, Color.Yellow, Color.Yellow];
    // Left face (4): Orange
    const L = [Color.Orange, Color.Orange, Color.Orange, Color.Orange];
    // Back face (5): Blue
    const B = [Color.Blue, Color.Blue, Color.Blue, Color.Blue];

    const { p, o } = extractState(U, R, F, D, L, B);
    const cube = new Cube();
    expect(p).toEqual(cube.getPermutation());
    expect(o).toEqual(cube.getOrientation());
  });
});
