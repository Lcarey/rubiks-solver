export enum Corner {
  UBL = 0,
  UBR = 1,
  UFR = 2,
  UFL = 3,
  DFL = 4,
  DFR = 5,
  DBR = 6,
  DBL = 7,
}

export enum Move {
  U, U_PRIME, U2,
  D, D_PRIME, D2,
  R, R_PRIME, R2,
  L, L_PRIME, L2,
  F, F_PRIME, F2,
  B, B_PRIME, B2,
}

// move_p[i] = the corner index that moves TO position i
// move_o[i] = the orientation shift for the piece that moves TO position i
const BASIC_MOVES: Record<string, { p: number[], o: number[] }> = {
  U: {
    p: [3, 0, 1, 2, 4, 5, 6, 7],
    o: [0, 0, 0, 0, 0, 0, 0, 0]
  },
  D: {
    p: [0, 1, 2, 3, 7, 4, 5, 6],
    o: [0, 0, 0, 0, 0, 0, 0, 0]
  },
  R: {
    p: [0, 2, 5, 3, 4, 6, 1, 7],
    o: [0, 2, 1, 0, 0, 2, 1, 0]
  },
  L: {
    p: [7, 1, 2, 0, 3, 5, 6, 4],
    o: [1, 0, 0, 2, 1, 0, 0, 2]
  },
  F: {
    p: [0, 1, 3, 4, 5, 2, 6, 7],
    o: [0, 0, 2, 1, 2, 1, 0, 0]
  },
  B: {
    p: [1, 6, 2, 3, 4, 5, 7, 0],
    o: [2, 1, 0, 0, 0, 0, 2, 1]
  }
};

export class Cube {
  public p: number[];
  public o: number[];

  constructor() {
    this.p = [0, 1, 2, 3, 4, 5, 6, 7];
    this.o = [0, 0, 0, 0, 0, 0, 0, 0];
  }

  public getPermutation() {
    return [...this.p];
  }

  public getOrientation() {
    return [...this.o];
  }

  public isSolved() {
    for (let i = 0; i < 8; i++) {
      if (this.p[i] !== i || this.o[i] !== 0) return false;
    }
    return true;
  }

  private applyBasic(moveDef: { p: number[], o: number[] }) {
    const nextP = new Array(8);
    const nextO = new Array(8);
    for (let i = 0; i < 8; i++) {
      nextP[i] = this.p[moveDef.p[i]];
      nextO[i] = (this.o[moveDef.p[i]] + moveDef.o[i]) % 3;
    }
    this.p = nextP;
    this.o = nextO;
  }

  public applyMove(move: Move) {
    let base: string = '';
    let count: number = 1;

    switch (move) {
      case Move.U: base = 'U'; count = 1; break;
      case Move.U_PRIME: base = 'U'; count = 3; break;
      case Move.U2: base = 'U'; count = 2; break;
      case Move.D: base = 'D'; count = 1; break;
      case Move.D_PRIME: base = 'D'; count = 3; break;
      case Move.D2: base = 'D'; count = 2; break;
      case Move.R: base = 'R'; count = 1; break;
      case Move.R_PRIME: base = 'R'; count = 3; break;
      case Move.R2: base = 'R'; count = 2; break;
      case Move.L: base = 'L'; count = 1; break;
      case Move.L_PRIME: base = 'L'; count = 3; break;
      case Move.L2: base = 'L'; count = 2; break;
      case Move.F: base = 'F'; count = 1; break;
      case Move.F_PRIME: base = 'F'; count = 3; break;
      case Move.F2: base = 'F'; count = 2; break;
      case Move.B: base = 'B'; count = 1; break;
      case Move.B_PRIME: base = 'B'; count = 3; break;
      case Move.B2: base = 'B'; count = 2; break;
    }

    const def = BASIC_MOVES[base];
    for (let i = 0; i < count; i++) {
      this.applyBasic(def);
    }
  }
}
