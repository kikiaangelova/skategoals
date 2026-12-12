import React from 'react';
import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';
import { isBgPath, isLocalizedPublicPath, localizePath } from '@/lib/localePaths';

const SITE = 'https://skategoals.com';
const STATIC_DEFAULTS = ['meta[name="description"]', 'link[rel="canonical"]', 'meta[property="og:title"]',
  'meta[property="og:description"]', 'meta[property="og:url"]', 'meta[property="og:type"]', 'meta[property="og:image"]',
  'meta[property="og:locale"]', 'meta[name="twitter:card"]', 'meta[name="twitter:title"]', 'meta[name="twitter:description"]',
  'meta[name="twitter:image"]'].map((sel) => `${sel}:not([data-rh])`).join(', ');

interface SeoProps {
  title: string;
  description: string;
  path: string;
  type?: 'website' | 'article' | 'profile';
  image?: string;
  jsonLd?: Record<string, unknown> | Array<Record<string, unknown>>;
  /** Signed-in pages: ask search engines not to index them. */
  noindex?: boolean;
}

/**
 * Per-route SEO head. Sets unique title/description/canonical/og:* and
 * optional JSON-LD. The sitewide og:image fallback in index.html is
 * kept for non-JS social crawlers — pass `image` here only when the
 * page has a more specific preview.
 */
export const Seo: React.FC<SeoProps> = ({
  title,
  description,
  path,
  type = 'website',
  image,
  jsonLd,
  noindex = false,
}) => {
  const { pathname } = useLocation();
  // The starter HTML carries home-page defaults for fetchers that do not run the page.
  // Once a page sets its own tags, drop those defaults so each tag exists once.
  React.useEffect(() => {
    document.head.querySelectorAll(STATIC_DEFAULTS).forEach((node) => node.remove());
  }, []);
  const clean = path.startsWith('/') ? path : `/${path}`;
  // Public pages have an English and a Bulgarian address; each names itself as canonical.
  const localized = !noindex && isLocalizedPublicPath(clean);
  const enUrl = `${SITE}${localizePath(clean, 'en')}`;
  const bgUrl = `${SITE}${localizePath(clean, 'bg')}`;
  const bg = localized && isBgPath(pathname);
  const url = localized ? (bg ? bgUrl : enUrl) : `${SITE}${clean}`;
  const ogImage = image ? (image.startsWith('http') ? image : `${SITE}${image}`) : `${SITE}/og-image.png`;
  const ldArray = jsonLd ? (Array.isArray(jsonLd) ? jsonLd : [jsonLd]) : [];

  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
      {noindex && <meta name="robots" content="noindex, nofollow" />}
      <link rel="canonical" href={url} />
      {localized && <link rel="alternate" hrefLang="en" href={enUrl} />}
      {localized && <link rel="alternate" hrefLang="bg" href={bgUrl} />}
      {localized && <link rel="alternate" hrefLang="x-default" href={enUrl} />}
      {localized && <meta property="og:locale" content={bg ? 'bg_BG' : 'en_US'} />}
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:type" content={type} />
      <meta property="og:image" content={ogImage} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={ogImage} />
      {ldArray.map((ld, i) => (
        <script key={i} type="application/ld+json">{JSON.stringify(ld)}</script>
      ))}
    </Helmet>
  );
};
