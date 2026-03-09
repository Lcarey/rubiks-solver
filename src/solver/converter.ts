export enum Color {
  White = 0,
  Red = 1,
  Green = 2,
  Yellow = 3,
  Orange = 4,
  Blue = 5,
}

// Map standard solved colors to the logical faces.
function colorToFace(c: Color): string {
  switch (c) {
    case Color.White: return 'U';
    case Color.Red: return 'R';
    case Color.Green: return 'F';
    case Color.Yellow: return 'D';
    case Color.Orange: return 'L';
    case Color.Blue: return 'B';
    default: throw new Error('Unknown color');
  }
}

// 0: UBL, 1: UBR, 2: UFR, 3: UFL, 4: DFL, 5: DFR, 6: DBR, 7: DBL
const CORNER_FACES = [
  ['U', 'B', 'L'], // 0
  ['U', 'R', 'B'], // 1
  ['U', 'F', 'R'], // 2
  ['U', 'L', 'F'], // 3
  ['D', 'F', 'L'], // 4
  ['D', 'R', 'F'], // 5
  ['D', 'B', 'R'], // 6
  ['D', 'L', 'B'], // 7
];

export function extractState(
  U: Color[], R: Color[], F: Color[],
  D: Color[], L: Color[], B: Color[]
): { p: number[], o: number[] } {

  // Map each position on the net to its index in the corner
  // The first element is the sticker on the primary face 'Top', second on second face etc.
  const getCornerStickers = (idx: number): string[] => {
    switch (idx) {
      case 0: return [colorToFace(U[0]), colorToFace(B[1]), colorToFace(L[0])]; // UBL
      case 1: return [colorToFace(U[1]), colorToFace(R[1]), colorToFace(B[0])]; // UBR
      case 2: return [colorToFace(U[3]), colorToFace(F[1]), colorToFace(R[0])]; // UFR
      case 3: return [colorToFace(U[2]), colorToFace(L[1]), colorToFace(F[0])]; // UFL
      case 4: return [colorToFace(D[0]), colorToFace(F[2]), colorToFace(L[3])]; // DFL
      case 5: return [colorToFace(D[1]), colorToFace(R[2]), colorToFace(F[3])]; // DFR
      case 6: return [colorToFace(D[3]), colorToFace(B[2]), colorToFace(R[3])]; // DBR
      case 7: return [colorToFace(D[2]), colorToFace(L[2]), colorToFace(B[3])]; // DBL
      default: return [];
    }
  };

  const p = new Array(8);
  const o = new Array(8);

  for (let pos = 0; pos < 8; pos++) {
    const stickers = getCornerStickers(pos);
    // Find which corner piece this is
    let found = false;
    for (let piece = 0; piece < 8; piece++) {
      const target = CORNER_FACES[piece];
      // Check if stickers contains all 3 targets
      if (stickers.every(s => target.includes(s))) {
        p[pos] = piece;
        
        // Compute orientation
        // Where is the U or D sticker?
        const udIdx = stickers.findIndex(s => s === 'U' || s === 'D');
        if (udIdx === -1) {
          throw new Error(`Invalid corner colors at pos ${pos}. No U/D color found.`);
        }
        o[pos] = udIdx; // Because our array is ordered: [Primary (U/D), second, third]
        
        found = true;
        break;
      }
    }
    if (!found) {
      throw new Error(`Invalid corner piece at pos ${pos} with colors ${stickers}`);
    }
  }

  return { p, o };
}
