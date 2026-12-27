import { Inject, Injectable } from '@nestjs/common'

import {
  GET_ORDER_FOR_PAYMENT,
  type IGetOrderForPayment,
  type IListCommissionOrders,
  type IMarkOrderPaid,
  type IMarkOrderPaymentFailed,
  LIST_COMMISSION_ORDERS,
  MARK_ORDER_PAID,
  MARK_ORDER_PAYMENT_FAILED,
} from '@api/orders/application'

import type { IOrderService } from '../../application'
import type { CommissionOrderRow, PayableOrder } from '../../domain'
@Injectable()
export class OrdersServiceAdapter implements IOrderService {
  constructor(
    @Inject(GET_ORDER_FOR_PAYMENT) private readonly getOrder: IGetOrderForPayment,
    @Inject(MARK_ORDER_PAID) private readonly markOrderPaid: IMarkOrderPaid,
    @Inject(MARK_ORDER_PAYMENT_FAILED) private readonly markFailed: IMarkOrderPaymentFailed,
    @Inject(LIST_COMMISSION_ORDERS) private readonly listOrders: IListCommissionOrders,
  ) {}
  async getForPayment(orderId: string, userId: string): Promise<PayableOrder> {
    const order = await this.getOrder.execute(orderId, userId)
    return {
      orderId: order.orderId,
      code: order.code,
      userId: order.userId,
      total: order.total,
      payable: order.payable,
    }
  }
  markPaid(orderId: string) {
    return this.markOrderPaid.execute(orderId)
  }
  markPaymentFailed(orderId: string) {
    return this.markFailed.execute(orderId)
  }
  async listForCommission(query: {
    field: 'paid' | 'delivered'
    from: Date
    to: Date
  }): Promise<CommissionOrderRow[]> {
    const rows = await this.listOrders.execute(query)
    return rows.map((row) => ({
      orderId: row.orderId,
      number: row.number,
      method: row.paymentMethod,
      itemsTotal: row.itemsTotal,
      discountTotal: row.discountTotal,
      shippingFee: row.shippingFee,
      commission: row.commissionAmount,
      paidAt: row.paidAt,
      deliveredAt: row.deliveredAt,
    }))
  }
}
