import {
  index,
  integer,
  pgTable,
  primaryKey,
  uniqueIndex,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core'

import { commonTimestamps } from '../../../../common/db/timestamps'
import { catalogVehicleModels } from './catalog.model'
import { catalogProducts } from './product.model'

export const catalogFavorites = pgTable(
  'catalog_favorites',
  {
    userId: uuid('user_id').notNull(),
    productId: uuid('product_id')
      .notNull()
      .references(() => catalogProducts.id, { onDelete: 'cascade' }),
    createdAt: commonTimestamps.createdAt,
  },
  (t) => [
    primaryKey({ columns: [t.userId, t.productId] }),
    index('catalog_favorites_user_idx').on(t.userId, t.createdAt.desc()),
  ],
)

export const catalogGarageVehicles = pgTable(
  'catalog_garage_vehicles',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id').notNull(),
    vehicleModelId: uuid('vehicle_model_id')
      .notNull()
      .references(() => catalogVehicleModels.id, { onDelete: 'restrict' }),
    year: integer('year').notNull(),
    title: varchar('title', { length: 60 }),
    createdAt: commonTimestamps.createdAt,
  },
  (t) => [
    uniqueIndex('catalog_garage_vehicles_user_model_year_uq').on(
      t.userId,
      t.vehicleModelId,
      t.year,
    ),
    index('catalog_garage_vehicles_user_idx').on(t.userId),
  ],
)
