export type Locale = 'en' | 'bg';

/** Public pages that exist at an English address and a Bulgarian one under /bg. */
export const LOCALIZED_PUBLIC_PATHS = [
  '/', '/about', '/how-it-works', '/features', '/sport-psychology',
  '/ai-support', '/contact', '/privacy', '/feedback', '/pilot',
] as const;

/** Search and preview crawlers: for them the address alone decides the language. */
export const isCrawlerUserAgent = (userAgent: string): boolean =>
  /bot\b|bot\/|crawl|spider|slurp|prerender|facebookexternalhit|whatsapp|telegram|linkedin|embedly|headlesschrome|lighthouse|gptbot|chatgpt|claude|perplexity/i.test(userAgent);

const trim = (p: string) => (p.length > 1 && p.endsWith('/') ? p.slice(0, -1) : p);

export const isBgPath = (pathname: string): boolean => {
  const p = trim(pathname);
  return p === '/bg' || p.startsWith('/bg/');
};

/** The English address of a path, whichever language it is written in. */
export const stripLocale = (pathname: string): string => {
  const p = trim(pathname);
  if (!isBgPath(p)) return p;
  return p.slice(3) || '/';
};

export const isLocalizedPublicPath = (pathname: string): boolean =>
  (LOCALIZED_PUBLIC_PATHS as readonly string[]).includes(stripLocale(pathname));

/** Rewrites a link to the given language. Sign-in and app links are returned unchanged. */
export const localizePath = (to: string, locale: Locale): string => {
  const cut = to.search(/[?#]/);
  const path = cut === -1 ? to : to.slice(0, cut);
  const suffix = cut === -1 ? '' : to.slice(cut);
  if (!path.startsWith('/') || !isLocalizedPublicPath(path)) return to;
  const base = stripLocale(path);
  if (locale === 'en') return base + suffix;
  return (base === '/' ? '/bg' : `/bg${base}`) + suffix;
};
