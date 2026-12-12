import { describe, expect, it } from 'vitest';
import { goalCategoryForSave, SAVED_GOAL_CATEGORIES } from './goalCategory';

describe('goal category sent when saving a goal', () => {
  it('is always one the goals table accepts', () => {
    for (const c of ['general', 'on-ice', 'off-ice', 'mental', 'skills', 'competition', '', undefined, null, 'anything']) {
      expect(SAVED_GOAL_CATEGORIES).toContain(goalCategoryForSave(c));
    }
  });

  it('keeps the meaning of each screen category', () => {
    expect(goalCategoryForSave('general')).toBe('other');
    expect(goalCategoryForSave('on-ice')).toBe('skills');
    expect(goalCategoryForSave('off-ice')).toBe('fitness');
    expect(goalCategoryForSave('mental')).toBe('mental');
  });
});
