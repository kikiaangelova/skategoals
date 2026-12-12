import React from 'react';
import { Link, LinkProps } from 'react-router-dom';
import { useLanguage } from '@/context/LanguageContext';
import { localizePath } from '@/lib/localePaths';

/** A Link that keeps public pages in the visitor's language (/about or /bg/about). */
export const LocaleLink = React.forwardRef<HTMLAnchorElement, LinkProps>(({ to, ...rest }, ref) => {
  const { language } = useLanguage();
  return <Link ref={ref} to={typeof to === 'string' ? localizePath(to, language) : to} {...rest} />;
});
LocaleLink.displayName = 'LocaleLink';
