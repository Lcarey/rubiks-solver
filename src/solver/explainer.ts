import { Move } from './cube';

function getFaceName(face: number): string {
  switch (face) {
    case 0: return 'Top (U)';
    case 1: return 'Bottom (D)';
    case 2: return 'Right (R)';
    case 3: return 'Left (L)';
    case 4: return 'Front (F)';
    case 5: return 'Back (B)';
    default: return 'Unknown';
  }
}

export function explainMove(move: Move): string {
  const face = Math.floor(move / 3);
  const type = move % 3; // 0=clockwise, 1=counter, 2=double
  const faceName = getFaceName(face);

  if (type === 0) {
    return `Turn the ${faceName} face clockwise by 90 degrees. This brings the cube closer to the solved state.`;
  } else if (type === 1) {
    return `Turn the ${faceName} face counter-clockwise by 90 degrees. This progresses towards the solution.`;
  } else {
    return `Turn the ${faceName} face by 180 degrees. This optimally positions the pieces for the next step.`;
  }
}
