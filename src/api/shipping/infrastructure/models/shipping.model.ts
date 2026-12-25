import { boolean, pgTable, uniqueIndex, uuid, varchar } from 'drizzle-orm/pg-core'

import { commonTimestamps, timestamptz } from '../../../../common/db/timestamps'

export const shippingCouriers = pgTable(
  'shipping_couriers',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    name: varchar('name', { length: 80 }).notNull(),
    trackingUrlTemplate: varchar('tracking_url_template', { length: 300 }),
    isActive: boolean('is_active').notNull().default(true),
    ...commonTimestamps,
  },
  (t) => [uniqueIndex('shipping_couriers_name_uq').on(t.name)],
)

export const shippingShipments = pgTable(
  'shipping_shipments',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    orderId: uuid('order_id').notNull(),
    courierId: uuid('courier_id')
      .notNull()
      .references(() => shippingCouriers.id, { onDelete: 'restrict' }),
    trackingCode: varchar('tracking_code', { length: 80 }).notNull(),
    shippedAt: timestamptz('shipped_at').notNull(),
    createdAt: commonTimestamps.createdAt,
  },
  (t) => [uniqueIndex('shipping_shipments_order_uq').on(t.orderId)],
)
