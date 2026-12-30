import { Module } from '@nestjs/common'

import { SettingsModule } from '@api/settings/settings.module'
import { DatabaseModule } from '@common/db'
import { StorageModule } from '@common/storage'

import {
  CREATE_PRODUCT,
  EXPORT_PRODUCT_ROWS,
  FIND_PUBLIC_PRODUCT,
  GET_CATALOG_STATS,
  GET_PRODUCT_PRICES,
  LOOKUP_PRODUCTS,
  RELEASE_STOCK,
  RESERVE_STOCK,
  SET_AUTO_BEST_SELLERS,
  SET_PRODUCT_PRICES,
} from './application'
import {
  BRAND_REPOSITORY,
  BrandRepository,
  CATALOG_SETTINGS,
  CATEGORY_REPOSITORY,
  CatalogUseCaseProviders,
  CategoryRepository,
  ConfigCatalogSettings,
  FAVORITE_REPOSITORY,
  FavoriteRepository,
  GARAGE_REPOSITORY,
  GarageRepository,
  PRODUCT_QUERY_REPOSITORY,
  PRODUCT_REPOSITORY,
  ProductQueryRepository,
  ProductRepository,
  SettingsCatalogSettings,
  STOCK_REPOSITORY,
  StockRepository,
  VEHICLE_MODEL_REPOSITORY,
  VehicleModelRepository,
} from './infrastructure'
import {
  AdminCatalogController,
  AdminProductsController,
  CatalogController,
  MyCatalogController,
  ProductsController,
  SearchController,
} from './presentation'

@Module({
  imports: [DatabaseModule, StorageModule, SettingsModule],
  controllers: [
    CatalogController,
    AdminCatalogController,
    ProductsController,
    AdminProductsController,
    SearchController,
    MyCatalogController,
  ],
  providers: [
    { provide: CATEGORY_REPOSITORY, useClass: CategoryRepository },
    { provide: BRAND_REPOSITORY, useClass: BrandRepository },
    { provide: VEHICLE_MODEL_REPOSITORY, useClass: VehicleModelRepository },
    { provide: PRODUCT_REPOSITORY, useClass: ProductRepository },
    { provide: PRODUCT_QUERY_REPOSITORY, useClass: ProductQueryRepository },
    { provide: STOCK_REPOSITORY, useClass: StockRepository },
    { provide: FAVORITE_REPOSITORY, useClass: FavoriteRepository },
    { provide: GARAGE_REPOSITORY, useClass: GarageRepository },
    ConfigCatalogSettings,
    { provide: CATALOG_SETTINGS, useClass: SettingsCatalogSettings },
    ...CatalogUseCaseProviders,
  ],
  exports: [
    RESERVE_STOCK,
    RELEASE_STOCK,
    LOOKUP_PRODUCTS,
    GET_PRODUCT_PRICES,
    SET_PRODUCT_PRICES,
    SET_AUTO_BEST_SELLERS,
    FIND_PUBLIC_PRODUCT,
    CREATE_PRODUCT,
    GET_CATALOG_STATS,
    EXPORT_PRODUCT_ROWS,
  ],
})
export class CatalogModule {}
