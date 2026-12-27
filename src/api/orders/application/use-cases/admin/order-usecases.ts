import { type IOrderRepository, OrderNotFoundError } from '../../../domain'
import type {
  ICancelOrder,
  IDeliverOrder,
  IGetAdminOrder,
  IListAdminOrders,
  IShipOrder,
} from '../../interfaces'
import { loadDetail, toSummaryViews } from '../../order-detail'
import type {
  ICouponService,
  IOrdersSettings,
  IProductCatalog,
  IShippingService,
} from '../../ports'

export class ListAdminOrdersUseCase implements IListAdminOrders {
  constructor(
    private readonly orders: IOrderRepository,
    private readonly settings: IOrdersSettings,
  ) {}
  async execute(
    filter: Parameters<IListAdminOrders['execute']>[0],
    paging: Parameters<IListAdminOrders['execute']>[1],
  ) {
    const result = await this.orders.listAdmin(filter, paging)
    return { ...result, items: toSummaryViews(result.items, this.settings) }
  }
}
export class GetAdminOrderUseCase implements IGetAdminOrder {
  constructor(
    private readonly orders: IOrderRepository,
    private readonly shipping: IShippingService,
    private readonly settings: IOrdersSettings,
  ) {}
  async execute(id: string) {
    const order = await this.orders.findById(id)
    if (!order) throw new OrderNotFoundError()
    return loadDetail(order, this.shipping, this.settings)
  }
}
export class ShipOrderUseCase implements IShipOrder {
  constructor(
    private readonly orders: IOrderRepository,
    private readonly shipping: IShippingService,
    private readonly settings: IOrdersSettings,
  ) {}
  async execute(id: string, actorId: string, command: Parameters<IShipOrder['execute']>[2]) {
    const order = await this.orders.findById(id)
    if (!order) throw new OrderNotFoundError()
    const now = new Date()
    order.markShipped(now, actorId)
    await this.shipping.createShipment({ orderId: id, ...command, shippedAt: now })
    try {
      await this.orders.save(order)
    } catch (error) {
      await this.shipping.removeShipment(id).catch(() => undefined)
      throw error
    }
    return loadDetail((await this.orders.findById(id)) ?? order, this.shipping, this.settings)
  }
}
export class DeliverOrderUseCase implements IDeliverOrder {
  constructor(
    private readonly orders: IOrderRepository,
    private readonly shipping: IShippingService,
    private readonly settings: IOrdersSettings,
  ) {}
  async execute(id: string, actorId: string) {
    const order = await this.orders.findById(id)
    if (!order) throw new OrderNotFoundError()
    order.markDelivered(new Date(), actorId, this.settings.commissionRateBp())
    await this.orders.save(order)
    return loadDetail((await this.orders.findById(id)) ?? order, this.shipping, this.settings)
  }
}
export class CancelOrderUseCase implements ICancelOrder {
  constructor(
    private readonly orders: IOrderRepository,
    private readonly catalog: IProductCatalog,
    private readonly shipping: IShippingService,
    private readonly settings: IOrdersSettings,
    private readonly coupons: ICouponService,
  ) {}
  async execute(id: string, actorId: string, reason: string) {
    const order = await this.orders.findById(id)
    if (!order) throw new OrderNotFoundError()
    order.cancel(new Date(), { reason, actorId, byCustomer: false })
    await this.orders.save(order)
    await this.catalog.release(id)
    await this.coupons.release(id)
    return loadDetail((await this.orders.findById(id)) ?? order, this.shipping, this.settings)
  }
}
