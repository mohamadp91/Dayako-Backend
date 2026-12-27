import { type IOrderRepository, OrderNotFoundError } from '../../../domain'
import type { ICancelMyOrder } from '../../interfaces'
import { loadDetail } from '../../order-detail'
import type {
  ICouponService,
  IOrdersSettings,
  IProductCatalog,
  IShippingService,
} from '../../ports'

export class CancelMyOrderUseCase implements ICancelMyOrder {
  constructor(
    private readonly orders: IOrderRepository,
    private readonly catalog: IProductCatalog,
    private readonly shipping: IShippingService,
    private readonly settings: IOrdersSettings,
    private readonly coupons: ICouponService,
  ) {}
  async execute(userId: string, id: string) {
    const order = await this.orders.findById(id)
    if (!order || order.userId !== userId) throw new OrderNotFoundError()
    order.cancel(new Date(), { reason: 'customer', actorId: userId, byCustomer: true })
    await this.orders.save(order)
    await this.catalog.release(id)
    await this.coupons.release(id)
    return loadDetail((await this.orders.findById(id)) ?? order, this.shipping, this.settings)
  }
}
