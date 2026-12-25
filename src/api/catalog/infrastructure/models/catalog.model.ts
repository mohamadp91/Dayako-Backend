import {
  type AnyPgColumn,
  boolean,
  index,
  integer,
  pgTable,
  uniqueIndex,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core'

import { commonTimestamps } from '../../../../common/db/timestamps'

export const catalogCategories = pgTable(
  'catalog_categories',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    parentId: uuid('parent_id').references((): AnyPgColumn => catalogCategories.id, {
      onDelete: 'restrict',
    }),
    slug: varchar('slug', { length: 120 }).notNull(),
    name: varchar('name', { length: 120 }).notNull(),
    imageKey: varchar('image_key', { length: 200 }),
    position: integer('position').notNull().default(0),
    isActive: boolean('is_active').notNull().default(true),
    ...commonTimestamps,
  },
  (t) => [
    uniqueIndex('catalog_categories_slug_uq').on(t.slug),
    index('catalog_categories_parent_idx').on(t.parentId),
  ],
)

export const catalogBrands = pgTable(
  'catalog_brands',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    slug: varchar('slug', { length: 120 }).notNull(),
    name: varchar('name', { length: 120 }).notNull(),
    imageKey: varchar('image_key', { length: 200 }),
    position: integer('position').notNull().default(0),
    isActive: boolean('is_active').notNull().default(true),
    ...commonTimestamps,
  },
  (t) => [uniqueIndex('catalog_brands_slug_uq').on(t.slug)],
)

export const catalogVehicleModels = pgTable(
  'catalog_vehicle_models',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    brandId: uuid('brand_id')
      .notNull()
      .references(() => catalogBrands.id, { onDelete: 'restrict' }),
    slug: varchar('slug', { length: 120 }).notNull(),
    name: varchar('name', { length: 120 }).notNull(),
    yearFrom: integer('year_from').notNull(),
    yearTo: integer('year_to'),
    isActive: boolean('is_active').notNull().default(true),
    ...commonTimestamps,
  },
  (t) => [uniqueIndex('catalog_vehicle_models_brand_slug_uq').on(t.brandId, t.slug)],
)
