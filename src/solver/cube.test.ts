import { describe, it, expect } from 'vitest';
import { Cube, Corner, Move } from './cube';

describe('Cube core', () => {
  it('should initialize to a solved state', () => {
    const cube = new Cube();
    expect(cube.isSolved()).toBe(true);
  });

  describe('Move correctness', () => {
    it('U move should cycle UBL->UBR->UFR->UFL and keep DB intact', () => {
      const cube = new Cube();
      cube.applyMove(Move.U);
      
      const p = cube.getPermutation();
      expect(p[Corner.UBR]).toBe(Corner.UBL);
      expect(p[Corner.UFR]).toBe(Corner.UBR);
      expect(p[Corner.UFL]).toBe(Corner.UFR);
      expect(p[Corner.UBL]).toBe(Corner.UFL);

      expect(p[Corner.DFL]).toBe(Corner.DFL);
      expect(p[Corner.DBL]).toBe(Corner.DBL);

      const o = cube.getOrientation();
      expect(o.every(x => x === 0)).toBe(true); // U does not twist orientation
    });

    it('R move should cycle UBR->DBR->DFR->UFR, twisting them correctly', () => {
      const cube = new Cube();
      cube.applyMove(Move.R);
      
      const p = cube.getPermutation();
      expect(p[Corner.DBR]).toBe(Corner.UBR);
      expect(p[Corner.DFR]).toBe(Corner.DBR);
      expect(p[Corner.UFR]).toBe(Corner.DFR);
      expect(p[Corner.UBR]).toBe(Corner.UFR);

      const o = cube.getOrientation();
      // Moving UBR to DBR changes orientation. Based on U/D face being base:
      // UBR (U,R,B) moved to DBR (D,B,R). The U face goes to B. B is 2nd in D, B, R.
      // So orientation adds 1.
      expect(o[Corner.DBR]).toBe(1); 
      // DBR (D,B,R) moved to DFR (D,R,F). D face goes to F. F is 3rd in D, R, F.
      // So orientation adds 2.
      expect(o[Corner.DFR]).toBe(2);
      // DFR (D,R,F) moved to UFR (U,F,R). D face goes to F. F is 2nd in U, F, R.
      // So orientation adds 1.
      expect(o[Corner.UFR]).toBe(1);
      // UFR (U,F,R) moved to UBR (U,R,B). U goes to B. B is 3rd in U, R, B.
      // So orientation adds 2.
      expect(o[Corner.UBR]).toBe(2);
      
      // Fixed corners keep 0
      expect(o[Corner.UBL]).toBe(0);
      expect(o[Corner.DBL]).toBe(0);
    });

    it('F move should cycle pieces correctly and change orientations', () => {
      const cube = new Cube();
      cube.applyMove(Move.F);

      const p = cube.getPermutation();
      // F cycles UFR, DFR, DFL, UFL
      expect(p[Corner.DFR]).toBe(Corner.UFR);
      expect(p[Corner.DFL]).toBe(Corner.DFR);
      expect(p[Corner.UFL]).toBe(Corner.DFL);
      expect(p[Corner.UFR]).toBe(Corner.UFL);

      const o = cube.getOrientation();
      // UFR (U,F,R) to DFR (D,R,F) -> U to R -> R is 2nd -> +1
      expect(o[Corner.DFR]).toBe(1);
      // DFR (D,R,F) to DFL (D,F,L) -> D to L -> L is 3rd -> +2
      expect(o[Corner.DFL]).toBe(2);
      // DFL (D,F,L) to UFL (U,L,F) -> D to L -> L is 2nd -> +1
      expect(o[Corner.UFL]).toBe(1);
      // UFL (U,L,F) to UFR (U,F,R) -> U to R -> R is 3rd -> +2
      expect(o[Corner.UFR]).toBe(2);
    });
    
    it('applying U 4 times returns to solved', () => {
      const cube = new Cube();
      for(let i=0; i<4; i++) cube.applyMove(Move.U);
      expect(cube.isSolved()).toBe(true);
    });

    it('applying R 4 times returns to solved', () => {
      const cube = new Cube();
      for(let i=0; i<4; i++) cube.applyMove(Move.R);
      expect(cube.isSolved()).toBe(true);
    });

    it('applying (R U R\' U\') 6 times returns to solved (sexy move)', () => {
      const cube = new Cube();
      for(let i=0; i<6; i++) {
        cube.applyMove(Move.R);
        cube.applyMove(Move.U);
        cube.applyMove(Move.R_PRIME);
        cube.applyMove(Move.U_PRIME);
      }
      expect(cube.isSolved()).toBe(true);
    });
  });
});
