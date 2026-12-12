import { describe, expect, it } from 'vitest';
import { isBgPath, isLocalizedPublicPath, localizePath, stripLocale, LOCALIZED_PUBLIC_PATHS } from './localePaths';
import sitemap from '../../public/sitemap.xml?raw';

describe('public page addresses per language', () => {
  it('gives each public page a Bulgarian address and keeps the English one', () => {
    expect(localizePath('/', 'bg')).toBe('/bg');
    expect(localizePath('/about', 'bg')).toBe('/bg/about');
    expect(localizePath('/bg/about', 'en')).toBe('/about');
    expect(localizePath('/bg', 'en')).toBe('/');
    expect(localizePath('/about', 'en')).toBe('/about');
    expect(localizePath('/features#jumps', 'bg')).toBe('/bg/features#jumps');
  });

  it('never rewrites sign-in or signed-in addresses', () => {
    for (const to of ['/auth', '/auth?mode=signup', '/dashboard', '/dashboard?action=open-psych', '/admin', '/parent-confirm', '/unsubscribe']) {
      expect(localizePath(to, 'bg')).toBe(to);
      expect(isLocalizedPublicPath(to.split('?')[0])).toBe(false);
    }
    expect(isLocalizedPublicPath('/bg/dashboard')).toBe(false);
  });

  it('reads the language from the address', () => {
    expect(isBgPath('/bg')).toBe(true);
    expect(isBgPath('/bg/')).toBe(true);
    expect(isBgPath('/bg/about')).toBe(true);
    expect(isBgPath('/bgx')).toBe(false);
    expect(stripLocale('/bg/about/')).toBe('/about');
  });

  it('lists both languages of every sitemap page, each pointing at the other', () => {
    const S = 'https://skategoals.com';
    const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    for (const loc of locs) {
      const path = loc.slice(S.length) || '/';
      expect((LOCALIZED_PUBLIC_PATHS as readonly string[]).includes(stripLocale(path))).toBe(true);
      const other = S + localizePath(path, isBgPath(path) ? 'en' : 'bg');
      expect(locs).toContain(other === S + '/' ? S + '/' : other);
    }
    const en = (sitemap.match(/hreflang="en"/g) || []).length;
    const bg = (sitemap.match(/hreflang="bg"/g) || []).length;
    expect(en).toBe(locs.length);
    expect(bg).toBe(locs.length);
  });
});
