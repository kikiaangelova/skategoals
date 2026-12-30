import { describe, it, expect } from 'vitest';
import { averageQuality, changeJumpCount, EMPTY_JUMP, jumpSummary, validJumpCounts } from './trainingCapture';
describe('factual training capture', () => {
  it('caps attempts at 50', () => expect(changeJumpCount({ ...EMPTY_JUMP, attempts: 50 }, 'attempts', 1).attempts).toBe(50));
  it('never allows clean to exceed attempts, including a reduced count', () => {
    expect(changeJumpCount({ ...EMPTY_JUMP, attempts: 3, clean: 3 }, 'clean', 1).clean).toBe(3);
    expect(changeJumpCount({ ...EMPTY_JUMP, attempts: 3, clean: 3 }, 'attempts', -1)).toMatchObject({ attempts: 2, clean: 2 });
  });
  it('accepts optional empty jumps but rejects duplicate rows totaling over 50', () => {
    expect(validJumpCounts([])).toBe(true);
    expect(validJumpCounts([{ ...EMPTY_JUMP, attempts: 30 }, { ...EMPTY_JUMP, attempts: 21 }])).toBe(false);
  });
  it('excludes missing quality rather than treating it as zero', () => {
    expect(averageQuality([{ quality: null }, {}, { quality: 4 }, { quality: 2 }])).toBe(3);
    expect(averageQuality([{ quality: null }, {}])).toBeNull();
  });
  it('summarizes actual landed rows independently of quality', () => {
    expect(jumpSummary(Array.from({ length: 8 }, (_, i) => ({ jumpType: 'axel' as const, level: 'double' as const, landed: i < 3 })))).toEqual([{ jumpType: 'axel', level: 'double', attempts: 8, clean: 3 }]);
  });
});
