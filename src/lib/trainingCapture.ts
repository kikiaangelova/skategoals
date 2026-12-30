import { JumpAttempt, JumpLevel, JumpType } from '@/types/journal';

export type JumpCount = { jumpType: JumpType; level: JumpLevel; attempts: number; clean: number };
export const EMPTY_JUMP: JumpCount = { jumpType: 'toe-loop', level: 'single', attempts: 0, clean: 0 };
export function changeJumpCount(jump: JumpCount, field: 'attempts' | 'clean', delta: number): JumpCount {
  const attempts = field === 'attempts' ? Math.max(0, Math.min(50, jump.attempts + delta)) : jump.attempts;
  return { ...jump, attempts, clean: Math.max(0, Math.min(attempts, jump.clean + (field === 'clean' ? delta : 0))) };
}
export function validJumpCounts(jumps: JumpCount[]): boolean {
  const totals = new Map<string, number>();
  return jumps.length <= 24 && jumps.every(j => {
    const key = `${j.level}:${j.jumpType}`;
    totals.set(key, (totals.get(key) ?? 0) + j.attempts);
    return Number.isInteger(j.attempts) && Number.isInteger(j.clean) && j.attempts >= 0 && j.clean >= 0 && j.clean <= j.attempts && totals.get(key)! <= 50;
  });
}
export function averageQuality(attempts: Pick<JumpAttempt, 'quality'>[]): number | null {
  const rated = attempts.filter(a => a.quality != null);
  return rated.length ? rated.reduce((sum, a) => sum + a.quality!, 0) / rated.length : null;
}
export function jumpLevelLabel(level: JumpLevel, bg: boolean): string {
  return ({ single: ['Single', 'Единичен'], double: ['Double', 'Двоен'], triple: ['Triple', 'Троен'], quad: ['Quadruple', 'Четворен'] }[level])[bg ? 1 : 0];
}
export function jumpSummary(jumps: Pick<JumpAttempt, 'jumpType' | 'level' | 'landed'>[]) {
  const groups = new Map<string, JumpCount>();
  jumps.forEach(j => {
    const key = `${j.level}:${j.jumpType}`;
    const g = groups.get(key) ?? { jumpType: j.jumpType, level: j.level, attempts: 0, clean: 0 };
    g.attempts++; if (j.landed) g.clean++; groups.set(key, g);
  });
  return [...groups.values()];
}
