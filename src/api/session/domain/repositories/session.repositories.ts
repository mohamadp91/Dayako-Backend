import type { OtpChallenge } from '../entities'
import type { Session } from '../entities/session'
import type { RefreshTokenInput, RotationResult } from '../value-objects'

export interface IOtpChallengeRepository {
  save(challenge: OtpChallenge): Promise<void>
  delete(id: string): Promise<void>
  findLatest(mobile: string): Promise<OtpChallenge | null>
  findLatestActive(mobile: string, now: Date): Promise<OtpChallenge | null>
  countSince(mobile: string, since: Date): Promise<number>
  registerFailedAttempt(id: string): Promise<void>
  consume(id: string, now: Date): Promise<boolean>
}

export interface ISessionRepository {
  create(session: Session, refreshToken: RefreshTokenInput): Promise<void>
  findActiveById(id: string, now: Date): Promise<Session | null>
  rotate(
    oldHash: string,
    input: { newHash: string; newExpiresAt: Date; now: Date; graceMs: number },
  ): Promise<RotationResult>
  revoke(sessionId: string, now: Date): Promise<void>
  revokeByRefreshHash(hash: string, now: Date): Promise<void>
  revokeAllForUser(userId: string, now: Date): Promise<number>
}
