/**
 * Where to send someone after sign-in. Only the signed-in app and the parent
 * confirmation page are accepted, so a crafted `next` cannot lead off the site.
 */
export const safeNextPath = (next: string | null | undefined): string => {
  if (!next) return '/dashboard';
  if (next === '/parent-confirm') return next;
  if (/^\/dashboard(\?[A-Za-z0-9=&_-]*)?$/.test(next)) return next;
  return '/dashboard';
};
