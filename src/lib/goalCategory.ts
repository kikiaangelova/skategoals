/** Goal categories the goals table accepts. */
export const SAVED_GOAL_CATEGORIES = ['skills', 'fitness', 'mental', 'competition', 'other'] as const;

/** Maps the category a screen uses to one the goals table accepts, so a goal is never refused. */
export const goalCategoryForSave = (category: string | null | undefined): string => {
  if (category && (SAVED_GOAL_CATEGORIES as readonly string[]).includes(category)) return category;
  if (category === 'on-ice') return 'skills';
  if (category === 'off-ice') return 'fitness';
  return 'other';
};
