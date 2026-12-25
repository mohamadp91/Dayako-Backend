import { Inject, Injectable } from '@nestjs/common'
import { eq } from 'drizzle-orm'

import type { Database } from '@common/db'
import { DATABASE } from '@common/di'

import {
  type IShipmentRepository,
  type ShipmentInfo,
  type ShipmentProps,
  trackingUrlOf,
} from '../../domain'
import * as schema from '../models'

const s = schema.shippingShipments
const c = schema.shippingCouriers
@Injectable()
export class ShipmentRepository implements IShipmentRepository {
  constructor(@Inject(DATABASE) private readonly db: Database<typeof schema>) {}
  async add(shipment: ShipmentProps) {
    await this.db.insert(s).values(shipment)
  }
  async findInfoByOrderId(orderId: string): Promise<ShipmentInfo | null> {
    const [row] = await this.db
      .select({
        courierName: c.name,
        template: c.trackingUrlTemplate,
        trackingCode: s.trackingCode,
        shippedAt: s.shippedAt,
      })
      .from(s)
      .innerJoin(c, eq(c.id, s.courierId))
      .where(eq(s.orderId, orderId))
      .limit(1)
    return row
      ? {
          courierName: row.courierName,
          trackingCode: row.trackingCode,
          trackingUrl: trackingUrlOf(row.template, row.trackingCode),
          shippedAt: row.shippedAt,
        }
      : null
  }
  async removeByOrderId(orderId: string) {
    return (
      (await this.db.delete(s).where(eq(s.orderId, orderId)).returning({ id: s.id })).length > 0
    )
  }
}
