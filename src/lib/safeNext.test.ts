import { describe, expect, it } from 'vitest';
import { safeNextPath } from './safeNext';

describe('where sign-in sends you next', () => {
  it('keeps the app targets public buttons use', () => {
    expect(safeNextPath('/dashboard?action=open-psych')).toBe('/dashboard?action=open-psych');
    expect(safeNextPath('/dashboard?action=log-today')).toBe('/dashboard?action=log-today');
    expect(safeNextPath('/parent-confirm')).toBe('/parent-confirm');
    expect(safeNextPath(null)).toBe('/dashboard');
  });

  it('never leaves the site or opens other pages', () => {
    for (const bad of ['https://evil.example', '//evil.example', '@evil.example/x', '.evil.example', '/\\evil.example', '/admin', '/dashboardx', '/dashboard/../admin', '/dashboard?next=//evil.example']) {
      expect(safeNextPath(bad)).toBe('/dashboard');
    }
  });
});
