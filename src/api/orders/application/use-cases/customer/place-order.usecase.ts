import {
  AddressNotFoundError,
  CartEmptyError,
  CodNotAvailableError,
  type CreateOrderResult,
  type ICartRepository,
  type IOrderRepository,
  ItemUnavailableError,
  Order,
  type OrderItemInput,
  OrderNotFoundError,
  PaymentMethodDisabledError,
} from '../../../domain'
import type { IPlaceOrder } from '../../interfaces'
import { loadDetail } from '../../order-detail'
import type {
  CouponQuote,
  IAddressBook,
  ICouponService,
  IOrdersSettings,
  IProductCatalog,
  IShippingService,
} from '../../ports'

export class PlaceOrderUseCase implements IPlaceOrder {
  constructor(
    private readonly orders: IOrderRepository,
    private readonly carts: ICartRepository,
    private readonly catalog: IProductCatalog,
    private readonly addresses: IAddressBook,
    private readonly shipping: IShippingService,
    private readonly settings: IOrdersSettings,
    private readonly coupons: ICouponService,
  ) {}
  async execute(userId: string, command: Parameters<IPlaceOrder['execute']>[1]) {
    const existing = await this.orders.findByIdempotencyKey(userId, command.idempotencyKey)
    if (existing)
      return { detail: await loadDetail(existing, this.shipping, this.settings), created: false }
    const methodOn =
      command.paymentMethod === 'cod'
        ? this.settings.codEnabled()
        : this.settings.onlinePaymentEnabled()
    if (!methodOn) throw new PaymentMethodDisabledError()
    const lines = await this.carts.lines(userId)
    if (!lines.length) throw new CartEmptyError()
    const address = await this.addresses.findOwned(userId, command.addressId)
    if (!address) throw new AddressNotFoundError()
    const products = new Map(
      (await this.catalog.lookup(lines.map((line) => line.productId))).map((product) => [
        product.id,
        product,
      ]),
    )
    const items: OrderItemInput[] = lines.map((line) => {
      const product = products.get(line.productId)
      if (!product) throw new ItemUnavailableError(line.productId)
      return {
        productId: product.id,
        name: product.name,
        sku: product.sku,
        imageKey: product.imageKey,
        unitPrice: product.price,
        quantity: line.quantity,
      }
    })
    const itemsTotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)
    const quote = await this.shipping.quote({
      destination: { province: address.province, city: address.city },
      itemsTotal,
      itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
    })
    if (command.paymentMethod === 'cod' && !quote.codAvailable) throw new CodNotAvailableError()
    let coupon: CouponQuote | null = null
    if (command.couponCode)
      coupon = await this.coupons.quote({ code: command.couponCode, userId, itemsTotal })
    const order = Order.place({
      userId,
      idempotencyKey: command.idempotencyKey,
      address,
      items,
      paymentMethod: command.paymentMethod,
      shippingFee: quote.fee,
      discountTotal: coupon?.discount ?? 0,
      couponCode: coupon?.code ?? null,
      note: command.note,
      paymentWindowMinutes: this.settings.paymentWindowMinutes(),
    })
    try {
      await this.catalog.reserve(
        order.id,
        items.map(({ productId, quantity }) => ({ productId, quantity })),
      )
      if (coupon)
        await this.coupons.redeem({
          couponId: coupon.couponId,
          userId,
          orderId: order.id,
          itemsTotal,
          discount: coupon.discount,
        })
    } catch (error) {
      await this.catalog.release(order.id).catch(() => undefined)
      await this.coupons.release(order.id).catch(() => undefined)
      const winner = await this.orders.findByIdempotencyKey(userId, command.idempotencyKey)
      if (winner)
        return { detail: await loadDetail(winner, this.shipping, this.settings), created: false }
      throw error
    }
    let result: CreateOrderResult
    try {
      result = await this.orders.create(order, userId)
    } catch (error) {
      await this.catalog.release(order.id).catch(() => undefined)
      await this.coupons.release(order.id).catch(() => undefined)
      throw error
    }
    if (result.kind === 'duplicate') {
      await this.catalog.release(order.id).catch(() => undefined)
      await this.coupons.release(order.id).catch(() => undefined)
      const winner = await this.orders.findByIdempotencyKey(userId, command.idempotencyKey)
      if (!winner) throw new OrderNotFoundError()
      return { detail: await loadDetail(winner, this.shipping, this.settings), created: false }
    }
    const saved = await this.orders.findById(order.id)
    if (!saved) throw new OrderNotFoundError()
    return { detail: await loadDetail(saved, this.shipping, this.settings), created: true }
  }
}
