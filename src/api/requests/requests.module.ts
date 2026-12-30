import { Module } from '@nestjs/common'

import { CatalogModule } from '@api/catalog/catalog.module'
import { DatabaseModule } from '@common/db'

import { GET_REQUEST_STATS } from './application'
import {
  CatalogProductsAdapter,
  PRODUCT_CATALOG,
  REQUEST_REPOSITORY,
  RequestRepository,
  RequestsUseCaseProviders,
} from './infrastructure'
import { AdminRequestsController, MyRequestsController } from './presentation'

@Module({
  imports: [DatabaseModule, CatalogModule],
  controllers: [MyRequestsController, AdminRequestsController],
  providers: [
    { provide: REQUEST_REPOSITORY, useClass: RequestRepository },
    { provide: PRODUCT_CATALOG, useClass: CatalogProductsAdapter },
    ...RequestsUseCaseProviders,
  ],
  exports: [GET_REQUEST_STATS],
})
export class RequestsModule {}
