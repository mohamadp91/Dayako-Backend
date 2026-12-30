import { Inject, Injectable } from '@nestjs/common'

import {
  EXPORT_PRODUCT_ROWS,
  GET_CATALOG_STATS,
  type IExportProductRows,
  type IGetCatalogStats,
} from '@api/catalog/application'
import { GET_MESSAGE_STATS, type IGetMessageStats } from '@api/content/application'
import {
  EXPORT_ORDER_ROWS,
  GET_ORDER_STATS,
  type IExportOrderRows,
  type IGetOrderStats,
} from '@api/orders/application'
import {
  GET_COMMISSION_REPORT,
  GET_PAYMENT_STATS,
  type IGetCommissionReport,
  type IGetPaymentStats,
} from '@api/payments/application'
import { GET_REQUEST_STATS, type IGetRequestStats } from '@api/requests/application'
import { GET_REVIEW_STATS, type IGetReviewStats } from '@api/reviews/application'

import type { IDashboardSources } from '../application'
import {
  type CatalogSummary,
  type DayRange,
  dayAfter,
  dayStart,
  type OrderCounts,
  type OrderExportRow,
  type ProductExportRow,
  type Queues,
  type SalesReport,
  type TopProduct,
} from '../domain'

@Injectable()
export class DashboardSourcesAdapter implements IDashboardSources {
  constructor(
    @Inject(GET_COMMISSION_REPORT) private readonly commission: IGetCommissionReport,
    @Inject(GET_PAYMENT_STATS) private readonly payments: IGetPaymentStats,
    @Inject(GET_ORDER_STATS) private readonly orders: IGetOrderStats,
    @Inject(EXPORT_ORDER_ROWS) private readonly orderExport: IExportOrderRows,
    @Inject(GET_CATALOG_STATS) private readonly catalog: IGetCatalogStats,
    @Inject(EXPORT_PRODUCT_ROWS) private readonly productExport: IExportProductRows,
    @Inject(GET_REVIEW_STATS) private readonly reviews: IGetReviewStats,
    @Inject(GET_REQUEST_STATS) private readonly requests: IGetRequestStats,
    @Inject(GET_MESSAGE_STATS) private readonly messages: IGetMessageStats,
  ) {}
  async salesReport(range: DayRange): Promise<SalesReport> {
    const report = await this.commission.execute(range)
    return { days: report.days, totals: report.totals }
  }
  async orderStats(
    range: DayRange,
  ): Promise<{ byStatus: OrderCounts; toShip: number; topProducts: TopProduct[] }> {
    const stats = await this.orders.execute({ from: dayStart(range.from), to: dayAfter(range.to) })
    return { byStatus: stats.byStatus, toShip: stats.toShip, topProducts: stats.topProducts }
  }
  catalogStats(lowStockAt: number): Promise<CatalogSummary> {
    return this.catalog.execute(lowStockAt)
  }
  async queues(): Promise<Queues> {
    const [payments, reviews, requests, messages] = await Promise.all([
      this.payments.execute(),
      this.reviews.execute(),
      this.requests.execute(),
      this.messages.execute(),
    ])
    return {
      refundsWaiting: payments.refundsWaiting,
      reviewsPending: reviews.pending,
      reviewsReported: reviews.reported,
      requestsAwaiting: requests.awaitingStaff,
      newMessages: messages.newMessages,
    }
  }
  async orderRows(range: DayRange, limit: number): Promise<OrderExportRow[]> {
    const rows = await this.orderExport.execute(
      { from: dayStart(range.from), to: dayAfter(range.to) },
      limit,
    )
    return rows.map((row) => ({
      code: row.code,
      createdAt: row.createdAt,
      status: row.status,
      paymentMethod: row.paymentMethod,
      paymentStatus: row.paymentStatus,
      itemsTotal: row.itemsTotal,
      discountTotal: row.discountTotal,
      shippingFee: row.shippingFee,
      total: row.total,
      commission: row.commissionAmount,
      coupon: row.couponCode,
      province: row.province,
      city: row.city,
      paidAt: row.paidAt,
      deliveredAt: row.deliveredAt,
    }))
  }
  async productRows(limit: number): Promise<ProductExportRow[]> {
    const rows = await this.productExport.execute(limit)
    return rows.map((row) => ({
      sku: row.sku,
      partNumber: row.partNumber,
      name: row.name,
      category: row.categoryName,
      brand: row.brandName,
      price: row.price,
      compareAtPrice: row.compareAtPrice,
      stock: row.stock,
      status: row.status,
      universal: row.isUniversal,
      publishedAt: row.publishedAt,
      createdAt: row.createdAt,
    }))
  }
}
