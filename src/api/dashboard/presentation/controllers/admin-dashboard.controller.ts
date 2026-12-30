import { Controller, Get, Inject, Query, Res } from '@nestjs/common'
import { Throttle } from '@nestjs/throttler'
import type { FastifyReply } from 'fastify'

import { ok } from '@common/api'
import { AdminOnly } from '@common/decorator'
import { ADMIN_THROTTLE } from '@common/security'
import { ZodValidationPipe } from '@common/validations'

import {
  type CsvFile,
  EXPORT_ORDERS,
  EXPORT_PRODUCTS,
  GET_OVERVIEW,
  type IExportOrders,
  type IExportProducts,
  type IGetOverview,
} from '../../application'
import { type RangeQuery, RangeQuerySchema } from '../dto'

const rangePipe = new ZodValidationPipe(RangeQuerySchema)
@Controller('admin/dashboard')
@Throttle(ADMIN_THROTTLE)
@AdminOnly()
export default class AdminDashboardController {
  constructor(
    @Inject(GET_OVERVIEW) private readonly getOverview: IGetOverview,
    @Inject(EXPORT_ORDERS) private readonly exportOrders: IExportOrders,
    @Inject(EXPORT_PRODUCTS) private readonly exportProducts: IExportProducts,
  ) {}
  @Get('overview')
  async overviewController(@Query(rangePipe) query: RangeQuery) {
    return ok(
      'DASHBOARD_OVERVIEW_SUCCESS',
      'common.dashboard.overviewSuccess',
      await this.getOverview.execute(query),
    )
  }
  @Get('exports/orders')
  async ordersController(
    @Query(rangePipe) query: RangeQuery,
    @Res({ passthrough: true }) reply: FastifyReply,
  ) {
    return this.send(reply, await this.exportOrders.execute(query))
  }
  @Get('exports/products')
  async productsController(@Res({ passthrough: true }) reply: FastifyReply) {
    return this.send(reply, await this.exportProducts.execute())
  }
  private send(reply: FastifyReply, file: CsvFile): string {
    reply
      .header('content-type', 'text/csv; charset=utf-8')
      .header('content-disposition', `attachment; filename="${file.filename}"`)
      .header('cache-control', 'no-store')
    return file.csv
  }
}
