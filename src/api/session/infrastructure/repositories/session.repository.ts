import { Inject, Injectable } from '@nestjs/common'
import { and, eq, gt, inArray, isNull } from 'drizzle-orm'

import type { Database } from '@common/db'
import { DATABASE } from '@common/di'

import {
  type ISessionRepository,
  type RefreshTokenInput,
  type RotationResult,
  Session,
} from '../../domain'
import * as schema from '../models'

const s = schema.sessionSessions
const t = schema.sessionRefreshTokens

@Injectable()
export class SessionRepository implements ISessionRepository {
  constructor(@Inject(DATABASE) private readonly db: Database<typeof schema>) {}

  async create(session: Session, refreshToken: RefreshTokenInput): Promise<void> {
    await this.db.transaction(async (tx) => {
      await tx.insert(s).values(session.toProps())
      await tx.insert(t).values({
        sessionId: session.id,
        tokenHash: refreshToken.hash,
        expiresAt: refreshToken.expiresAt,
      })
    })
  }

  async findActiveById(id: string, now: Date): Promise<Session | null> {
    const [row] = await this.db
      .select()
      .from(s)
      .where(and(eq(s.id, id), isNull(s.revokedAt), gt(s.expiresAt, now)))
      .limit(1)
    return row ? Session.restore(row) : null
  }

  async rotate(
    oldHash: string,
    input: { newHash: string; newExpiresAt: Date; now: Date; graceMs: number },
  ): Promise<RotationResult> {
    const { now } = input
    return this.db.transaction(async (tx): Promise<RotationResult> => {
      const [token] = await tx
        .select()
        .from(t)
        .where(eq(t.tokenHash, oldHash))
        .limit(1)
        .for('update')
      if (!token) return { kind: 'invalid' }

      const [session] = await tx
        .select()
        .from(s)
        .where(eq(s.id, token.sessionId))
        .limit(1)
        .for('update')
      if (!session || session.revokedAt || session.expiresAt <= now) return { kind: 'invalid' }

      if (token.usedAt) {
        if (now.getTime() - token.usedAt.getTime() <= input.graceMs) return { kind: 'in_grace' }
        await tx.update(s).set({ revokedAt: now, updatedAt: now }).where(eq(s.id, session.id))
        return { kind: 'reused', sessionId: session.id, userId: session.userId }
      }
      if (token.expiresAt <= now) return { kind: 'invalid' }

      await tx.update(t).set({ usedAt: now }).where(eq(t.id, token.id))
      await tx
        .insert(t)
        .values({ sessionId: session.id, tokenHash: input.newHash, expiresAt: input.newExpiresAt })
      await tx
        .update(s)
        .set({ lastUsedAt: now, expiresAt: input.newExpiresAt, updatedAt: now })
        .where(eq(s.id, session.id))
      return { kind: 'rotated', sessionId: session.id, userId: session.userId }
    })
  }

  async revoke(sessionId: string, now: Date): Promise<void> {
    await this.db
      .update(s)
      .set({ revokedAt: now, updatedAt: now })
      .where(and(eq(s.id, sessionId), isNull(s.revokedAt)))
  }

  async revokeByRefreshHash(hash: string, now: Date): Promise<void> {
    await this.db
      .update(s)
      .set({ revokedAt: now, updatedAt: now })
      .where(
        and(
          isNull(s.revokedAt),
          inArray(s.id, this.db.select({ id: t.sessionId }).from(t).where(eq(t.tokenHash, hash))),
        ),
      )
  }

  async revokeAllForUser(userId: string, now: Date): Promise<number> {
    const rows = await this.db
      .update(s)
      .set({ revokedAt: now, updatedAt: now })
      .where(and(eq(s.userId, userId), isNull(s.revokedAt)))
      .returning({ id: s.id })
    return rows.length
  }
}
