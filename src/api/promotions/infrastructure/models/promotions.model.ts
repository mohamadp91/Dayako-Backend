import { sql } from 'drizzle-orm'
import {
  boolean,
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
  DISCOUNT_STATES,
  DISCOUNT_TYPES,
  type DiscountPlanItem,
} from '../../domain/value-objects/promotions'
export const discountTypeEnum = pgEnum('promotions_discount_type', DISCOUNT_TYPES)
export const discountStateEnum = pgEnum('promotions_discount_state', DISCOUNT_STATES)
export const promotionsCoupons = pgTable(
  'promotions_coupons',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    code: varchar('code', { length: 30 }).notNull(),
    title: varchar('title', { length: 120 }),
    type: discountTypeEnum('type').notNull(),
    value: integer('value').notNull(),
    maxDiscount: integer('max_discount'),
    minOrderTotal: integer('min_order_total'),
    startsAt: timestamptz('starts_at'),
    endsAt: timestamptz('ends_at'),
    usageLimit: integer('usage_limit'),
    perUserLimit: integer('per_user_limit').notNull().default(1),
    isActive: boolean('is_active').notNull().default(true),
    ...commonTimestamps,
  },
  (t) => [
    uniqueIndex('promotions_coupons_code_uq').on(t.code),
    check('promotions_coupons_value_chk', sql`${t.value} > 0`),
    check('promotions_coupons_per_user_chk', sql`${t.perUserLimit} > 0`),
  ],
)
export const promotionsCouponRedemptions = pgTable(
  'promotions_coupon_redemptions',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    couponId: uuid('coupon_id')
      .notNull()
      .references(() => promotionsCoupons.id, { onDelete: 'restrict' }),
    userId: uuid('user_id').notNull(),
    orderId: uuid('order_id').notNull(),
    discountAmount: integer('discount_amount').notNull(),
    createdAt: commonTimestamps.createdAt,
    releasedAt: timestamptz('released_at'),
  },
  (t) => [
    uniqueIndex('promotions_redemptions_order_uq').on(t.orderId),
    index('promotions_redemptions_coupon_idx').on(t.couponId, t.releasedAt),
    index('promotions_redemptions_coupon_user_idx').on(t.couponId, t.userId),
  ],
)
export const promotionsTimedDiscounts = pgTable(
  'promotions_timed_discounts',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    title: varchar('title', { length: 120 }).notNull(),
    percent: integer('percent').notNull(),
    productIds: uuid('product_ids').array().notNull(),
    startsAt: timestamptz('starts_at').notNull(),
    endsAt: timestamptz('ends_at').notNull(),
    state: discountStateEnum('state').notNull().default('scheduled'),
    plan: jsonb('plan').$type<DiscountPlanItem[]>().notNull().default(sql`'[]'::jsonb`),
    appliedAt: timestamptz('applied_at'),
    createdBy: uuid('created_by').notNull(),
    ...commonTimestamps,
  },
  (t) => [
    index('promotions_discounts_start_idx').on(t.state, t.startsAt),
    index('promotions_discounts_end_idx').on(t.state, t.endsAt),
    index('promotions_discounts_products_idx').using('gin', t.productIds),
    check('promotions_discounts_percent_chk', sql`${t.percent} between 1 and 90`),
    check('promotions_discounts_period_chk', sql`${t.endsAt} > ${t.startsAt}`),
  ],
)
