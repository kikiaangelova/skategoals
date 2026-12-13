import { describe, it, expect } from 'vitest';
import { canJoinSkaterSpace, skaterGate, PHRASES, REACTIONS, SHAREABLE } from './communityCopy';

describe('community access rules', () => {
  it('skaters under 14 cannot join the skater space yet', () => {
    expect(canJoinSkaterSpace('skater', 13)).toBe(false);
  });
  it('skaters aged 14 can join', () => {
    expect(canJoinSkaterSpace('skater', 14)).toBe(true);
  });
  it('parents never join the skater space', () => {
    expect(canJoinSkaterSpace('parent', 40)).toBe(false);
  });
  it('a skater who is not approved by a moderator waits, whatever age they typed', () => {
    expect(skaterGate({ role: 'skater', age: 16, approved_at: null, age_confirmed_at: null }, false)).toBe('pending');
    expect(skaterGate({ role: 'skater', age: 12, approved_at: null, age_confirmed_at: null }, true)).toBe('pending');
    // Approval comes before the parent invite, because only approved skaters may send one.
    expect(skaterGate({ role: 'skater', age: 12, approved_at: null, age_confirmed_at: null }, false)).toBe('pending');
  });
  it('an approved skater gets in, and under 14 still needs a parent first', () => {
    expect(skaterGate({ role: 'skater', age: 16, approved_at: '2026-12-12T00:00:00Z', age_confirmed_at: '2026-12-12T00:00:00Z' }, false)).toBe('open');
    expect(skaterGate({ role: 'skater', age: 12, approved_at: '2026-12-12T00:00:00Z', age_confirmed_at: '2026-12-12T00:00:00Z' }, false)).toBe('needs_parent');
  });
  it('an approved skater whose age no moderator confirmed still waits', () => {
    expect(skaterGate({ role: 'skater', age: 16, approved_at: '2026-12-12T00:00:00Z', age_confirmed_at: null }, false)).toBe('pending');
  });
  it('comments are limited to the four ready phrases and reactions to four icons', () => {
    expect(Object.keys(PHRASES)).toEqual(['bravo', 'me_too', 'you_can', 'share_how']);
    expect([...REACTIONS]).toEqual(['skate', 'fire', 'clap', 'heart']);
  });
  it('a parent can only ever be shown streak, elements and completed goals', () => {
    expect([...SHAREABLE]).toEqual(['share_streak', 'share_elements', 'share_goals']);
  });
});
