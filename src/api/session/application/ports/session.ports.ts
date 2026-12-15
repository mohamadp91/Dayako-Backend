export interface SessionSettings {
  otpTtlSeconds: number
  otpMaxAttempts: number
  otpResendCooldownSeconds: number
  otpHourlyLimit: number
  otpSmsTemplate: string
  accessTokenTtlSeconds: number
  refreshTokenTtlSeconds: number
  refreshReuseGraceSeconds: number
}

export interface ISessionSettings {
  get(): SessionSettings
}

export interface IOtpHasher {
  generateCode(): string
  hash(mobile: string, code: string): string
  matches(storedHash: string, mobile: string, code: string): boolean
}

export interface IOtpSender {
  send(mobile: string, code: string): Promise<void>
}

export interface IAccessTokens {
  sign(claims: { sub: string; sid: string }, ttlSeconds: number): string
  verify(token: string): { sub: string; sid: string } | null
}

export interface ICsrfTokens {
  issue(sessionId: string): string
  verify(token: string | undefined, sessionId: string): boolean
}

export interface IRefreshTokens {
  generate(): { token: string; hash: string }
  hash(token: string): string
}

export interface LoginUser {
  id: string
  role: string
}

export interface SessionPrincipal {
  id: string
  role: string
  status: string
}

export interface IUsersGateway {
  resolveLogin(mobile: string): Promise<LoginUser>
  getPrincipal(userId: string): Promise<SessionPrincipal | null>
}
