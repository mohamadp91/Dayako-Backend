import { Inject, Injectable } from '@nestjs/common'
import { and, count, desc, eq, gt, gte, isNull, lt, sql } from 'drizzle-orm'

import type { Database } from '@common/db'
import { DATABASE } from '@common/di'

import { type IOtpChallengeRepository, OtpChallenge } from '../../domain'
import * as schema from '../models'

const o = schema.sessionOtpChallenges

@Injectable()
export class OtpChallengeRepository implements IOtpChallengeRepository {
  constructor(@Inject(DATABASE) private readonly db: Database<typeof schema>) {}

  async save(challenge: OtpChallenge): Promise<void> {
    await this.db.insert(o).values(challenge.toProps())
  }

  async delete(id: string): Promise<void> {
    await this.db.delete(o).where(eq(o.id, id))
  }

  async findLatest(mobile: string): Promise<OtpChallenge | null> {
    const [row] = await this.db
      .select()
      .from(o)
      .where(eq(o.mobile, mobile))
      .orderBy(desc(o.createdAt))
      .limit(1)
    return row ? OtpChallenge.restore(row) : null
  }

  async findLatestActive(mobile: string, now: Date): Promise<OtpChallenge | null> {
    const [row] = await this.db
      .select()
      .from(o)
      .where(and(eq(o.mobile, mobile), isNull(o.consumedAt), gt(o.expiresAt, now)))
      .orderBy(desc(o.createdAt))
      .limit(1)
    return row ? OtpChallenge.restore(row) : null
  }

  async countSince(mobile: string, since: Date): Promise<number> {
    const [row] = await this.db
      .select({ total: count() })
      .from(o)
      .where(and(eq(o.mobile, mobile), gte(o.createdAt, since)))
    return row?.total ?? 0
  }

  async registerFailedAttempt(id: string): Promise<void> {
    await this.db
      .update(o)
      .set({ attempts: sql`${o.attempts} + 1` })
      .where(eq(o.id, id))
  }

  async consume(id: string, now: Date): Promise<boolean> {
    const rows = await this.db
      .update(o)
      .set({ consumedAt: now })
      .where(
        and(
          eq(o.id, id),
          isNull(o.consumedAt),
          gt(o.expiresAt, now),
          lt(o.attempts, o.maxAttempts),
        ),
      )
      .returning({ id: o.id })
    return rows.length > 0
  }
}
