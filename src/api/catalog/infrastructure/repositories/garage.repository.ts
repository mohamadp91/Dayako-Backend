import { Inject, Injectable } from '@nestjs/common'
import { and, asc, count, eq, sql } from 'drizzle-orm'

import type { Database } from '@common/db'
import { DATABASE } from '@common/di'

import type { GarageVehicle, GarageVehicleView, IGarageRepository } from '../../domain'
import * as schema from '../models'

const g = schema.catalogGarageVehicles
const m = schema.catalogVehicleModels
const b = schema.catalogBrands
const viewFields = {
  id: g.id,
  userId: g.userId,
  vehicleModelId: g.vehicleModelId,
  year: g.year,
  title: g.title,
  createdAt: g.createdAt,
  modelName: m.name,
  brandId: m.brandId,
  brandName: b.name,
}

@Injectable()
export class GarageRepository implements IGarageRepository {
  constructor(@Inject(DATABASE) private readonly db: Database<typeof schema>) {}
  list(userId: string): Promise<GarageVehicleView[]> {
    return this.db
      .select(viewFields)
      .from(g)
      .innerJoin(m, eq(m.id, g.vehicleModelId))
      .innerJoin(b, eq(b.id, m.brandId))
      .where(eq(g.userId, userId))
      .orderBy(asc(g.createdAt), asc(g.id))
  }
  async find(userId: string, id: string): Promise<GarageVehicleView | null> {
    const [row] = await this.db
      .select(viewFields)
      .from(g)
      .innerJoin(m, eq(m.id, g.vehicleModelId))
      .innerJoin(b, eq(b.id, m.brandId))
      .where(and(eq(g.userId, userId), eq(g.id, id)))
      .limit(1)
    return row ?? null
  }
  async add(vehicle: GarageVehicle, max: number): Promise<boolean> {
    return this.db.transaction(async (tx) => {
      await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${vehicle.userId}))`)
      const [owned] = await tx
        .select({ total: count() })
        .from(g)
        .where(eq(g.userId, vehicle.userId))
      if ((owned?.total ?? 0) >= max) return false
      await tx.insert(g).values(vehicle)
      return true
    })
  }
  async update(
    userId: string,
    id: string,
    patch: { year?: number; title?: string | null },
  ): Promise<boolean> {
    if (patch.year === undefined && patch.title === undefined)
      return (await this.find(userId, id)) !== null
    const rows = await this.db
      .update(g)
      .set({
        ...(patch.year !== undefined ? { year: patch.year } : {}),
        ...(patch.title !== undefined ? { title: patch.title } : {}),
      })
      .where(and(eq(g.userId, userId), eq(g.id, id)))
      .returning({ id: g.id })
    return rows.length > 0
  }
  async remove(userId: string, id: string): Promise<boolean> {
    const rows = await this.db
      .delete(g)
      .where(and(eq(g.userId, userId), eq(g.id, id)))
      .returning({ id: g.id })
    return rows.length > 0
  }
}
