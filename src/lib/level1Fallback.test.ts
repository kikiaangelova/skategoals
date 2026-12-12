import { describe, expect, it } from 'vitest';
import { isAdultAge, level1Fallback, LEVEL1_FALLBACK_BG } from '../../supabase/functions/_shared/risk-flag';

describe('level 1 safety fallback', () => {
  it('answers in the language of the message', () => {
    expect(level1Fallback('bg', false)).toBe(LEVEL1_FALLBACK_BG);
    expect(level1Fallback('en', false)).toMatch(/^What you wrote matters/);
    expect(level1Fallback('en', true)).not.toMatch(/[а-я]/i);
  });
  it('minors and unknown ages keep 112, the child helpline and a trusted adult', () => {
    for (const lang of ['bg', 'en'] as const) {
      const text = level1Fallback(lang, isAdultAge(undefined));
      expect(text).toContain('112');
      expect(text).toContain('116 111');
      expect(text).toMatch(/adult you trust|възрастен, на когото имаш доверие/);
    }
    expect(isAdultAge(17)).toBe(false);
    expect(isAdultAge(null)).toBe(false);
    expect(isAdultAge('30')).toBe(false);
  });
  it('adults get 112 or the local emergency number, never the child helpline', () => {
    expect(isAdultAge(18)).toBe(true);
    for (const lang of ['bg', 'en'] as const) {
      const text = level1Fallback(lang, true);
      expect(text).toContain('112');
      expect(text).not.toContain('116');
      expect(text).toMatch(/local emergency number|спешния номер/);
    }
  });
  it('contains no phone numbers other than 112 and 116 111', () => {
    for (const lang of ['bg', 'en'] as const) for (const adult of [true, false]) {
      const numbers = level1Fallback(lang, adult).match(/\d[\d ]*\d/g) ?? [];
      for (const n of numbers) expect(['112', '116 111']).toContain(n.trim());
    }
  });
});
