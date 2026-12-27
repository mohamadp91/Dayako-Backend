import { sql } from 'drizzle-orm'
import {
  check,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  uniqueIndex,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core'

import { commonTimestamps, timestamptz } from '../../../../common/db/timestamps'
import {
  type AddressSnapshot,
  ORDER_STATUSES,
  PAYMENT_METHODS,
  PAYMENT_STATUSES,
} from '../../domain/value-objects/orders'

export const orderStatusEnum = pgEnum('orders_order_status', ORDER_STATUSES)
export const paymentMethodEnum = pgEnum('orders_payment_method', PAYMENT_METHODS)
export const paymentStatusEnum = pgEnum('orders_payment_status', PAYMENT_STATUSES)
export const ordersCarts = pgTable(
  'orders_carts',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id').notNull(),
    ...commonTimestamps,
  },
  (t) => [uniqueIndex('orders_carts_user_uq').on(t.userId)],
)
export const ordersCartItems = pgTable(
  'orders_cart_items',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    cartId: uuid('cart_id')
      .notNull()
      .references(() => ordersCarts.id, { onDelete: 'cascade' }),
    productId: uuid('product_id').notNull(),
    quantity: integer('quantity').notNull(),
    createdAt: commonTimestamps.createdAt,
  },
  (t) => [
    uniqueIndex('orders_cart_items_cart_product_uq').on(t.cartId, t.productId),
    check('orders_cart_items_qty_chk', sql`${t.quantity} > 0`),
  ],
)
export const ordersOrders = pgTable(
  'orders_orders',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    number: integer('number').notNull().generatedAlwaysAsIdentity({ startWith: 24081 }),
    userId: uuid('user_id').notNull(),
    status: orderStatusEnum('status').notNull(),
    paymentMethod: paymentMethodEnum('payment_method').notNull(),
    paymentStatus: paymentStatusEnum('payment_status').notNull().default('pending'),
    idempotencyKey: varchar('idempotency_key', { length: 80 }).notNull(),
    address: jsonb('address').$type<AddressSnapshot>().notNull(),
    itemsTotal: integer('items_total').notNull(),
    discountTotal: integer('discount_total').notNull().default(0),
    couponCode: varchar('coupon_code', { length: 40 }),
    shippingFee: integer('shipping_fee').notNull().default(0),
    total: integer('total').notNull(),
    commissionRateBp: integer('commission_rate_bp'),
    commissionAmount: integer('commission_amount'),
    note: varchar('note', { length: 300 }),
    expiresAt: timestamptz('expires_at'),
    paidAt: timestamptz('paid_at'),
    shippedAt: timestamptz('shipped_at'),
    deliveredAt: timestamptz('delivered_at'),
    cancelledAt: timestamptz('cancelled_at'),
    cancelReason: varchar('cancel_reason', { length: 200 }),
    version: integer('version').notNull().default(0),
    ...commonTimestamps,
  },
  (t) => [
    uniqueIndex('orders_orders_number_uq').on(t.number),
    uniqueIndex('orders_orders_user_key_uq').on(t.userId, t.idempotencyKey),
    index('orders_orders_user_idx').on(t.userId, t.createdAt.desc()),
    index('orders_orders_status_idx').on(t.status, t.createdAt.desc()),
    index('orders_orders_expiry_idx').on(t.status, t.expiresAt),
    check('orders_orders_total_chk', sql`${t.total} >= 0`),
  ],
)
export const ordersOrderItems = pgTable(
  'orders_order_items',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    orderId: uuid('order_id')
      .notNull()
      .references(() => ordersOrders.id, { onDelete: 'cascade' }),
    position: integer('position').notNull().default(0),
    productId: uuid('product_id').notNull(),
    name: varchar('name', { length: 200 }).notNull(),
    sku: varchar('sku', { length: 64 }).notNull(),
    imageKey: varchar('image_key', { length: 200 }),
    unitPrice: integer('unit_price').notNull(),
    quantity: integer('quantity').notNull(),
    lineTotal: integer('line_total').notNull(),
  },
  (t) => [
    index('orders_order_items_order_idx').on(t.orderId, t.position),
    index('orders_order_items_product_idx').on(t.productId),
    check('orders_order_items_qty_chk', sql`${t.quantity} > 0`),
  ],
)
export const ordersStatusHistory = pgTable(
  'orders_status_history',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    seq: integer('seq').notNull().generatedAlwaysAsIdentity(),
    orderId: uuid('order_id')
      .notNull()
      .references(() => ordersOrders.id, { onDelete: 'cascade' }),
    status: orderStatusEnum('status').notNull(),
    note: varchar('note', { length: 200 }),
    actorId: uuid('actor_id'),
    createdAt: commonTimestamps.createdAt,
  },
  (t) => [index('orders_status_history_order_idx').on(t.orderId, t.createdAt, t.seq)],
)
