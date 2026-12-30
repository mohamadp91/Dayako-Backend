import { describe, expect, it, jest } from '@jest/globals'
import { sql } from 'drizzle-orm'

import { createDatabaseHandle } from '@common/db'
import type { ILogger } from '@common/logger'

const logger: ILogger = { debug: jest.fn(), info: jest.fn(), warn: jest.fn(), error: jest.fn() }

describe('Database: migrations on PGlite (integration)', () => {
  it('applies every migration and creates the expected tables', async () => {
    const handle = await createDatabaseHandle({ engine: 'pglite' }, 'test', logger)
    const result = (await handle.db.execute(
      sql`select table_name from information_schema.tables where table_schema = 'public'`,
    )) as unknown as { rows: Array<{ table_name: string }> }
    expect(result.rows.map((row) => row.table_name)).toEqual(
      expect.arrayContaining([
        'users_accounts',
        'users_addresses',
        'session_otp_challenges',
        'session_sessions',
        'session_refresh_tokens',
        'catalog_categories',
        'catalog_brands',
        'catalog_vehicle_models',
        'catalog_products',
        'catalog_product_images',
        'catalog_product_specs',
        'catalog_product_fitments',
        'catalog_product_labels',
        'catalog_stock_reservations',
        'catalog_favorites',
        'catalog_garage_vehicles',
        'shipping_couriers',
        'shipping_shipments',
        'orders_carts',
        'orders_cart_items',
        'orders_orders',
        'orders_order_items',
        'orders_status_history',
        'payments_transactions',
        'payments_settlements',
        'payments_settlement_orders',
        'promotions_coupons',
        'promotions_coupon_redemptions',
        'promotions_timed_discounts',
        'reviews_reviews',
        'reviews_votes',
        'reviews_reports',
        'settings_entries',
        'content_home_blocks',
        'content_pages',
        'content_contact_messages',
        'content_post_categories',
        'content_posts',
        'requests_requests',
        'requests_replies',
      ]),
    )
    await handle.close()
  })
})
