import { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { isBgPath, isCrawlerUserAgent, isLocalizedPublicPath, localizePath } from '@/lib/localePaths';

/**
 * Keeps the address and the language of public pages in step.
 * - Switching language on a public page moves to the same page in that language.
 * - A signed-out visitor opening a /bg address reads it in Bulgarian.
 * - A signed-in user keeps their saved language; the address follows it.
 * Sign-in and app pages are never touched.
 */
export const PublicLocaleSync = () => {
  const { pathname, search, hash } = useLocation();
  const navigate = useNavigate();
  const { language, setLanguage } = useLanguage();
  const { user, loading } = useAuth();
  const prevPath = useRef<string | null>(null);
  const prevLang = useRef(language);

  useEffect(() => {
    if (loading) return;
    const pathChanged = prevPath.current !== pathname;
    const langChanged = prevLang.current !== language;
    prevPath.current = pathname;
    prevLang.current = language;
    if (!isLocalizedPublicPath(pathname)) return;
    const urlLang = isBgPath(pathname) ? 'bg' : 'en';
    if (urlLang === language) return;
    const follow = () => navigate(localizePath(pathname, language) + search + hash, { replace: true });
    if (!user && isCrawlerUserAgent(navigator.userAgent)) setLanguage(urlLang);
    else if (langChanged && !pathChanged) follow();
    else if (urlLang === 'bg' && !user) setLanguage('bg');
    else follow();
  }, [pathname, search, hash, language, user, loading, navigate, setLanguage]);

  return null;
};
