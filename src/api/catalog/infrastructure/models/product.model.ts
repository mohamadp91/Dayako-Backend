import { sql } from 'drizzle-orm'
import {
  boolean,
  check,
  index,
  integer,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  uniqueIndex,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core'

import { commonTimestamps, timestamptz } from '../../../../common/db/timestamps'
import {
  MANUAL_LABELS,
  PRODUCT_STATUSES,
  RESERVATION_STATUSES,
} from '../../domain/value-objects/product'
import { catalogBrands, catalogCategories, catalogVehicleModels } from './catalog.model'

export const productStatusEnum = pgEnum('catalog_product_status', PRODUCT_STATUSES)
export const productLabelEnum = pgEnum('catalog_product_label', MANUAL_LABELS)
export const reservationStatusEnum = pgEnum('catalog_reservation_status', RESERVATION_STATUSES)

export const catalogProducts = pgTable(
  'catalog_products',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    slug: varchar('slug', { length: 160 }).notNull(),
    sku: varchar('sku', { length: 64 }).notNull(),
    partNumber: varchar('part_number', { length: 64 }),
    name: varchar('name', { length: 200 }).notNull(),
    description: text('description'),
    categoryId: uuid('category_id')
      .notNull()
      .references(() => catalogCategories.id, { onDelete: 'restrict' }),
    brandId: uuid('brand_id').references(() => catalogBrands.id, { onDelete: 'restrict' }),
    price: integer('price').notNull(),
    compareAtPrice: integer('compare_at_price'),
    stock: integer('stock').notNull().default(0),
    isUniversal: boolean('is_universal').notNull().default(false),
    status: productStatusEnum('status').notNull().default('draft'),
    publishedAt: timestamptz('published_at'),
    favoriteCount: integer('favorite_count').notNull().default(0),
    autoBestSeller: boolean('auto_best_seller').notNull().default(false),
    searchText: text('search_text').notNull().default(''),
    ...commonTimestamps,
  },
  (t) => [
    uniqueIndex('catalog_products_slug_uq').on(t.slug),
    uniqueIndex('catalog_products_sku_uq').on(t.sku),
    index('catalog_products_published_idx').on(t.status, t.publishedAt.desc(), t.id.desc()),
    index('catalog_products_price_idx').on(t.status, t.price, t.id),
    index('catalog_products_category_idx').on(t.categoryId),
    index('catalog_products_brand_idx').on(t.brandId),
    index('catalog_products_search_trgm_idx').using('gin', t.searchText.op('gin_trgm_ops')),
    index('catalog_products_created_at_idx').on(t.createdAt.desc(), t.id.desc()),
    check('catalog_products_price_chk', sql`${t.price} > 0`),
    check('catalog_products_stock_chk', sql`${t.stock} >= 0`),
    check(
      'catalog_products_compare_chk',
      sql`${t.compareAtPrice} is null or ${t.compareAtPrice} > ${t.price}`,
    ),
  ],
)

export const catalogProductImages = pgTable(
  'catalog_product_images',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    productId: uuid('product_id')
      .notNull()
      .references(() => catalogProducts.id, { onDelete: 'cascade' }),
    key: varchar('key', { length: 200 }).notNull(),
    position: integer('position').notNull().default(0),
    createdAt: commonTimestamps.createdAt,
  },
  (t) => [
    index('catalog_product_images_product_idx').on(t.productId, t.position),
    uniqueIndex('catalog_product_images_key_uq').on(t.key),
  ],
)

export const catalogProductSpecs = pgTable(
  'catalog_product_specs',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    productId: uuid('product_id')
      .notNull()
      .references(() => catalogProducts.id, { onDelete: 'cascade' }),
    name: varchar('name', { length: 80 }).notNull(),
    value: varchar('value', { length: 200 }).notNull(),
    position: integer('position').notNull().default(0),
  },
  (t) => [index('catalog_product_specs_product_idx').on(t.productId, t.position)],
)

export const catalogProductFitments = pgTable(
  'catalog_product_fitments',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    productId: uuid('product_id')
      .notNull()
      .references(() => catalogProducts.id, { onDelete: 'cascade' }),
    vehicleModelId: uuid('vehicle_model_id')
      .notNull()
      .references(() => catalogVehicleModels.id, { onDelete: 'restrict' }),
    yearFrom: integer('year_from').notNull(),
    yearTo: integer('year_to').notNull(),
  },
  (t) => [
    index('catalog_product_fitments_product_idx').on(t.productId),
    index('catalog_product_fitments_model_idx').on(t.vehicleModelId, t.yearFrom, t.yearTo),
    check('catalog_product_fitments_years_chk', sql`${t.yearTo} >= ${t.yearFrom}`),
  ],
)

export const catalogProductLabels = pgTable(
  'catalog_product_labels',
  {
    productId: uuid('product_id')
      .notNull()
      .references(() => catalogProducts.id, { onDelete: 'cascade' }),
    label: productLabelEnum('label').notNull(),
  },
  (t) => [primaryKey({ columns: [t.productId, t.label] })],
)

export const catalogStockReservations = pgTable(
  'catalog_stock_reservations',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    orderId: uuid('order_id').notNull(),
    productId: uuid('product_id')
      .notNull()
      .references(() => catalogProducts.id, { onDelete: 'restrict' }),
    quantity: integer('quantity').notNull(),
    status: reservationStatusEnum('status').notNull().default('reserved'),
    createdAt: commonTimestamps.createdAt,
    releasedAt: timestamptz('released_at'),
  },
  (t) => [
    uniqueIndex('catalog_stock_reservations_order_product_uq').on(t.orderId, t.productId),
    check('catalog_stock_reservations_qty_chk', sql`${t.quantity} > 0`),
  ],
)
