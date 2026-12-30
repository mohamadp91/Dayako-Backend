import { Inject, Injectable } from '@nestjs/common'
import { inArray } from 'drizzle-orm'

import type { Database } from '@common/db'
import { DATABASE } from '@common/di'

import type { ISettingsRepository, SettingChange, SettingEntry } from '../../domain'
import * as schema from '../models'

const s = schema.settingsEntries

@Injectable()
export class SettingsRepository implements ISettingsRepository {
  constructor(@Inject(DATABASE) private readonly db: Database<typeof schema>) {}

  loadAll(): Promise<SettingEntry[]> {
    return this.db.select().from(s)
  }

  async saveMany(changes: SettingChange[], actorId: string): Promise<void> {
    if (changes.length === 0) return
    const now = new Date()
    await this.db.transaction(async (tx) => {
      const removed = changes.filter((change) => change.value === null).map((change) => change.key)
      if (removed.length > 0) await tx.delete(s).where(inArray(s.key, removed))
      for (const change of changes) {
        if (change.value === null) continue
        await tx
          .insert(s)
          .values({ key: change.key, value: change.value, updatedBy: actorId, updatedAt: now })
          .onConflictDoUpdate({
            target: s.key,
            set: { value: change.value, updatedBy: actorId, updatedAt: now },
          })
      }
    })
  }
}
