import type { ISessionRepository } from '../../../domain'
import type { ILogout } from '../../interfaces'
import type { IRefreshTokens } from '../../ports'

export default class LogoutUseCase implements ILogout {
  constructor(
    private readonly sessions: ISessionRepository,
    private readonly refreshTokens: IRefreshTokens,
  ) {}

  async execute(refreshToken: string | undefined): Promise<void> {
    if (!refreshToken) return
    await this.sessions.revokeByRefreshHash(this.refreshTokens.hash(refreshToken), new Date())
  }
}
