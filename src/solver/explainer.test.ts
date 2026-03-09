import { describe, it, expect } from 'vitest';
import { explainMove } from './explainer';
import { Move } from './cube';

describe('Explainer', () => {
  it('should explain U move', () => {
    expect(explainMove(Move.U)).toContain('Turn the Top (U) face clockwise by 90 degrees.');
  });

  it('should explain R prime move', () => {
    expect(explainMove(Move.R_PRIME)).toContain('Turn the Right (R) face counter-clockwise by 90 degrees.');
  });

  it('should explain F2 move', () => {
    expect(explainMove(Move.F2)).toContain('Turn the Front (F) face by 180 degrees.');
  });
});
