export const ADMIN_PORTAL_PREFIX = "/portal-s4c-9x7m2k";

export function isAdminRoute(pathname?: string | null): boolean {
  return Boolean(pathname?.startsWith(ADMIN_PORTAL_PREFIX));
}
