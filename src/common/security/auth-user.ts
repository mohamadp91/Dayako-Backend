export interface AuthUser {
  id: string
  role: string
  sessionId: string
}

const AUTH_USER = Symbol('authUser')

export function setAuthUser(request: object, user: AuthUser): void {
  ;(request as Record<symbol, unknown>)[AUTH_USER] = user
}

export function getAuthUser(request: object): AuthUser | undefined {
  return (request as Record<symbol, AuthUser | undefined>)[AUTH_USER]
}
