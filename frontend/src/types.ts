// The session object from hooks/useAuth.js, as far as typed components use it.
export interface Auth {
  loading: boolean
  isAuthenticated: boolean
  /** The server could not be reached, so the person may well be signed in. */
  unknown?: boolean
  user: { id: number; email: string; is_admin?: boolean } | null
}
