import { createToken } from '@common/di'

import type { ICatalogSettings } from '../../application'
import type {
  IBrandRepository,
  ICategoryRepository,
  IFavoriteRepository,
  IGarageRepository,
  IProductQueryRepository,
  IProductRepository,
  IStockRepository,
  IVehicleModelRepository,
} from '../../domain'

export const CATEGORY_REPOSITORY = createToken<ICategoryRepository>('CATALOG_CATEGORY_REPOSITORY')
export const BRAND_REPOSITORY = createToken<IBrandRepository>('CATALOG_BRAND_REPOSITORY')
export const VEHICLE_MODEL_REPOSITORY = createToken<IVehicleModelRepository>(
  'CATALOG_VEHICLE_MODEL_REPOSITORY',
)
export const CATALOG_SETTINGS = createToken<ICatalogSettings>('CATALOG_SETTINGS')
export const PRODUCT_REPOSITORY = createToken<IProductRepository>('CATALOG_PRODUCT_REPOSITORY')
export const PRODUCT_QUERY_REPOSITORY = createToken<IProductQueryRepository>(
  'CATALOG_PRODUCT_QUERY_REPOSITORY',
)
export const STOCK_REPOSITORY = createToken<IStockRepository>('CATALOG_STOCK_REPOSITORY')
export const FAVORITE_REPOSITORY = createToken<IFavoriteRepository>('CATALOG_FAVORITE_REPOSITORY')
export const GARAGE_REPOSITORY = createToken<IGarageRepository>('CATALOG_GARAGE_REPOSITORY')
