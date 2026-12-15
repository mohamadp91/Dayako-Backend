import type { IssuedSession } from '../interfaces'
import type { IAccessTokens, ICsrfTokens, ISessionSettings } from '../ports'

export class SessionTokens {
  constructor(
    private readonly accessTokens: IAccessTokens,
    private readonly csrf: ICsrfTokens,
    private readonly settings: ISessionSettings,
  ) {}

  issue(
    input: {
      sessionId: string
      userId: string
      role: string
      refreshToken: string
      refreshExpiresAt: Date
    },
    now: Date,
  ): IssuedSession {
    const ttl = this.settings.get().accessTokenTtlSeconds
    return {
      accessToken: this.accessTokens.sign({ sub: input.userId, sid: input.sessionId }, ttl),
      accessExpiresAt: new Date(now.getTime() + ttl * 1000),
      refreshToken: input.refreshToken,
      refreshExpiresAt: input.refreshExpiresAt,
      csrfToken: this.csrf.issue(input.sessionId),
      sessionId: input.sessionId,
      userId: input.userId,
      role: input.role,
    }
  }
}
