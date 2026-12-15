export interface OtpRequested {
  expiresInSeconds: number
  resendAfterSeconds: number
}

export interface IssuedSession {
  accessToken: string
  accessExpiresAt: Date
  refreshToken: string
  refreshExpiresAt: Date
  csrfToken: string
  sessionId: string
  userId: string
  role: string
}

export interface AuthenticatedUser {
  id: string
  role: string
  sessionId: string
}

export interface IRequestOtp {
  execute(command: { mobile: string }): Promise<OtpRequested>
}

export interface IVerifyOtp {
  execute(
    command: { mobile: string; code: string },
    userAgent: string | null,
  ): Promise<IssuedSession>
}

export interface IRefreshSession {
  execute(refreshToken: string | undefined): Promise<IssuedSession>
}

export interface ILogout {
  execute(refreshToken: string | undefined): Promise<void>
}

export interface ILogoutAll {
  execute(userId: string): Promise<void>
}

export interface IGetCsrfToken {
  execute(sessionId: string): string
}

export interface IAuthenticateRequest {
  execute(input: {
    accessToken: string | undefined
    csrfToken: string | undefined
    requiresCsrf: boolean
  }): Promise<AuthenticatedUser>
}
