import { Inject, Injectable } from '@nestjs/common'
import { asc, eq } from 'drizzle-orm'

import type { Database } from '@common/db'
import { DATABASE } from '@common/di'

import { Courier, type ICourierRepository } from '../../domain'
import * as schema from '../models'

const c = schema.shippingCouriers
@Injectable()
export class CourierRepository implements ICourierRepository {
  constructor(@Inject(DATABASE) private readonly db: Database<typeof schema>) {}
  async findById(id: string) {
    const [row] = await this.db.select().from(c).where(eq(c.id, id)).limit(1)
    return row ? Courier.restore(row) : null
  }
  async list(filter: { activeOnly: boolean }) {
    const rows = await this.db
      .select()
      .from(c)
      .where(filter.activeOnly ? eq(c.isActive, true) : undefined)
      .orderBy(asc(c.name), asc(c.id))
    return rows.map((row) => Courier.restore(row))
  }
  async save(courier: Courier) {
    const p = courier.toProps()
    await this.db
      .insert(c)
      .values(p)
      .onConflictDoUpdate({
        target: c.id,
        set: {
          name: p.name,
          trackingUrlTemplate: p.trackingUrlTemplate,
          isActive: p.isActive,
          updatedAt: p.updatedAt,
        },
      })
  }
  async delete(id: string) {
    return (await this.db.delete(c).where(eq(c.id, id)).returning({ id: c.id })).length > 0
  }
}
