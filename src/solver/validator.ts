export function validateCubeState(p: number[], o: number[]): boolean {
  if (p.length !== 8 || o.length !== 8) {
    throw new Error('Invalid array lengths. Must be 8.');
  }

  // Validate permutation: must contain all numbers 0-7 exactly once
  const pSorted = [...p].sort((a, b) => a - b);
  for (let i = 0; i < 8; i++) {
    if (pSorted[i] !== i) {
      throw new Error('Invalid permutation. Must contain exactly 0-7 without duplicates.');
    }
  }

  // Validate orientation boundaries and sum
  let oSum = 0;
  for (let i = 0; i < 8; i++) {
    if (o[i] < 0 || o[i] > 2) {
      throw new Error(`Invalid orientation value at index ${i}: ${o[i]}`);
    }
    oSum += o[i];
  }

  if (oSum % 3 !== 0) {
    throw new Error(`Invalid orientation sum. Sum of orientations must be divisible by 3, but is ${oSum}.`);
  }

  return true;
}
