import {
  type IOtpChallengeRepository,
  OtpChallenge,
  OtpCooldownError,
  OtpRateLimitedError,
} from '@api/session/domain'

import type { IRequestOtp, OtpRequested } from '../../interfaces'
import type { IOtpHasher, IOtpSender, ISessionSettings } from '../../ports'

const HOUR_MS = 3_600_000

export default class RequestOtpUseCase implements IRequestOtp {
  constructor(
    private readonly challenges: IOtpChallengeRepository,
    private readonly hasher: IOtpHasher,
    private readonly sender: IOtpSender,
    private readonly settings: ISessionSettings,
  ) {}

  async execute(command: { mobile: string }): Promise<OtpRequested> {
    const now = new Date()
    const s = this.settings.get()

    const latest = await this.challenges.findLatest(command.mobile)
    if (latest) {
      const readyAt = latest.createdAt.getTime() + s.otpResendCooldownSeconds * 1000
      const wait = Math.ceil((readyAt - now.getTime()) / 1000)
      if (wait > 0) throw new OtpCooldownError(wait)
    }
    const sentThisHour = await this.challenges.countSince(
      command.mobile,
      new Date(now.getTime() - HOUR_MS),
    )
    if (sentThisHour >= s.otpHourlyLimit) throw new OtpRateLimitedError()

    const code = this.hasher.generateCode()
    const challenge = OtpChallenge.issue(
      {
        mobile: command.mobile,
        codeHash: this.hasher.hash(command.mobile, code),
        ttlMs: s.otpTtlSeconds * 1000,
        maxAttempts: s.otpMaxAttempts,
      },
      now,
    )
    await this.challenges.save(challenge)
    try {
      await this.sender.send(command.mobile, code)
    } catch (error) {
      await this.challenges.delete(challenge.id)
      throw error
    }
    return { expiresInSeconds: s.otpTtlSeconds, resendAfterSeconds: s.otpResendCooldownSeconds }
  }
}
