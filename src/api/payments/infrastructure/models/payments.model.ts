import { sql } from 'drizzle-orm'
import {
  boolean,
  check,
  index,
  integer,
  pgEnum,
  pgTable,
  uniqueIndex,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core'

import { commonTimestamps, timestamptz } from '../../../../common/db/timestamps'
import { TRANSACTION_STATUSES } from '../../domain/value-objects/payments'
export const transactionStatusEnum = pgEnum('payments_transaction_status', TRANSACTION_STATUSES)
export const paymentsTransactions = pgTable(
  'payments_transactions',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    orderId: uuid('order_id').notNull(),
    userId: uuid('user_id').notNull(),
    amount: integer('amount').notNull(),
    status: transactionStatusEnum('status').notNull().default('pending'),
    gateway: varchar('gateway', { length: 30 }).notNull(),
    authority: varchar('authority', { length: 120 }).notNull(),
    redirectUrl: varchar('redirect_url', { length: 500 }).notNull(),
    refId: varchar('ref_id', { length: 100 }),
    cardPan: varchar('card_pan', { length: 30 }),
    failReason: varchar('fail_reason', { length: 100 }),
    refundRequired: boolean('refund_required').notNull().default(false),
    refundedAt: timestamptz('refunded_at'),
    refundNote: varchar('refund_note', { length: 200 }),
    verifiedAt: timestamptz('verified_at'),
    ...commonTimestamps,
  },
  (t) => [
    uniqueIndex('payments_transactions_authority_uq').on(t.authority),
    index('payments_transactions_order_idx').on(t.orderId, t.createdAt.desc()),
    index('payments_transactions_status_idx').on(t.status, t.createdAt),
    index('payments_transactions_refund_idx').on(t.refundRequired, t.refundedAt),
    check('payments_transactions_amount_chk', sql`${t.amount} > 0`),
  ],
)
export const paymentsSettlements = pgTable(
  'payments_settlements',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    number: integer('number').notNull().generatedAlwaysAsIdentity({ startWith: 1001 }),
    fromAt: timestamptz('from_at').notNull(),
    toAt: timestamptz('to_at').notNull(),
    orderCount: integer('order_count').notNull(),
    goodsTotal: integer('goods_total').notNull(),
    commissionTotal: integer('commission_total').notNull(),
    onlineCollected: integer('online_collected').notNull(),
    codCollected: integer('cod_collected').notNull(),
    netDue: integer('net_due').notNull(),
    note: varchar('note', { length: 300 }),
    paidAt: timestamptz('paid_at'),
    payoutReference: varchar('payout_reference', { length: 100 }),
    createdBy: uuid('created_by').notNull(),
    ...commonTimestamps,
  },
  (t) => [
    uniqueIndex('payments_settlements_number_uq').on(t.number),
    index('payments_settlements_created_idx').on(t.createdAt.desc()),
  ],
)
export const paymentsSettlementOrders = pgTable(
  'payments_settlement_orders',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    settlementId: uuid('settlement_id')
      .notNull()
      .references(() => paymentsSettlements.id, { onDelete: 'cascade' }),
    orderId: uuid('order_id').notNull(),
    orderNumber: integer('order_number').notNull(),
    method: varchar('method', { length: 8 }).notNull().$type<'online' | 'cod'>(),
    goods: integer('goods').notNull(),
    shippingFee: integer('shipping_fee').notNull(),
    commission: integer('commission').notNull(),
  },
  (t) => [
    uniqueIndex('payments_settlement_orders_order_uq').on(t.orderId),
    index('payments_settlement_orders_settlement_idx').on(t.settlementId),
  ],
)
