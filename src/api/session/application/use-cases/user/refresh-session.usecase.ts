import type { ILogger } from '@common/logger'

import {
  InvalidRefreshTokenError,
  type ISessionRepository,
  RefreshInProgressError,
} from '../../../domain'
import type { IRefreshSession, IssuedSession } from '../../interfaces'
import type { IRefreshTokens, ISessionSettings, IUsersGateway } from '../../ports'
import type { SessionTokens } from '../../services'

export default class RefreshSessionUseCase implements IRefreshSession {
  constructor(
    private readonly sessions: ISessionRepository,
    private readonly users: IUsersGateway,
    private readonly refreshTokens: IRefreshTokens,
    private readonly tokens: SessionTokens,
    private readonly settings: ISessionSettings,
    private readonly logger: ILogger,
  ) {}

  async execute(refreshToken: string | undefined): Promise<IssuedSession> {
    if (!refreshToken) throw new InvalidRefreshTokenError()
    const now = new Date()
    const s = this.settings.get()
    const next = this.refreshTokens.generate()
    const refreshExpiresAt = new Date(now.getTime() + s.refreshTokenTtlSeconds * 1000)

    const result = await this.sessions.rotate(this.refreshTokens.hash(refreshToken), {
      newHash: next.hash,
      newExpiresAt: refreshExpiresAt,
      now,
      graceMs: s.refreshReuseGraceSeconds * 1000,
    })

    switch (result.kind) {
      case 'invalid':
        throw new InvalidRefreshTokenError()
      case 'in_grace':
        throw new RefreshInProgressError()
      case 'reused':
        this.logger.warn('A rotated refresh token was replayed and its session was revoked', {
          module: 'RefreshSessionUseCase',
          operation: 'execute',
          event: 'session.refresh.reuse',
          userId: result.userId,
          resourceId: result.sessionId,
        })
        throw new InvalidRefreshTokenError()
      case 'rotated': {
        const principal = await this.users.getPrincipal(result.userId)
        if (principal?.status !== 'active') {
          await this.sessions.revoke(result.sessionId, now)
          throw new InvalidRefreshTokenError()
        }
        return this.tokens.issue(
          {
            sessionId: result.sessionId,
            userId: principal.id,
            role: principal.role,
            refreshToken: next.token,
            refreshExpiresAt,
          },
          now,
        )
      }
    }
  }
}
