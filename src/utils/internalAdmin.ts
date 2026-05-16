/** Secret URL prefix for admin tools (not linked in public nav). */
export const INTERNAL_ADMIN_PATH = '/internal-tss';

const ADMIN_PAGES = new Set(['admin', 'form-design', 'blog-design', 'database']);

export function isAdminPage(page: string): boolean {
  return ADMIN_PAGES.has(page);
}

export function isInternalAdminPath(pathname: string): boolean {
  const path = pathname.replace(/\/$/, '') || '/';
  return path === INTERNAL_ADMIN_PATH || path.startsWith(`${INTERNAL_ADMIN_PATH}/`);
}

/** Dev: only localhost. Production build: any host at /internal-tss. */
export function canAccessInternalAdmin(): boolean {
  if (!isInternalAdminPath(window.location.pathname)) return false;
  if (import.meta.env.DEV) {
    const host = window.location.hostname;
    return host === 'localhost' || host === '127.0.0.1';
  }
  return true;
}
