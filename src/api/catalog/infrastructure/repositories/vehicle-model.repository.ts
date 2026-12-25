import { Inject, Injectable } from '@nestjs/common'
import { and, asc, eq } from 'drizzle-orm'

import type { Database } from '@common/db'
import { DATABASE } from '@common/di'

import { type IVehicleModelRepository, type ListFilter, VehicleModel } from '../../domain'
import * as schema from '../models'

const m = schema.catalogVehicleModels

@Injectable()
export class VehicleModelRepository implements IVehicleModelRepository {
  constructor(@Inject(DATABASE) private readonly db: Database<typeof schema>) {}

  async findById(id: string): Promise<VehicleModel | null> {
    const [row] = await this.db.select().from(m).where(eq(m.id, id)).limit(1)
    return row ? VehicleModel.restore(row) : null
  }

  async listByBrand(brandId: string, filter: ListFilter): Promise<VehicleModel[]> {
    const rows = await this.db
      .select()
      .from(m)
      .where(and(eq(m.brandId, brandId), filter.activeOnly ? eq(m.isActive, true) : undefined))
      .orderBy(asc(m.name), asc(m.yearFrom), asc(m.id))
    return rows.map((row) => VehicleModel.restore(row))
  }

  async save(model: VehicleModel): Promise<void> {
    const p = model.toProps()
    await this.db
      .insert(m)
      .values(p)
      .onConflictDoUpdate({
        target: m.id,
        set: {
          slug: p.slug,
          name: p.name,
          yearFrom: p.yearFrom,
          yearTo: p.yearTo,
          isActive: p.isActive,
          updatedAt: p.updatedAt,
        },
      })
  }

  async delete(id: string): Promise<boolean> {
    const rows = await this.db.delete(m).where(eq(m.id, id)).returning({ id: m.id })
    return rows.length > 0
  }
}
