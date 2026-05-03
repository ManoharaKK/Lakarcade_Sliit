/** Cookie name — must match `middleware.ts`. Set when admin session is stored; not the JWT. */
export const ADMIN_GATE_COOKIE = 'admin_gate'
const MAX_AGE_SEC = 60 * 60 * 24 * 7

export function setAdminGateCookie() {
  if (typeof document === 'undefined') return
  document.cookie = `${ADMIN_GATE_COOKIE}=1; path=/; max-age=${MAX_AGE_SEC}; SameSite=Lax`
}

export function clearAdminGateCookie() {
  if (typeof document === 'undefined') return
  document.cookie = `${ADMIN_GATE_COOKIE}=; path=/; max-age=0; SameSite=Lax`
}
