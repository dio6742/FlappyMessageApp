import { rectsOverlap } from '../src/lib/game';

describe('rectsOverlap', () => {
  it('returns true when rectangles overlap', () => {
    expect(rectsOverlap(0, 0, 10, 10, 5, 5, 10, 10)).toBe(true);
  });

  it('returns false when separated', () => {
    expect(rectsOverlap(0, 0, 10, 10, 20, 20, 5, 5)).toBe(false);
  });

  it('returns false when touching edges only', () => {
    expect(rectsOverlap(0, 0, 10, 10, 10, 0, 10, 10)).toBe(false);
    expect(rectsOverlap(0, 0, 10, 10, 0, 10, 10, 10)).toBe(false);
  });
}); 