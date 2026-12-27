import { type IOrderRepository, OrderConflictError, OrderNotFoundError } from '../../../domain'
import type {
  IExpireUnpaidOrders,
  IGetOrderForPayment,
  IMarkOrderPaid,
  IMarkOrderPaymentFailed,
} from '../../interfaces'
import { orderCode } from '../../order-detail'
import type { ICouponService, IOrdersSettings, IProductCatalog } from '../../ports'

export class ExpireUnpaidOrdersUseCase implements IExpireUnpaidOrders {
  constructor(
    private readonly orders: IOrderRepository,
    private readonly catalog: IProductCatalog,
    private readonly coupons: ICouponService,
  ) {}
  async execute(now = new Date()) {
    let expired = 0
    for (;;) {
      const ids = await this.orders.findExpiredIds(now, 100)
      let progressed = 0
      for (const id of ids) {
        const order = await this.orders.findById(id)
        if (!order?.expire(now)) continue
        try {
          await this.orders.save(order)
        } catch (error) {
          if (error instanceof OrderConflictError) continue
          throw error
        }
        await this.catalog.release(id)
        await this.coupons.release(id)
        expired++
        progressed++
      }
      if (progressed === 0) return { expired }
    }
  }
}
export class GetOrderForPaymentUseCase implements IGetOrderForPayment {
  constructor(
    private readonly orders: IOrderRepository,
    private readonly settings: IOrdersSettings,
  ) {}
  async execute(orderId: string, userId: string) {
    const order = await this.orders.findById(orderId)
    if (!order || order.userId !== userId) throw new OrderNotFoundError()
    const p = order.toProps()
    return {
      orderId: p.id,
      code: orderCode(this.settings, p.number),
      userId: p.userId,
      total: p.total,
      status: p.status,
      paymentMethod: p.paymentMethod,
      paymentStatus: p.paymentStatus,
      expiresAt: p.expiresAt,
      payable: order.isPayable(new Date()),
    }
  }
}
export class MarkOrderPaidUseCase implements IMarkOrderPaid {
  constructor(
    private readonly orders: IOrderRepository,
    private readonly settings: IOrdersSettings,
  ) {}
  async execute(orderId: string) {
    for (let attempt = 0; attempt < 2; attempt++) {
      const order = await this.orders.findById(orderId)
      if (!order) throw new OrderNotFoundError()
      const result = order.markPaid(new Date(), this.settings.commissionRateBp())
      if (result !== 'paid') return result
      try {
        await this.orders.save(order)
        return 'paid' as const
      } catch (error) {
        if (!(error instanceof OrderConflictError)) throw error
      }
    }
    return 'rejected' as const
  }
}
export class MarkOrderPaymentFailedUseCase implements IMarkOrderPaymentFailed {
  constructor(private readonly orders: IOrderRepository) {}
  async execute(orderId: string) {
    const order = await this.orders.findById(orderId)
    if (!order) throw new OrderNotFoundError()
    if (!order.markPaymentFailed(new Date())) return
    try {
      await this.orders.save(order)
    } catch (error) {
      if (!(error instanceof OrderConflictError)) throw error
    }
  }
}
