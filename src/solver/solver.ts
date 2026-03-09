import { Cube, Move } from './cube';

function encode(p: number[], o: number[]): bigint {
  let res = 0n;
  for (let i = 0; i < 8; i++) {
    res |= (BigInt(p[i]) << BigInt(i * 3));
    res |= (BigInt(o[i]) << BigInt(24 + i * 2));
  }
  return res;
}

function decode(state: bigint): { p: number[], o: number[] } {
  const p = new Array(8);
  const o = new Array(8);
  for (let i = 0; i < 8; i++) {
    p[i] = Number((state >> BigInt(i * 3)) & 7n);
    o[i] = Number((state >> BigInt(24 + i * 2)) & 3n);
  }
  return { p, o };
}

const ALL_MOVES = [
  Move.U, Move.U_PRIME, Move.U2,
  Move.D, Move.D_PRIME, Move.D2,
  Move.R, Move.R_PRIME, Move.R2,
  Move.L, Move.L_PRIME, Move.L2,
  Move.F, Move.F_PRIME, Move.F2,
  Move.B, Move.B_PRIME, Move.B2,
];

// Returns face 0-5
function getFace(move: Move): number {
  return Math.floor(move / 3);
}

// Map from state to [parentState, moveFromParent]
type VisitedMap = Map<bigint, { parent: bigint, move: Move | null }>;

export function solve(cube: Cube): Move[] {
  if (cube.isSolved()) {
    return [];
  }

  const startP = cube.getPermutation();
  const startO = cube.getOrientation();
  const startState = encode(startP, startO);

  const endCube = new Cube();
  const endState = encode(endCube.getPermutation(), endCube.getOrientation());

  // Bi-directional BFS
  let frontQueue: bigint[] = [startState];
  let backQueue: bigint[] = [endState];

  const frontVisited: VisitedMap = new Map();
  frontVisited.set(startState, { parent: startState, move: null });

  const backVisited: VisitedMap = new Map();
  backVisited.set(endState, { parent: endState, move: null });

  let meetingPoint: bigint | null = null;

  // Maximum Half-Turn Metric depth for 2x2x2 is 14. We do up to depth 7 from each side.
  let depth = 0;
  while (frontQueue.length > 0 && backQueue.length > 0 && depth < 8) {
    // Front step
    const nextFrontQueue: bigint[] = [];
    for (const state of frontQueue) {
      if (backVisited.has(state)) {
        meetingPoint = state;
        break;
      }
      
      const lastMove = frontVisited.get(state)!.move;
      const lastFace = lastMove !== null ? getFace(lastMove) : -1;

      for (const move of ALL_MOVES) {
        if (getFace(move) === lastFace) continue; // Skip same face turns
        
        const tempCube = new Cube();
        const { p, o } = decode(state);
        // We bypass private standard interface for performance in BFS. 
        // A better approach is tempCube.p = p... but we can just use set state
        Object.assign(tempCube, { p, o });
        tempCube.applyMove(move);

        const nextState = encode(tempCube.getPermutation(), tempCube.getOrientation());
        
        if (!frontVisited.has(nextState)) {
          frontVisited.set(nextState, { parent: state, move });
          nextFrontQueue.push(nextState);
        }
      }
    }
    if (meetingPoint !== null) break;
    frontQueue = nextFrontQueue;

    // Back step
    const nextBackQueue: bigint[] = [];
    for (const state of backQueue) {
      if (frontVisited.has(state)) {
        meetingPoint = state;
        break;
      }

      const lastMove = backVisited.get(state)!.move;
      const lastFace = lastMove !== null ? getFace(lastMove) : -1;

      for (const move of ALL_MOVES) {
        if (getFace(move) === lastFace) continue; // Skip same face turns
        
        const tempCube = new Cube();
        const { p, o } = decode(state);
        Object.assign(tempCube, { p, o });
        // Since we go backwards, we apply inverse moves from the end state to reach the middle.
        // The move 'move' represents the transition from state to nextState.
        // Wait, if it's from the END going backwards, we apply the inverse move to transition.
        // In terms of the path from start->end, the edge is nextState --(move)-> state.
        // So we apply the inverse of 'move' to 'state' to get 'nextState'.
        const invMove = getInverse(move);
        tempCube.applyMove(invMove);

        const nextState = encode(tempCube.getPermutation(), tempCube.getOrientation());

        if (!backVisited.has(nextState)) {
          backVisited.set(nextState, { parent: state, move }); 
          nextBackQueue.push(nextState);
        }
      }
    }
    if (meetingPoint !== null) break;
    backQueue = nextBackQueue;

    depth++;
  }

  if (meetingPoint === null) {
    // Check if the front step found it on the last iteration
    for (const st of frontQueue) {
      if (backVisited.has(st)) {
         meetingPoint = st;
         break;
      }
    }
    if (meetingPoint === null) {
       throw new Error('Could not find solution (exceeded depth limit)');
    }
  }

  // Reconstruct path
  
  // From front: meetingPoint to startState
  let curr = meetingPoint;
  const frontMoves: Move[] = [];
  while (curr !== startState) {
    const node = frontVisited.get(curr)!;
    frontMoves.push(node.move!);
    curr = node.parent;
  }
  frontMoves.reverse();

  // From back: meetingPoint to endState
  curr = meetingPoint;
  const backMoves: Move[] = [];
  while (curr !== endState) {
    const node = backVisited.get(curr)!;
    // The edge from nextState (curr) to 'parent' (closer to end) is 'node.move'.
    // Wait. In the back search, we apply inverse to step towards the start.
    // nextState --(move)-> state. So to go from meetingPoint (curr) to endState, 
    // we apply 'node.move'. 
    backMoves.push(node.move!);
    curr = node.parent;
  }

  return [...frontMoves, ...backMoves];
}

function getInverse(move: Move): Move {
  const base = Math.floor(move / 3) * 3;
  const mod = move % 3;
  if (mod === 0) return base + 1; // Basic to Prime
  if (mod === 1) return base;     // Prime to Basic
  return move;                    // 180 (e.g. U2) inverse is U2
}
