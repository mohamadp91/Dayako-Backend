import type { Provider } from '@nestjs/common'

import { provideClass } from '@common/di'

import {
  EXPORT_ORDERS,
  EXPORT_PRODUCTS,
  ExportOrdersUseCase,
  ExportProductsUseCase,
  GET_OVERVIEW,
  GetOverviewUseCase,
} from '../../application'
import { DASHBOARD_SOURCES } from './dashboard.tokens'
export const DashboardUseCaseProviders: Provider[] = [
  provideClass(GET_OVERVIEW, GetOverviewUseCase, [DASHBOARD_SOURCES]),
  provideClass(EXPORT_ORDERS, ExportOrdersUseCase, [DASHBOARD_SOURCES]),
  provideClass(EXPORT_PRODUCTS, ExportProductsUseCase, [DASHBOARD_SOURCES]),
]
