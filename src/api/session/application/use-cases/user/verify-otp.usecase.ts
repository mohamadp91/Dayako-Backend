import {
  InvalidOtpError,
  type IOtpChallengeRepository,
  type ISessionRepository,
  Session,
} from '@api/session/domain'

import type { IssuedSession, IVerifyOtp } from '../../interfaces'
import type { IOtpHasher, IRefreshTokens, ISessionSettings, IUsersGateway } from '../../ports'
import type { SessionTokens } from '../../services'

export default class VerifyOtpUseCase implements IVerifyOtp {
  constructor(
    private readonly challenges: IOtpChallengeRepository,
    private readonly hasher: IOtpHasher,
    private readonly users: IUsersGateway,
    private readonly sessions: ISessionRepository,
    private readonly refreshTokens: IRefreshTokens,
    private readonly tokens: SessionTokens,
    private readonly settings: ISessionSettings,
  ) {}

  async execute(
    command: { mobile: string; code: string },
    userAgent: string | null,
  ): Promise<IssuedSession> {
    const now = new Date()
    const s = this.settings.get()

    const challenge = await this.challenges.findLatestActive(command.mobile, now)
    if (!challenge || challenge.isExhausted()) throw new InvalidOtpError()
    if (!this.hasher.matches(challenge.codeHash, command.mobile, command.code)) {
      await this.challenges.registerFailedAttempt(challenge.id)
      throw new InvalidOtpError()
    }
    if (!(await this.challenges.consume(challenge.id, now))) throw new InvalidOtpError() // lost a race

    const user = await this.users.resolveLogin(command.mobile)
    const session = Session.start(
      { userId: user.id, userAgent },
      now,
      s.refreshTokenTtlSeconds * 1000,
    )
    const refresh = this.refreshTokens.generate()
    const refreshExpiresAt = session.toProps().expiresAt
    await this.sessions.create(session, { hash: refresh.hash, expiresAt: refreshExpiresAt })

    return this.tokens.issue(
      {
        sessionId: session.id,
        userId: user.id,
        role: user.role,
        refreshToken: refresh.token,
        refreshExpiresAt,
      },
      now,
    )
  }
}
